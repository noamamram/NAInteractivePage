import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { maxPixelRatio, runWhileVisible } from "../lib/hooks";

/**
 * Contact Operator — a rigged 3D scan of Noam (casual clothes, VR headset pushed up on
 * the forehead). When a channel is hovered / focused / tapped, the arm on that side
 * aims so the extended index finger points exactly at the card: the card's on-screen
 * point is un-projected into the scene and the arm is solved (two-bone IK on the
 * Mixamo skeleton) straight at it, so finger → card is one straight line on screen.
 *
 * States: intro (materialise + wave) → idle ⇄ pointing → confirming → returningToIdle
 *
 * Inputs (refs, no re-renders):
 *   targetRef.current = { x, y } | null   document px of the card point to aim at
 *   pulseRef.current  = number            incremented on confirm/click
 *   anchorRef.current ← { x, y }          client px of the fingertip (HUD beam start)
 *
 * Model: public/models/noam-operator.glb, built by scripts/build-operator-model.py.
 */

const MODEL_URL = "/models/noam-operator.glb";
const HEADSET_URL = "/models/vr.glb";
const HEIGHT = 1.72; // the scan is scaled to this height (keeps the stage framing)
// vr.glb placement: lift/forward in scan metres from the skull centre; cutZ/hingeZ in headset units
// (visor + face gasket lie in z > cutZ, the strap loop behind it).
const HEADSET = { scale: 0.075, lift: 0.07, forward: 0.11, strapPitch: -0.34, strapDepth: 1.14, cutZ: -0.6, hingeZ: -0.3, visorUp: -1.2 };

const STATE = { INTRO: "intro", IDLE: "idle", TARGETING: "targeting", CONFIRMING: "confirming", RETURNING: "returningToIdle" };
const INTRO_SECONDS = 1.3;
const WAVE_SECONDS = 2.0;
const CYAN = 0x4fc3f7;

const damp = (a, b, lambda, dt) => a + (b - a) * (1 - Math.exp(-lambda * dt));
const ease = (t) => t * t * (3 - 2 * t);

const X_AXIS = new THREE.Vector3(1, 0, 0);
const Y_AXIS = new THREE.Vector3(0, 1, 0);
const Z_AXIS = new THREE.Vector3(0, 0, 1);
const PALM_REST = new THREE.Vector3(0, -1, 0); // Mixamo T-pose: palms face down
const ELBOW_REST = new THREE.Vector3(0, 0, -1); // …and elbows point back

/* ------------------------------------------------------------------- rig */

function loadGltf(loader, url, onProgress) {
    return new Promise((resolve, reject) =>
        loader.load(url, resolve, (e) => e.lengthComputable && e.total && onProgress?.(e.loaded / e.total), reject)
    );
}

/** Split a geometry into [triangles fully at z >= cut, the rest] (either may be null). */
function splitByZ(geometry, cut) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    const pos = g.attributes.position;
    const keep = [[], []];
    for (let t = 0; t < pos.count; t += 3) {
        const front = pos.getZ(t) >= cut && pos.getZ(t + 1) >= cut && pos.getZ(t + 2) >= cut;
        keep[front ? 0 : 1].push(t);
    }
    const out = keep.map((tris) => {
        if (!tris.length) return null;
        const part = new THREE.BufferGeometry();
        Object.entries(g.attributes).forEach(([name, attr]) => {
            // glTF attributes may be interleaved: copy component by component.
            const n = attr.itemSize;
            const arr = new Float32Array(tris.length * 3 * n);
            let o = 0;
            tris.forEach((t) => {
                for (let v = t; v < t + 3; v++) for (let c = 0; c < n; c++) arr[o++] = attr.getComponent(v, c);
            });
            part.setAttribute(name, new THREE.BufferAttribute(arr, n));
        });
        return part;
    });
    if (g !== geometry) g.dispose();
    geometry.dispose();
    return out;
}

