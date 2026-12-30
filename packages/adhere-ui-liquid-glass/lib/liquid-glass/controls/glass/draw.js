"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.roundRect = roundRect;
exports.fontFamily = fontFamily;
exports.drawTrack = drawTrack;
exports.drawLabel = drawLabel;
exports.drawIcon = drawIcon;
exports.scaleOptics = scaleOptics;
function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.roundRect(x, y, Math.max(w, 0), Math.max(h, 0), rr);
}
let cachedFont = '';
/** The page's font stack, so canvas labels match the DOM. */
function fontFamily() {
    if (!cachedFont && typeof document !== 'undefined')
        cachedFont = getComputedStyle(document.body).fontFamily;
    return cachedFont || 'system-ui, sans-serif';
}
/** The fill advances from inline start. The dirty box always uses physical canvas coordinates. */
function drawTrack(ctx, o) {
    const { x, y, length, height, fillLength } = o;
    roundRect(ctx, x, y - height / 2, length, height, height / 2);
    ctx.fillStyle = o.track;
    ctx.fill();
    const width = Math.max(height, fillLength);
    const left = o.rtl ? x + length - width : x;
    const box = [Math.min(x, left), y - height / 2, Math.max(x + length, left + width), y + height / 2];
    if (fillLength <= 0 || (o.fillOpacity ?? 1) <= 0)
        return box;
    ctx.save();
    ctx.globalAlpha = o.fillOpacity ?? 1;
    roundRect(ctx, left, y - height / 2, width, height, height / 2);
    if (o.accentDeep) {
        const fill = ctx.createLinearGradient(x, y - height / 2, x, y + height / 2);
        fill.addColorStop(0, o.accent);
        fill.addColorStop(1, o.accentDeep);
        ctx.fillStyle = fill;
    }
    else
        ctx.fillStyle = o.accent;
    ctx.fill();
    ctx.restore();
    return box;
}
function drawLabel(ctx, text, cx, cy, size, color, weight = 600) {
    ctx.font = `${weight} ${size}px ${fontFamily()}`;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, cy + size * 0.04);
}
const pathCache = new Map();
/** Strokes one of the Icon set's 24 × 24 glyphs centered at (cx, cy). */
function drawIcon(ctx, shape, cx, cy, size, color, strokeWidth = 2) {
    ctx.save();
    ctx.translate(cx - size / 2, cy - size / 2);
    ctx.scale(size / 24, size / 24);
    ctx.strokeStyle = color;
    ctx.lineWidth = strokeWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const [x, y, r] of shape.circles ?? []) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.stroke();
    }
    for (const d of shape.paths) {
        let p = pathCache.get(d);
        if (!p) {
            p = new Path2D(d);
            pathCache.set(d, p);
        }
        ctx.stroke(p);
    }
    ctx.restore();
}
/** Scales the slider's spatial optics (designed for a 120-unit lens) to another lens height. */
function scaleOptics(o, k) {
    return {
        ...o,
        refraction: o.refraction * k,
        restRefraction: o.restRefraction * k,
        bevelWidth: o.bevelWidth * k,
        shadowSoftness: o.shadowSoftness * k,
        shadowOffset: o.shadowOffset * k,
    };
}
