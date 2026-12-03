import { useEffect, useRef, useState } from "react";
import { setupHologramRenderer, createHologramInstance, createHologramAnimator } from "../hologramModels";
import { maxPixelRatio, prefersReducedMotion, runWhileVisible } from "../lib/hooks";
import { Loader3D } from "./ui";

/** Disposes only what this chamber created (pedestal, lights) — never the shared model templates. */
function disposeOwned(scene, keep) {
    scene.traverse((o) => {
        if (keep.has(o)) return;
        let p = o.parent;
        while (p) {
            if (keep.has(p)) return;
            p = p.parent;
        }
        o.geometry?.dispose?.();
        const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
        mats.forEach((m) => m.dispose?.());
    });
}

/**
 * One WebGL hologram chamber. Renders only while on-screen and the tab is visible.
 * Each kind is instanced once per chamber and kept; switching kinds just toggles
 * visibility, so hovering quickly between items can never leave the stage empty.
 */
export default function ProjectHologram({ kind, isMobile, loadingLabel }) {
    const mountRef = useRef(null);
    const ctxRef = useRef(null);
    const [shownKind, setShownKind] = useState(null); // kind currently on stage (null = still loading)

    useEffect(() => {
        const mount = mountRef.current;
        if (!mount) return undefined;
        let setup;
        try {
            setup = setupHologramRenderer(mount, isMobile);
        } catch {
            return undefined;
        }
        const { scene, camera, renderer, group } = setup;
        renderer.setPixelRatio(maxPixelRatio(isMobile));
        renderer.domElement.setAttribute("aria-hidden", "true");
        const reduced = prefersReducedMotion();

        const ctx = {
            group,
            instances: new Map(), // kind -> { state, tick }
            pending: new Map(), // kind -> promise
            current: null,
            disposed: false,
        };
        ctxRef.current = ctx;
        mount.__holo = ctx; // test hook

        const frame = () => {
            const inst = ctx.current && ctx.instances.get(ctx.current);
            if (inst && !reduced) inst.tick(group);
            renderer.render(scene, camera);
        };
        const stop = runWhileVisible(mount, frame);

        const onResize = () => {
            const nw = mount.clientWidth;
            const nh = mount.clientHeight;
            if (!nw || !nh) return;
            camera.aspect = nw / nh;
            camera.updateProjectionMatrix();
            renderer.setSize(nw, nh);
            if (reduced) frame();
        };
        const ro = new ResizeObserver(onResize);
        ro.observe(mount);
        ctx.renderOnce = () => renderer.render(scene, camera);

        return () => {
            ctx.disposed = true;
            stop();
            ro.disconnect();
            const keep = new Set([...ctx.instances.values()].map((i) => i.state.root));
            keep.forEach((root) => group.remove(root));
            disposeOwned(scene, keep);
            renderer.dispose();
            renderer.forceContextLoss?.();
            renderer.domElement.remove();
            ctxRef.current = null;
        };
    }, [isMobile]);

    useEffect(() => {
        const ctx = ctxRef.current;
        if (!kind || !ctx) return;
        ctx.current = kind;

        const show = () => {
            ctx.instances.forEach((inst, k) => {
                inst.state.root.visible = k === ctx.current;
            });
            ctx.renderOnce?.();
            setShownKind(ctx.instances.has(ctx.current) ? ctx.current : null);
        };

        if (ctx.instances.has(kind)) {
            show();
            return;
        }
        show(); // hide the previous model while the new one loads
        if (ctx.pending.has(kind)) return;
        const p = createHologramInstance(kind)
            .then((state) => {
                if (ctx.disposed || !state?.root) return;
                ctx.instances.set(kind, { state, tick: createHologramAnimator(kind, state) });
                ctx.group.add(state.root);
                show();
            })
            .catch(() => {})
            .finally(() => ctx.pending.delete(kind));
        ctx.pending.set(kind, p);
    }, [kind, isMobile]);

    const loading = shownKind !== kind;
    return (
        <>
            <div ref={mountRef} className={`holo__mount${loading ? "" : " is-ready"}`} aria-hidden="true" />
            <Loader3D active={loading} label={loadingLabel} />
        </>
    );
}