/** Wrap the loaded scan: scale, clip planes, bone lookup and rest-pose bookkeeping. */
function rigPerson(gltf, headsetGltf, clip) {
    const owned = { geometries: [], materials: [], textures: [] };
    const own = (o) => {
        if (!o.isMesh) return;
        o.frustumCulled = false;
        owned.geometries.push(o.geometry);
        (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => {
            m.clippingPlanes = clip;
            owned.materials.push(m);
            Object.values(m).forEach((v) => v?.isTexture && owned.textures.push(v));
        });
    };

    const root = new THREE.Group();
    const model = gltf.scene;
    model.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model);
    const s = HEIGHT / (box.max.y - box.min.y);
    model.scale.setScalar(s);
    model.position.y = -box.min.y * s;
    root.add(model);
    model.traverse(own);

    const bones = {};
    model.traverse((o) => {
        if (o.isBone) bones[o.name.replace(/^mixamorig:?/, "")] = o;
    });
    root.updateMatrixWorld(true);
    Object.values(bones).forEach((b) => {
        b.userData.rest = b.quaternion.clone();
        b.userData.restW = b.getWorldQuaternion(new THREE.Quaternion());
    });
    const pos = (b) => b.getWorldPosition(new THREE.Vector3());
    /** A world-space axis (in the rest pose) expressed in the bone's local frame. */
    const localAxis = (b, axis) => axis.clone().applyQuaternion(b.userData.restW.clone().invert()).normalize();

    const arms = {};
    [
        [1, "Left"],
        [-1, "Right"],
    ].forEach(([side, pre]) => {
        const upper = bones[`${pre}Arm`];
        const fore = bones[`${pre}ForeArm`];
        const hand = bones[`${pre}Hand`];
        const S = pos(upper);
        const E = pos(fore);
        const W = pos(hand);
        const d0 = E.clone().sub(S).normalize();
        const f0 = W.clone().sub(E).normalize();
        const h0 = new THREE.Vector3().crossVectors(ELBOW_REST, d0).normalize();
        const curlAxis = new THREE.Vector3().crossVectors(d0, PALM_REST).normalize();
        const finger = (n) =>
            [1, 2, 3].map((i) => {
                const b = bones[`${pre}Hand${n}${i}`];
                return { b, axis: localAxis(b, curlAxis), spread: localAxis(b, PALM_REST) };
            });
        const thumb = [1, 2, 3].map((i) => {
            const b = bones[`${pre}HandThumb${i}`];
            return { b, axis: localAxis(b, d0), fold: localAxis(b, curlAxis) };
        });
        const idx3 = bones[`${pre}HandIndex3`];
        const tipBone = bones[`${pre}HandIndex3_end`] || idx3;
        arms[side] = {
            side,
            upper,
            fore,
            hand,
            upperLen: S.distanceTo(E),
            foreLen: E.distanceTo(W),
            d0,
            f0,
            h0,
            fingers: ["Index", "Middle", "Ring", "Pinky"].map(finger),
            thumb,
            tipBone,
            handTilt: localAxis(hand, h0),
            h: new THREE.Vector3(),
            pole: new THREE.Vector3(),
            ready: false,
        };
    });

    const look = ["Spine", "Spine1", "Spine2", "Neck", "Head"].map((n) => ({
        b: bones[n],
        yaw: localAxis(bones[n], Y_AXIS),
        pitch: localAxis(bones[n], X_AXIS),
        roll: localAxis(bones[n], Z_AXIS),
    }));

    // VR headset, pushed up onto the forehead (face stays visible), riding on the head bone.
    const head = bones.Head;
    const headTop = bones.Head_end ? pos(bones.Head_end) : pos(head).add(new THREE.Vector3(0, 0.24 * s, 0));
    const headC = pos(head).lerp(headTop, 0.45); // ≈ centre of the skull
    // The strap loop stays level around the head; only the visor is hinged up at the temples.
    const pivot = new THREE.Group();
    pivot.position.copy(headC).add(new THREE.Vector3(0, HEADSET.lift * s, HEADSET.forward * s));
    pivot.rotation.x = HEADSET.strapPitch;
    pivot.scale.setScalar(HEADSET.scale * s);
    root.add(pivot);
    const hinge = new THREE.Group();
    hinge.position.set(0, 0, HEADSET.hingeZ);
    hinge.rotation.x = HEADSET.visorUp;
    pivot.add(hinge);
    headsetGltf.scene.updateMatrixWorld(true);
    const meshes = [];
    headsetGltf.scene.traverse((o) => o.isMesh && meshes.push(o));
    meshes.forEach((o) => {
        const [front, back] = splitByZ(o.geometry.clone().applyMatrix4(o.matrixWorld), HEADSET.cutZ);
        o.geometry.dispose();
        if (front) {
            const m = new THREE.Mesh(front, o.material);
            m.position.z = -HEADSET.hingeZ;
            hinge.add(m);
        }
        if (back) {
            const m = new THREE.Mesh(back, o.material);
            m.scale.z = HEADSET.strapDepth; // a touch deeper so the band clears the back of the head
            pivot.add(m);
        }
    });
    pivot.traverse(own);
    pivot.updateMatrixWorld(true);
    head.attach(pivot);

    return {
        root,
        scale: s,
        bones,
        arms,
        look,
        hips: { b: bones.Hips, roll: localAxis(bones.Hips, Z_AXIS) },
        chest: bones.Spine2,
        head,
        headset: pivot,
        owned,
    };
}

