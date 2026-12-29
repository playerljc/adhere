'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useGlassCanvas = useGlassCanvas;
const react_1 = require("react");
/**
 * Registers a canvas with the shared glass renderer. The spec is read fresh every
 * frame, so callers keep animation state in refs and simply return a new spec.
 *
 * `failed`: the glass cannot be drawn (no WebGL2, or its context was lost and has not come
 * back). The control then hides its canvas and shows a plain CSS look in its place.
 */
function useGlassCanvas(spec) {
    const canvasRef = (0, react_1.useRef)(null);
    const specRef = (0, react_1.useRef)(spec);
    specRef.current = spec;
    const handle = (0, react_1.useRef)(null);
    const [failed, setFailed] = (0, react_1.useState)(false);
    (0, react_1.useEffect)(() => {
        const canvas = canvasRef.current;
        if (!canvas)
            return;
        let disposed = false;
        // The renderer loads lazily: it is the control's own chunk, fetched when one is on the page.
        import('./runtime.js')
            .then(async ({ getGlassRuntime }) => {
            if (disposed)
                return;
            const runtime = await getGlassRuntime(specRef.current);
            if (disposed)
                return;
            const view = await runtime.createView(canvas, () => specRef.current, (gone) => !disposed && setFailed(gone));
            if (disposed)
                view.dispose();
            else
                handle.current = view;
        })
            .catch((error) => {
            console.warn('Liquid glass renderer unavailable', error);
            if (!disposed)
                setFailed(true);
        });
        return () => {
            disposed = true;
            handle.current?.dispose();
            handle.current = null;
        };
    }, []);
    // Any React render (new props, theme, size) repaints once.
    (0, react_1.useEffect)(() => {
        handle.current?.invalidate();
    });
    const invalidate = (0, react_1.useCallback)(() => handle.current?.invalidate(), []);
    return { canvasRef, invalidate, failed };
}
