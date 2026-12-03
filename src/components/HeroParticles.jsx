import { useEffect, useRef } from "react";
import * as THREE from "three";
import { C } from "../lib/theme";
import { maxPixelRatio, prefersReducedMotion, runWhileVisible } from "../lib/hooks";

/**
 * Decorative particle field behind the hero that leans toward the pointer. On phones the finger
 * (or phone tilt) drives it; with no input for a while it follows a slow drifting point instead.
 * Pauses off-screen / in background tabs.
 */
export default function HeroParticles({ mouseRef, isMobile }) {
    const mountRef = useRef(null);

    useEffect(() => {
        const mount = mountRef.current;
        if (!mount) return undefined;
        const reduced = prefersReducedMotion();
        const w = mount.clientWidth || 1;
        const h = mount.clientHeight || 1;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(60, w / h, 0.1, 1000);
        camera.position.z = 30;

        let renderer;
        try {
            renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "low-power" });
        } catch {
            return undefined; // no WebGL — the CSS grid background remains
        }
        renderer.setPixelRatio(maxPixelRatio(isMobile));
        renderer.setSize(w, h);
        renderer.domElement.setAttribute("aria-hidden", "true");
        mount.appendChild(renderer.domElement);

        const count = isMobile ? 420 : 1000;
        const positions = new Float32Array(count * 3);
        const origin = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);
        const cyan = new THREE.Color(C.cyan);
        const accent = new THREE.Color(C.orange);
        for (let i = 0; i < count; i++) {
            const r = 8 + Math.random() * 20;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            origin[i * 3] = positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
            origin[i * 3 + 1] = positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
            origin[i * 3 + 2] = positions[i * 3 + 2] = r * Math.cos(phi);
            const c = Math.random() > 0.85 ? accent : cyan;
            colors.set([c.r, c.g, c.b], i * 3);
        }
        const geom = new THREE.BufferGeometry();
        geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        geom.setAttribute("color", new THREE.BufferAttribute(colors, 3));
        const mat = new THREE.PointsMaterial({
            size: isMobile ? 0.12 : 0.08,
            vertexColors: true,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        });
        const points = new THREE.Points(geom, mat);
        scene.add(points);

        let t = 0;
        let time = 0;
        let mx = 0;
        let my = 0;
        const frame = (dt) => {
            t += dt * 0.18;
            time += dt;
            const m = mouseRef.current;
            let tx = m.nx;
            let ty = m.ny;
            if (isMobile && performance.now() - m.lastMove > 2500) {
                // Idle on a phone: an invisible "cursor" drifts so the field still feels alive.
                tx = Math.sin(time * 0.35) * 0.7;
                ty = Math.sin(time * 0.23 + 1) * 0.5;
            }
            // Smoothed follow (touch / tilt input is jumpy; on desktop it stays snappy).
            const k = 1 - Math.exp(-(isMobile ? 3 : 12) * dt);
            mx += (tx - mx) * k;
            my += (ty - my) * k;
            const arr = geom.attributes.position.array;
            for (let i = 0; i < count; i++) {
                const breath = 1 + Math.sin(t + i * 0.1) * 0.03;
                arr[i * 3] = origin[i * 3] * breath + mx * (isMobile ? 3 : 2);
                arr[i * 3 + 1] = origin[i * 3 + 1] * breath + my * (isMobile ? 3 : 2);
                arr[i * 3 + 2] = origin[i * 3 + 2] * breath;
            }
            geom.attributes.position.needsUpdate = true;
            points.rotation.y = t * 0.5 + mx * 0.3;
            points.rotation.x = my * 0.2;
            renderer.render(scene, camera);
        };

        let stop = () => {};
        if (reduced) frame(0);
        else stop = runWhileVisible(mount, frame);

        const onResize = () => {
            const nw = mount.clientWidth;
            const nh = mount.clientHeight;
            if (!nw || !nh) return;
            camera.aspect = nw / nh;
            camera.updateProjectionMatrix();
            renderer.setSize(nw, nh);
            if (reduced) frame(0);
        };
        window.addEventListener("resize", onResize);

        return () => {
            stop();
            window.removeEventListener("resize", onResize);
            renderer.domElement.remove();
            geom.dispose();
            mat.dispose();
            renderer.dispose();
        };
    }, [mouseRef, isMobile]);

    return <div ref={mountRef} className="hero__particles" aria-hidden="true" />;
}