/* --------------------------------------------------------------- component */

export default function ContactOperator({ mouseRef, targetRef, pulseRef, anchorRef, reducedMotion, isMobile, onError, onReady, onProgress }) {
    const mountRef = useRef(null);

    useEffect(() => {
        const mount = mountRef.current;
        if (!mount) return undefined;
        let renderer;
        try {
            renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
        } catch {
            onError?.();
            return undefined;
        }
        let disposed = false;
        renderer.setPixelRatio(maxPixelRatio(isMobile));
        renderer.setSize(mount.clientWidth || 1, mount.clientHeight || 1);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.05;
        renderer.localClippingEnabled = true;
        renderer.domElement.setAttribute("aria-hidden", "true");
        mount.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const pmrem = new THREE.PMREMGenerator(renderer);
        const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        scene.environment = envTex;
        scene.environmentIntensity = 0.55;

        const camera = new THREE.PerspectiveCamera(28, 1, 0.05, 50);
        // Base framing per stage shape; while pointing, the camera pulls back and pans
        // away from the target side so the whole arm and hand stay in frame.
        const cam = { dist: 3, lookY: 1.3, x: 0, extra: 0, dy: 0 };
        const placeCamera = () => {
            const d = cam.dist * (1 + cam.extra);
            camera.position.set(cam.x, cam.lookY + cam.dy + 0.1, d);
            camera.lookAt(cam.x * 0.6, cam.lookY + cam.dy, 0);
            camera.updateMatrixWorld();
        };
        const frameCamera = () => {
            const aspect = mount.clientWidth / Math.max(mount.clientHeight, 1);
            camera.aspect = aspect;
            cam.dist = aspect < 0.8 ? 4.2 : aspect >= 1.3 ? 2.7 : 3.1;
            cam.lookY = aspect < 0.8 ? 1.07 : 1.33;
            camera.updateProjectionMatrix();
            placeCamera();
        };
        frameCamera();

        const key = new THREE.DirectionalLight(0xfff1e6, 2.1);
        key.position.set(1.2, 2.4, 2.8);
        scene.add(key);
        const fill = new THREE.DirectionalLight(0xdfeaff, 0.7);
        fill.position.set(-2, 1.4, 2.2);
        scene.add(fill);
        const rim = new THREE.DirectionalLight(CYAN, 2.6);
        rim.position.set(-2.2, 2.2, -2.2);
        scene.add(rim);
        const rim2 = new THREE.DirectionalLight(0x1e88e5, 1.8);
        rim2.position.set(2.2, 1.4, -2.2);
        scene.add(rim2);
        scene.add(new THREE.HemisphereLight(0xcfe8ff, 0x0b1424, 0.55));

        const clipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), reducedMotion ? 10 : -0.05);

        // Stage FX: floor rings, intro scan ring, pointer laser (phones: no HUD beam there).
        const fx = [];
        const fxMat = (opts) => new THREE.MeshBasicMaterial({ color: CYAN, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, ...opts });
        const fxMesh = (g, m) => {
            const o = new THREE.Mesh(g, m);
            fx.push(o);
            scene.add(o);
            return o;
        };
        const floor = fxMesh(new THREE.RingGeometry(0.42, 0.435, 64), fxMat({ opacity: 0.45 }));
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = 0.004;
        const floor2 = fxMesh(new THREE.RingGeometry(0.5, 0.505, 64, 1, 0, Math.PI * 1.3), fxMat({ opacity: 0.3 }));
        floor2.rotation.x = -Math.PI / 2;
        floor2.position.y = 0.005;
        const scanRing = fxMesh(new THREE.TorusGeometry(0.32, 0.006, 8, 64), fxMat({ opacity: 0 }));
        scanRing.rotation.x = Math.PI / 2;
        const laser = fxMesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 8, 1, true), fxMat({ opacity: 0 }));
        const laserDot = fxMesh(new THREE.SphereGeometry(0.012, 12, 8), fxMat({ opacity: 0 }));
        const pulseRing = fxMesh(new THREE.RingGeometry(0.03, 0.036, 40), fxMat({ opacity: 0 }));

        const sim = {
            state: reducedMotion ? STATE.IDLE : STATE.INTRO,
            stateT: 0,
            aim: 0, // 0 idle … 1 pointing
            side: -1, // which arm points (+1 = character's left = screen right)
            target: new THREE.Vector3(0, 1.3, 1),
            wave: 0,
            waveT: 0,
            nod: 0,
            confirm: 0,
            lookYaw: 0,
            lookPitch: 0,
            idleTouch: 0,
            lastPulse: pulseRef?.current ?? 0,
        };

        /* ---------------------------------------------- screen → scene target */
        const ray = new THREE.Raycaster();
        const ndc = new THREE.Vector2();
        const aimPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.25); // z = 0.25, just in front of the body
        const hit = new THREE.Vector3();
        const resolveTarget = (t) => {
            const rect = renderer.domElement.getBoundingClientRect();
            if (!rect.width || !rect.height) return false;
            ndc.set(((t.x - window.scrollX - rect.left) / rect.width) * 2 - 1, -(((t.y - window.scrollY - rect.top) / rect.height) * 2 - 1));
            ray.setFromCamera(ndc, camera);
            if (!ray.ray.intersectPlane(aimPlane, hit)) return false;
            sim.target.copy(hit);
            return true;
        };

        let stopLoop = () => {};
        let staticPoll = 0;
        let p = null;
        const ro = new ResizeObserver(() => {
            const nw = mount.clientWidth;
            const nh = mount.clientHeight;
            if (!nw || !nh) return;
            renderer.setSize(nw, nh);
            frameCamera();
            if (reducedMotion && p) renderStatic();
        });
        ro.observe(mount);
        let renderStatic = () => {};
        let publishAnchor = () => {};
        const onScroll = () => reducedMotion && publishAnchor();
        window.addEventListener("scroll", onScroll, { passive: true });

        const start = (person) => {
            p = person;
            scene.add(p.root);
            window.__naOperator = { sim, p, camera }; // dev/test hook

            /* -------------------------------------------------------- posing */
            const tmpV = new THREE.Vector3();
            const tmpQ = new THREE.Quaternion();
            const tmpQ2 = new THREE.Quaternion();
            const headPos = new THREE.Vector3();
            const S = new THREE.Vector3();
            const E = new THREE.Vector3();
            const D = new THREE.Vector3();
            const perp = new THREE.Vector3();
            const goal = new THREE.Vector3();
            const pole = new THREE.Vector3();
            const vA = new THREE.Vector3();
            const vB = new THREE.Vector3();
            const u1 = new THREE.Vector3();
            const f1 = new THREE.Vector3();
            const h1 = new THREE.Vector3();
            const n0 = new THREE.Vector3();
            const n1 = new THREE.Vector3();
            const M0 = new THREE.Matrix4();
            const M1 = new THREE.Matrix4();
            const vQ = new THREE.Quaternion();
            const hU = new THREE.Vector3();
            const hF = new THREE.Vector3();
            const sc = p.scale;
            const chestQ = new THREE.Quaternion();
            const headQ = new THREE.Quaternion();
            const chestOrigin = new THREE.Vector3();
            const headOrigin = new THREE.Vector3();
            const frames = () => {
                p.chest.getWorldPosition(chestOrigin);
                p.chest.getWorldQuaternion(chestQ).multiply(tmpQ.copy(p.chest.userData.restW).invert());
                p.head.getWorldPosition(headOrigin);
                p.head.getWorldQuaternion(headQ).multiply(tmpQ.copy(p.head.userData.restW).invert());
            };
            // Offsets in scan metres, in the (rest-aligned) frame of the chest / head.
            const chestPoint = (x, y, z, out) => out.set(x, y, z).multiplyScalar(sc).applyQuaternion(chestQ).add(chestOrigin);
            const headPoint = (x, y, z, out) => out.set(x, y, z).multiplyScalar(sc).applyQuaternion(headQ).add(headOrigin);
            const chestDir = (x, y, z, out) => out.set(x, y, z).applyQuaternion(chestQ).normalize();
            const qAxis = (axis, angle) => tmpQ2.setFromAxisAngle(axis, angle);

            /** Rotate `bone` so its rest frame (d0, h0) maps onto the world frame (d1, h1). */
            const orient = (bone, d0, h0, d1, hh) => {
                n0.crossVectors(d0, h0);
                n1.crossVectors(d1, hh);
                M0.makeBasis(d0, h0, n0);
                M1.makeBasis(d1, hh, n1);
                M1.multiply(M0.transpose());
                tmpQ.setFromRotationMatrix(M1).multiply(bone.userData.restW); // desired world rotation
                bone.parent.getWorldQuaternion(vQ).invert();
                bone.quaternion.copy(vQ.multiply(tmpQ));
                bone.updateMatrixWorld(true);
            };

            const curlFingers = (arm, mode, k) => {
                // 0 relaxed · 1 point (index straight, others curled) · 2 open (wave) · 3 touching headset
                arm.fingers.forEach((joints, i) => {
                    let c = 0.32 + i * 0.07;
                    if (mode === 1) c = i === 0 ? 0.02 : 1.45;
                    if (mode === 2) c = 0.05;
                    if (mode === 3) c = 0.3 + i * 0.06;
                    joints.forEach((j, n) => {
                        j.curl = damp(j.curl || 0, c * (n === 0 ? 1 : 0.9), k, 1);
                        j.b.quaternion.copy(j.b.userData.rest).multiply(qAxis(j.axis, j.curl));
                    });
                });
                arm.thumbFold = damp(arm.thumbFold || 0, mode === 1 ? 0.55 : mode === 2 ? -0.05 : 0.2, k, 1);
                arm.thumb.forEach((j, n) => {
                    j.b.quaternion.copy(j.b.userData.rest).multiply(qAxis(j.fold, arm.thumbFold * (n === 0 ? 0.6 : 0.8)));
                });
            };

            const solveArm = (side, wPoint, wTouch, wWave, dt, time) => {
                const arm = p.arms[side];
                arm.upper.getWorldPosition(S);
                const L1 = arm.upperLen;
                const L2 = arm.foreLen;
                const reach = L1 + L2;

                // Rest: hands hang relaxed beside the hips, slightly forward.
                const sway = reducedMotion ? 0 : Math.sin(time * 1.3 + side) * 0.012;
                chestPoint(side * 0.25, -0.43, 0.07 + sway, goal);
                chestDir(side * 0.45, 0, -1, pole);
                if (wTouch > 0.001) {
                    // Hand up on the side of the headset, elbow out to the side.
                    headPoint(side * 0.17, 0.14, 0.0, vA);
                    goal.lerp(vA, wTouch);
                    pole.lerp(chestDir(side * 1, -0.5, -0.3, vB), wTouch);
                }
                if (wWave > 0.001) {
                    const swing = reducedMotion ? 0 : Math.sin(time * 8) * 0.06;
                    chestPoint(side * (0.44 + swing), 0.33, 0.12, vA);
                    goal.lerp(vA, wWave);
                    pole.lerp(chestDir(side * 0.6, -1, -0.2, vB), wWave);
                }
                if (wPoint > 0.001) {
                    // Straight arm aimed at the card point: the index finger continues this line.
                    D.copy(sim.target).sub(S).normalize();
                    vA.copy(S).addScaledVector(D, reach * 0.985);
                    goal.lerp(vA, wPoint);
                    pole.lerp(chestDir(side * 0.25, -1, -0.15, vB), wPoint);
                }

                const k = dt ? 1 - Math.exp(-14 * dt) : 1;
                if (!arm.ready || !dt) {
                    arm.h.copy(goal);
                    arm.pole.copy(pole);
                    arm.ready = true;
                } else {
                    arm.h.lerp(goal, k);
                    arm.pole.lerp(pole, k);
                }

                // Law of cosines → elbow position on the pole side.
                D.copy(arm.h).sub(S);
                const d = THREE.MathUtils.clamp(D.length(), 0.05, reach - 0.001);
                D.normalize();
                const cosA = THREE.MathUtils.clamp((L1 ** 2 + d * d - L2 ** 2) / (2 * L1 * d), -1, 1);
                const sinA = Math.sqrt(1 - cosA * cosA);
                perp.copy(arm.pole).addScaledVector(D, -arm.pole.dot(D));
                if (perp.lengthSq() < 1e-6) perp.set(0, -1, 0);
                perp.normalize();
                E.copy(S).addScaledVector(D, L1 * cosA).addScaledVector(perp, L1 * sinA);
                const wristPos = vA.copy(S).addScaledVector(D, d);

                // Elbow hinge axis ⟂ bend plane; rest: elbow back, palm down.
                h1.crossVectors(perp, D).normalize();
                u1.copy(E).sub(S).normalize();
                f1.copy(wristPos).sub(E).normalize();
                orient(arm.upper, arm.d0, arm.h0, u1, hU.copy(h1).addScaledVector(u1, -h1.dot(u1)).normalize());
                orient(arm.fore, arm.f0, arm.h0, f1, hF.copy(h1).addScaledVector(f1, -h1.dot(f1)).normalize());

                // Wrist: straight for pointing, tilted toward the head when touching, open when waving.
                arm.tilt = damp(arm.tilt || 0, -wTouch * 0.7 + wWave * 0.25, 14, dt || 1);
                arm.hand.quaternion.copy(arm.hand.userData.rest).multiply(qAxis(arm.handTilt, arm.tilt));
                const mode = wPoint > 0.35 ? 1 : wWave > 0.35 ? 2 : wTouch > 0.35 ? 3 : 0;
                curlFingers(arm, mode, k);
            };

            const applyPose = (time, dt) => {
                const breath = reducedMotion ? 0 : Math.sin(time * 1.6);
                const hipRoll = reducedMotion ? 0 : Math.sin(time * 0.45) * 0.012;
                p.hips.b.quaternion.copy(p.hips.b.userData.rest).multiply(qAxis(p.hips.roll, hipRoll));

                // Look direction: at the target while pointing, gentle "looking around" while idle.
                let yaw = reducedMotion ? 0 : Math.sin(time * 0.37) * 0.3 + Math.sin(time * 0.9) * 0.06;
                let pitch = reducedMotion ? 0 : Math.sin(time * 0.29) * 0.06;
                if (sim.aim > 0.001) {
                    p.head.getWorldPosition(headPos);
                    tmpV.copy(sim.target).sub(headPos);
                    // Keep a three-quarter view: the face turns toward the card but never away from the viewer.
                    const tYaw = THREE.MathUtils.clamp(Math.atan2(tmpV.x, tmpV.z) * 0.75, -0.62, 0.62);
                    const tPitch = THREE.MathUtils.clamp(-Math.atan2(tmpV.y, Math.hypot(tmpV.x, tmpV.z)), -0.5, 0.6);
                    yaw = THREE.MathUtils.lerp(yaw, tYaw, sim.aim);
                    pitch = THREE.MathUtils.lerp(pitch, tPitch, sim.aim);
                }
                sim.lookYaw = damp(sim.lookYaw, yaw, 10, dt || 1);
                sim.lookPitch = damp(sim.lookPitch, pitch, 10, dt || 1);
                // Spread the turn down the spine: spine, spine1, spine2, neck, head.
                const yawK = [0.12, 0.1, 0.1, 0.25, 0.43];
                const pitchK = [0, 0, 0, 0.35, 0.65];
                p.look.forEach((j, i) => {
                    const pt = sim.lookPitch * pitchK[i] + (i === 4 ? sim.nod : 0) + (i === 2 ? breath * 0.01 : 0);
                    j.b.quaternion
                        .copy(j.b.userData.rest)
                        .multiply(qAxis(j.yaw, sim.lookYaw * yawK[i]))
                        .multiply(tmpQ.setFromAxisAngle(j.pitch, pt));
                });
                p.root.updateMatrixWorld(true);
                frames();

                // Idle: every few seconds one hand reaches up to the headset, like adjusting it.
                const cycle = reducedMotion ? 99 : time % 9;
                const idleTouch = cycle > 5 && cycle < 7.4 ? Math.sin(((cycle - 5) / 2.4) * Math.PI) : 0;
                const idleSide = Math.floor(time / 9) % 2 ? 1 : -1;
                sim.idleTouch = damp(sim.idleTouch, idleTouch * (1 - sim.aim) * (1 - sim.wave), 6, dt || 1);

                [1, -1].forEach((side) => {
                    const isPointer = sim.side === side;
                    const wPoint = isPointer ? sim.aim : 0;
                    // While pointing, the free hand rests on the headset (as if holding it in place).
                    const wTouch = Math.max(isPointer ? 0 : sim.aim, side === idleSide ? sim.idleTouch : 0);
                    const wWave = side === -1 ? sim.wave : 0;
                    solveArm(side, wPoint, wTouch * (1 - wPoint), wWave, dt, time);
                });
                p.root.updateMatrixWorld(true);

            };

            /* --------------------------------------------------------- anchor */
            const tip = new THREE.Vector3();
            const chestPt = new THREE.Vector3();
            const anchor = new THREE.Vector3();
            const fingertip = (out) => p.arms[sim.side].tipBone.getWorldPosition(out);
            publishAnchor = () => {
                if (!anchorRef) return;
                chestPoint(0, 0.06, 0.13, chestPt);
                fingertip(tip);
                anchor.lerpVectors(chestPt, tip, Math.min(1, sim.aim * 1.3)).project(camera);
                const rect = renderer.domElement.getBoundingClientRect();
                anchorRef.current = { x: rect.left + ((anchor.x + 1) / 2) * rect.width, y: rect.top + ((1 - anchor.y) / 2) * rect.height };
            };

            const updateLaser = () => {
                const show = isMobile ? sim.aim : 0;
                laser.material.opacity = show * 0.85;
                laserDot.material.opacity = show;
                if (show < 0.01) return;
                fingertip(tip);
                const d = tmpV.copy(sim.target).sub(tip);
                const len = d.length();
                laser.scale.set(1, len, 1);
                laser.position.copy(tip).addScaledVector(d, 0.5);
                laser.quaternion.setFromUnitVectors(Y_AXIS, d.normalize());
                laserDot.position.copy(sim.target);
            };

            renderStatic = () => {
                applyPose(0, 0);
                renderer.render(scene, camera);
                publishAnchor();
            };

            /* ---------------------------------------------------------- frame */
            let time = 0;
            const frame = (dt) => {
                time += dt;
                sim.stateT += dt;
                const target = targetRef?.current;

                if (sim.state === STATE.INTRO) {
                    const t = Math.min(1, sim.stateT / INTRO_SECONDS);
                    clipPlane.constant = ease(t) * (HEIGHT + 0.25) - 0.05;
                    scanRing.position.y = clipPlane.constant;
                    scanRing.material.opacity = t < 1 ? 0.9 : 0;
                    if (t >= 1) {
                        clipPlane.constant = 10;
                        sim.state = STATE.IDLE;
                        sim.stateT = 0;
                        if (!target) sim.waveT = WAVE_SECONDS;
                    }
                }
                if (target && resolveTarget(target)) {
                    if (sim.state === STATE.IDLE || sim.state === STATE.RETURNING) {
                        sim.state = STATE.TARGETING;
                        sim.stateT = 0;
                    }
                    // Use the arm on the target's side of the body (no cross-body pointing).
                    if (sim.aim < 0.15) sim.side = sim.target.x >= 0 ? 1 : -1;
                    sim.waveT = 0;
                } else if (sim.state === STATE.TARGETING || sim.state === STATE.CONFIRMING) {
                    sim.state = STATE.RETURNING;
                    sim.stateT = 0;
                }
                const pulse = pulseRef?.current ?? 0;
                if (pulse !== sim.lastPulse) {
                    sim.lastPulse = pulse;
                    if (sim.state !== STATE.INTRO) {
                        sim.state = STATE.CONFIRMING;
                        sim.stateT = 0;
                    }
                    sim.confirm = 1;
                    pulseRing.material.opacity = 1;
                    pulseRing.scale.setScalar(1);
                }
                if (sim.state === STATE.CONFIRMING && sim.stateT > 0.4) {
                    sim.state = target ? STATE.TARGETING : STATE.RETURNING;
                    sim.stateT = 0;
                }
                if (sim.state === STATE.RETURNING && sim.aim < 0.02) sim.state = STATE.IDLE;

                const pointing = sim.state === STATE.TARGETING || sim.state === STATE.CONFIRMING;
                // Camera follow: how far the target lies outside the body's frame decides pull-back / pan.
                {
                    const tx = THREE.MathUtils.clamp(Math.abs(sim.target.x) - 0.3, 0, 1.2);
                    const ty = THREE.MathUtils.clamp(sim.target.y - 1.3, -0.9, 0.9);
                    const wantExtra = pointing ? THREE.MathUtils.clamp(0.08 + tx * 0.18 + Math.abs(ty) * 0.25, 0, 0.3) : 0;
                    const wantX = pointing ? sim.side * Math.min(0.32, 0.1 + tx * 0.25) : 0;
                    const wantDy = pointing ? ty * 0.15 : 0;
                    cam.extra = damp(cam.extra, wantExtra, 4, dt);
                    cam.x = damp(cam.x, wantX, 4, dt);
                    cam.dy = damp(cam.dy, wantDy, 4, dt);
                    placeCamera();
                }
                // λ 10 → ~90 % in ≈230 ms: quick but readable.
                sim.aim = damp(sim.aim, pointing ? 1 : 0, pointing ? 10 : 7, dt);
                sim.waveT = Math.max(0, sim.waveT - dt);
                sim.wave = damp(sim.wave, sim.waveT > 0.35 && !pointing ? 1 : 0, 7, dt);
                sim.confirm = Math.max(0, sim.confirm - dt * 2.5);
                const nodGoal = sim.state === STATE.CONFIRMING ? 0.22 * Math.sin(Math.min(sim.stateT / 0.4, 1) * Math.PI) : 0;
                sim.nod = damp(sim.nod, nodGoal, 18, dt);

                applyPose(time, dt);
                updateLaser();

                floor.rotation.z = time * 0.3;
                floor2.rotation.z = -time * 0.45;
                floor.material.opacity = 0.3 + Math.sin(time * 2) * 0.08 + sim.aim * 0.25;
                if (pulseRing.material.opacity > 0) {
                    if (sim.aim < 0.3) chestPoint(0, 0.06, 0.13, pulseRing.position);
                    else fingertip(pulseRing.position);
                    pulseRing.lookAt(camera.position);
                    pulseRing.scale.multiplyScalar(1 + dt * 8);
                    pulseRing.material.opacity = Math.max(0, pulseRing.material.opacity - dt * 2.4);
                }

                renderer.render(scene, camera);
                publishAnchor();
            };

            onProgress?.(1);
            onReady?.();
            mount.classList.add("is-ready"); // canvas fades in (see .operator__mount.is-ready)
            if (reducedMotion) renderStatic();
            else stopLoop = runWhileVisible(mount, frame, { rootMargin: "60px" });

            // Reduced motion: no loop, so re-render when the target changes.
            let lastKey = "";
            staticPoll = reducedMotion
                ? window.setInterval(() => {
                      const t = targetRef?.current;
                      const k = t ? `${t.x},${t.y}` : "";
                      if (k === lastKey) return;
                      lastKey = k;
                      sim.aim = t && resolveTarget(t) ? 1 : 0;
                      if (t) sim.side = sim.target.x >= 0 ? 1 : -1;
                      renderStatic();
                  }, 120)
                : 0;
        };

        const loader = new GLTFLoader();
        Promise.all([loadGltf(loader, MODEL_URL, (p) => !disposed && onProgress?.(p)), loadGltf(loader, HEADSET_URL)])
            .then(([body, headset]) => {
                const person = rigPerson(body, headset, [clipPlane]);
                if (disposed) {
                    person.owned.geometries.forEach((g) => g.dispose());
                    person.owned.materials.forEach((m) => m.dispose());
                    person.owned.textures.forEach((t) => t.dispose());
                    return;
                }
                start(person);
            })
            .catch(() => !disposed && onError?.());

        return () => {
            disposed = true;
            stopLoop();
            window.clearInterval(staticPoll);
            ro.disconnect();
            window.removeEventListener("scroll", onScroll);
            if (p) {
                p.owned.geometries.forEach((g) => g.dispose());
                p.owned.materials.forEach((m) => m.dispose());
                p.owned.textures.forEach((t) => t.dispose());
            }
            fx.forEach((o) => {
                o.geometry.dispose();
                o.material.dispose();
            });
            envTex.dispose();
            pmrem.dispose();
            renderer.dispose();
            renderer.domElement.remove();
            if (anchorRef) anchorRef.current = null;
            delete window.__naOperator;
        };
    }, [mouseRef, targetRef, pulseRef, anchorRef, reducedMotion, isMobile, onError, onReady, onProgress]);

    return <div ref={mountRef} className="operator__mount" />;
}
