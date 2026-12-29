"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.controlRanges = void 0;
// Keep shared field names (e.g. lensScale) local to the relevant control.
exports.controlRanges = {
    boxSize: [1, 256],
    knobBounce: [0, 0.95],
    restFrost: [0, 1],
    rimIntensity: [0, 10],
    magnification: [-0.95, 4],
    motionStretch: [0, 100],
    motionSmoothing: [0.1, 200],
    pressSpeed: [0.1, 200],
    pressBounce: [0, 0.95],
    strokeWidth: [0, 24],
};
