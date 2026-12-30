'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CAROUSEL = exports.createCarouselController = void 0;
exports.GlassCarousel = GlassCarousel;
exports.GlassCarouselSlides = GlassCarouselSlides;
exports.GlassCarouselItem = GlassCarouselItem;
exports.GlassCarouselControls = GlassCarouselControls;
exports.GlassCarouselIndicators = GlassCarouselIndicators;
exports.GlassCarouselPlay = GlassCarouselPlay;
exports.GlassCarouselPrevious = GlassCarouselPrevious;
exports.GlassCarouselNext = GlassCarouselNext;
const react_1 = require("react");
const jsx_runtime_1 = require("react/jsx-runtime");
// GlassCarousel — a row of slides you browse by dragging, flicking, a trackpad swipe, the arrow
// keys, or the controls under it. The current slide sits in the middle; its neighbours stay in
// view at the sides, smaller and dimmer the further they are, as a hint that there is more. Under
// the row: a pill of dots whose current one is a bar, and round buttons of glass, the kit's own
// GlassButton, for previous and next (and for play and pause, when the carousel turns by itself:
// then the bar fills as the slide's time runs).
//
// `orientation="vertical"` turns all of it: a column of slides that scrolls up and down, its
// neighbours above and below, and the controls in two columns as tall as the slide in the middle:
// play and the dots (one under the other, with a bar that fills downwards) at the slides' start,
// up and down at their end. A column has no height of its own, so
// the carousel is `height` tall (`512px` unless you say), `slideSize` is a slide's height there
// (`min(60cqh, 308px)`: `cqh` is a share of the carousel's height) and a slide is as wide as the
// column. The ends that blur, fade and bend are then the top and the bottom, and the controls are
// 32 px in a carousel under 420 px tall, not wide.
//
// The first time a carousel is seen, its play button and its pill of dots come up from below as
// one body of glass, and the button then buds off the pill's end (its top, in a vertical
// carousel) exactly as a layer buds off GlassSearch's field: the pill's glass draws it as its own
// droplet (GlassLayer's `data-glass-drop="beside"` and `"above"`, on the engine's BUD and its bud
// springs), and once the droplet has come to rest the button's own glass takes its place
// (CAROUSEL.arrive; GlassCarouselControls).
//
//   <GlassCarousel aria-label="New in the shop">
//     <GlassCarouselSlides>
//       <GlassCarouselItem>…</GlassCarouselItem>
//       <GlassCarouselItem>…</GlassCarouselItem>
//     </GlassCarouselSlides>
//     <GlassCarouselControls />
//   </GlassCarousel>
//
// A slide is as wide as `slideSize` says (`min(72cqw, 308px)` unless you say: `cqw` is a share
// of the carousel's own width), and what it shows is its children's business: a card, a picture.
// GlassCarouselControls with nothing in it is the row described above; write its children
// yourself (GlassCarouselPlay, GlassCarouselIndicators, GlassCarouselPrevious, GlassCarouselNext)
// to leave some out or to order them differently. `interval` (ms) on the carousel adds the play
// button to that row; `defaultPlaying` starts it turning.
//
// The look and its numbers (how much a neighbour shrinks and dims, the sizes and the spacing) are
// those of Arc UI's Carousel (uiarc.dev/components/carousel, MIT, © Arc UI), read from its source.
// The dots are those of Chánh Đại's Apple Carousel (chanhdai.com/components/apple-carousel, MIT),
// read from its source too and brought to this row's 48 px (32 in a carousel the row would not fit in): a pill that holds them (here of the
// buttons' glass, as a surface), the current
// one three dots wide, its width changing over 400 ms, and a fill that runs along it from its
// start over the time a slide is shown. What moves the slides is not: here that is UI SDK's
// carousel (native scrolling and snapping, the drag and its rubber band, the keyboard, the loop,
// rotation and its pauses, ARIA), and this file only reads where the slides are, every frame they
// move, and writes each one's size and dimness from it (CAROUSEL). One thing more is ours: a
// slide the row is sent to (a dot, a neighbour, a key, the rotation) is shown arriving on a
// softer spring than UI SDK's, that of HorizonX's Glass Edge Slider (CAROUSEL.glide; the glide,
// in GlassCarouselSlides). UI SDK's spring cannot be set, so the row is left to it and the faces
// are shown behind it by what is left of the way.
//
// With `fade` on GlassCarouselSlides (off unless you ask, since 3.4.16: the ends are plain, and a
// slide is cut off where the window ends) the slides go out of focus and fade away at the window's two ends: a
// progressive blur, after Skiper UI's (Skiper 41, skiper-ui.com, by @gurvinder-singh02), in four
// layers of `backdrop-filter`, each in its own band and twice as blurred as the one inside it,
// under a mask that fades the window itself, so it needs no colour of the page behind it. Those
// layers are there from Tailwind's `sm` up: on a phone a backdrop blur over a row that moves
// stutters, and the ends of a phone only fade. (Set aside, SOFT.on: there the same blur drawn in WebGL2 instead, by the canvases of the glass on the
// ends (below) from the pictures of the slides: one radius at every point, what the four layers
// come to there, read in a few points from the pictures' mips (SOFT). It ends where the slide in
// the middle begins, so that one stays sharp in a narrow carousel. Without WebGL2 the ends of a
// phone only fade.) `fade` is `true` for the kit's ends;
// an object in its place says how wide an end is and how blurred at the very edge (`edge`, `blur`).
//
// `bend` on GlassCarouselSlides puts thick glass on the two ends as well (under a finger the row
// is scrolled by the browser, off the main thread, and the glass would show the slides a frame
// behind: there it draws them where they will be a frame on, `CAROUSEL.lead`), under the blur and the
// fade (or alone, with `fade={false}`): a slide that passes
// under it is pushed towards the middle, more along its middle line than at its top and bottom,
// and its colours part, as through the rim of a lens. The law of that bend (a push and a swell that both fall off
// exponentially from each edge) is that of HorizonX's Glass Edge Slider
// (horizonx.so/tools/glass-edge-slider), read off its running preview; nothing else of it is
// here. Theirs is one canvas that draws pictures; here the slides stay DOM, and only the two ends
// are drawn: each slide is pictured once (dom-snapshot.ts), a small WebGL2 canvas over each end
// draws those pictures bent, and the slides themselves are masked out under it. The bend comes
// to exactly nothing before the glass's inner end, and over the rest the glass fades into the
// slides themselves, so no line shows where the canvas meets the page. Without WebGL2, and
// while the browser has taken a canvas's context away (it hands it back: the glass is then made
// and drawn again), the ends only blur and fade. What a slide shows is pictured when it is laid
// out, resized or its content changes, and again when a picture inside it arrives: a hover state
// or a video inside a slide does not show under the glass.
// Needs @ui-sdk/core and @ui-sdk/react. COPY VERBATIM. MIT — https://github.com/bilalgursen/liquid-glass
const engine_1 = require("../theme/engine");
const context_1 = require("../theme/context");
const direction_1 = require("../theme/direction");
const intl_1 = require("../intl");
const carousel_1 = require("@ui-sdk/react/carousel");
Object.defineProperty(exports, "createCarouselController", { enumerable: true, get: function () { return carousel_1.createCarouselController; } });
const react_2 = require("react");
const dom_snapshot_1 = require("./dom-snapshot");
const engine_2 = require("./engine");
const glass_button_1 = require("./glass-button");
const glass_layer_1 = require("./glass-layer");
/** The look, in numbers (Arc UI's Carousel). */
exports.CAROUSEL = {
    /** A slide one whole step from the middle: its scale and its opacity. Further ones stay there. */
    scale: 0.9,
    dim: 0.5,
    /** A dot and the current one's bar: their width (px), and how long and on what curve one becomes the other (Chánh Đại's Apple Carousel). */
    dot: 8,
    bar: 24,
    /** The same where the controls are 32 px and not 48: under a carousel too narrow for the row at 48 px, and beside a vertical one shorter than `narrow` (px). */
    small: { dot: 6, bar: 18 },
    narrow: 420,
    /** A vertical carousel narrower than this (px) has the 32 px controls too: they stand on its two sides, and at 48 px would leave the column of slides too little of a phone's width. */
    slim: 340,
    /** How many frames ahead the glass on the ends draws the slides under a finger, whose scroll the browser shows before a frame of ours can. */
    lead: 1,
    morph: '400ms cubic-bezier(0.645, 0.045, 0.355, 1)',
    /** A press that moves less than this (px) is a tap: on a neighbour, it brings that slide to the middle. */
    slop: 6,
    /** The ends of the window, where the slides blur and fade: how wide each is, the blur at the very edge (px), and in how many layers it gets there. (`fade` on GlassCarouselSlides takes the first two in an object; tried out in /carousel-lab.) */
    edge: 'min(20cqw, 240px)',
    blur: 16,
    layers: 4,
    /**
     * The glass on the ends (`bend`), in shares of a slide's width. The law is that of HorizonX's
     * Glass Edge Slider; the numbers are ours, set in /carousel-lab on 2026-12-10 (theirs: push
     * 0.38, reach 0.132, swell 0.31, swellReach 0.157, bow 0.04, and no split): a long, soft push,
     * a little stronger along the middle line, a lighter swell over a longer way, and the colours parted a quarter wider than the push.
     * How far the edge pushes what is under it towards the middle (`push`) and over what length that
     * falls to 1/e (`reach`); how much taller a slide is at the very edge (`swell`) and that one's
     * length (`swellReach`); how much stronger the push is along the middle line than at the slides'
     * top and bottom (`bow`); and how deep the glass is, in reaches (`depth`): there the bend is
     * nothing. A window with less room beside its middle slide than
     * that gets a shallower glass of the same shape. `split` is ours: how far the glass parts the
     * colours, as a share of the push (red is pushed that much more, blue that much less; 0: not at
     * all). Tuned in /carousel-lab.
     */
    bend: { push: 2, reach: 2, swell: 0.095, swellReach: 0.89, bow: 0.31, depth: 3.15, split: 1.255 },
    /** How long the slides go on being read after the last time they were seen to move (ms): a spring's slow end falls within it. */
    watch: 240,
    /**
     * How softly the row comes to a slide it was sent to (a dot, a neighbour tapped, an arrow key,
     * the rotation): a critically damped spring of this many rad/s, which is the step of HorizonX's
     * Glass Edge Slider, read off its running preview on 2026-12-10 (the place it hands its shader,
     * frame by frame over three steps: 5.0 fits it to 0.0004 of a card). UI SDK's own spring to a
     * slide is 18.5 (a response of 0.34 s) and is not ours to set, so the row is only shown gliding: see GlassCarouselSlides.
     * A drag let go keeps UI SDK's spring.
     */
    glide: 5,
    /**
     * How the play button and the pill of dots arrive, the first time the carousel is seen: one
     * body, from `rise` px below, on `spring`; once that has `part` of its way left (0–1), the
     * button buds off the pill's end. That part is GlassSearch's, to the number: the
     * engine's BUD and SPRINGS.bud*, and how the icon comes with the droplet (`icon`: it begins
     * when the droplet is `from` of the way out and is all there at `to`, fading up, growing from
     * `scale` × its size and clearing out of `blur` px).
     */
    arrive: { rise: 40, spring: { omega: 10, zeta: 0.8 }, part: 0.15, icon: { from: 0.7, to: 0.99, scale: 0.4, blur: 7 } },
};
/** What the parts under a carousel need of it. */
/** What the pill of dots does with the play button over it while the two arrive (GlassCarouselControls): nothing, one body with it, or letting it go. */
const Arrival = (0, react_2.createContext)('none');
const SlideCount = (0, react_2.createContext)(0);
const Shared = (0, react_2.createContext)({ controller: null, rotates: false, vertical: false });
/** The window fades to nothing over each end, `edge` wide (the top and the bottom of a vertical one). */
const fadeOf = (edge, vertical) => `linear-gradient(to ${vertical ? 'bottom' : 'right'}, transparent, black ${edge}, black calc(100% - ${edge}), transparent)`;
// A vertical carousel (UI SDK's data-orientation on the carousel and its window): the same rules
// turned. The window is cut for the glass from its top and bottom, a dot grows into its bar
// downwards, the fill runs down the bar, and the small dots are for a carousel short of height. (They come after the rules they turn, and name the
// carousel, so they win where both apply.)
const UPRIGHT = '[data-glass-carousel][data-orientation=vertical]';
const UPRIGHT_CSS = `[data-glass-carousel-bent]>[data-glass-carousel-window][data-orientation=vertical]{-webkit-mask-image:linear-gradient(to bottom,transparent var(--b),black var(--m),black calc(100% - var(--m)),transparent calc(100% - var(--b)));mask-image:linear-gradient(to bottom,transparent var(--b),black var(--m),black calc(100% - var(--m)),transparent calc(100% - var(--b)))}
${UPRIGHT} [data-glass-carousel-dot]>span{width:var(--lg-indicator-size,calc(var(--lg-unit, 1px) * ${exports.CAROUSEL.dot}));height:var(--lg-indicator-size,calc(var(--lg-unit, 1px) * ${exports.CAROUSEL.dot}));transition-property:height,background-color}
${UPRIGHT} [data-glass-carousel-dot][data-selected]>span{width:var(--lg-indicator-size,calc(var(--lg-unit, 1px) * ${exports.CAROUSEL.dot}));height:var(--lg-indicator-bar,calc(var(--lg-unit, 1px) * ${exports.CAROUSEL.bar}))}
@container (max-height:${exports.CAROUSEL.narrow}px) or (max-width:${exports.CAROUSEL.slim}px){${UPRIGHT} [data-glass-carousel-dot]>span{width:var(--lg-indicator-size,calc(var(--lg-unit, 1px) * ${exports.CAROUSEL.small.dot}));height:var(--lg-indicator-size,calc(var(--lg-unit, 1px) * ${exports.CAROUSEL.small.dot}))}${UPRIGHT} [data-glass-carousel-dot][data-selected]>span{width:var(--lg-indicator-size,calc(var(--lg-unit, 1px) * ${exports.CAROUSEL.small.dot}));height:var(--lg-indicator-bar,calc(var(--lg-unit, 1px) * ${exports.CAROUSEL.small.bar}))}}
${UPRIGHT} [data-glass-carousel-fill]{transform:scaleY(0);transform-origin:50% 0}
${UPRIGHT} [data-glass-carousel-dot][data-selected] [data-glass-carousel-fill]{transform:scaleY(1)}
@keyframes glass-carousel-fill-down{from{transform:scaleY(0)}}
${UPRIGHT}[data-playing] [data-glass-carousel-dot][data-selected] [data-glass-carousel-fill]{animation-name:glass-carousel-fill-down}
[data-glass-carousel-arriving]{opacity:0}
[data-glass-carousel-buds=dots] [data-glass-carousel-play],[data-glass-carousel-buds=steps] [data-glass-carousel-step]{opacity:0}
[data-glass-carousel]:not([data-playing]) [data-glass-carousel-bud-pause],[data-glass-carousel][data-playing] [data-glass-carousel-bud-play]{display:none}
@media (prefers-reduced-motion:reduce){${UPRIGHT} [data-glass-carousel-dot]>span{transition-property:background-color}}
`;
// The current dot is a bar, and its fill runs along it from its start while the carousel turns by
// itself, over the time a slide is shown (UI SDK's --carousel-interval on the carousel); it waits
// while the turning is paused (the pointer over the carousel, the tab hidden), and a carousel
// that stands still shows the bar full. The slides are written by GlassCarouselSlides; before it
// has read them once (the server's paint) the neighbours are already small and dim.
const CAROUSEL_CSS = `
[data-glass-carousel-face]{transform-origin:50% 50%;will-change:scale,opacity}
[data-glass-carousel-item]:not([data-active])>[data-glass-carousel-face]{scale:${exports.CAROUSEL.scale};opacity:${exports.CAROUSEL.dim}}
[data-glass-carousel-item] img{-webkit-user-drag:none}
[data-glass-carousel-bent]>[data-glass-carousel-window]{--b:var(--glass-carousel-bend);--m:var(--glass-carousel-meet);-webkit-mask-image:linear-gradient(to right,transparent var(--b),black var(--m),black calc(100% - var(--m)),transparent calc(100% - var(--b)));mask-image:linear-gradient(to right,transparent var(--b),black var(--m),black calc(100% - var(--m)),transparent calc(100% - var(--b)))}
[data-glass-carousel-glass]{visibility:hidden}
[data-glass-carousel-bent]>[data-glass-carousel-glass]{visibility:visible}
[data-glass-carousel-dot]>span{width:var(--lg-indicator-size,calc(var(--lg-unit, 1px) * ${exports.CAROUSEL.dot}));transition:width ${exports.CAROUSEL.morph},background-color 150ms ease}
[data-glass-carousel-dot][data-selected]>span{width:var(--lg-indicator-bar,calc(var(--lg-unit, 1px) * ${exports.CAROUSEL.bar}))}
[data-glass-carousel-tight] [data-glass-carousel-dot]>span{width:var(--lg-indicator-size,calc(var(--lg-unit, 1px) * ${exports.CAROUSEL.small.dot}))}[data-glass-carousel-tight] [data-glass-carousel-dot][data-selected]>span{width:var(--lg-indicator-bar,calc(var(--lg-unit, 1px) * ${exports.CAROUSEL.small.bar}))}
[data-glass-carousel-fill]{transform:scaleX(0);transform-origin:0 50%}
[data-glass-carousel-fill]:dir(rtl){transform-origin:100% 50%}
[data-glass-carousel-chevron]:dir(rtl){transform:scaleX(-1)}
[data-glass-carousel-dot][data-selected] [data-glass-carousel-fill]{transform:scaleX(1)}
@keyframes glass-carousel-fill{from{transform:scaleX(0)}}
[data-glass-carousel][data-playing] [data-glass-carousel-dot][data-selected] [data-glass-carousel-fill]{animation:glass-carousel-fill var(--carousel-interval,5000ms) linear both}
[data-glass-carousel][data-paused] [data-glass-carousel-fill]{animation-play-state:paused!important}
@media (prefers-reduced-motion:reduce){[data-glass-carousel-fill]{animation:none!important}[data-glass-carousel-dot]>span{transition:background-color 150ms ease}}
${UPRIGHT_CSS}`;
/** The side room that puts a slide in the middle of the carousel; the controls line up with that slide's edges. */
const ROOM = 'px-[calc((100cqw-var(--glass-carousel-slide))/2)]';
/** The same above and below, in a vertical carousel. */
const ROOM_UPRIGHT = 'py-[calc((100cqh-var(--glass-carousel-slide))/2)]';
function GlassCarousel({ children, className = '', orientation = 'horizontal', slideSize, height, controller, style, ...rest }) {
    const Intl = (0, intl_1.useIntl)();
    const tokens = (0, context_1.useGlassTokens)('GlassCarousel');
    const { dir } = (0, direction_1.useDirection)(rest.dir);
    const limit = tokens.cssLength(`${tokens.dimensions.slideMaxSize}px`);
    // (A controller of its own unless you bring one: a tap on a neighbour goes through it.)
    const [own] = (0, react_2.useState)(carousel_1.createCarouselController);
    const vertical = orientation === 'vertical';
    const shared = { controller: controller ?? own, rotates: rest.interval !== undefined || rest.playing !== undefined || !!rest.defaultPlaying, vertical };
    return ((0, jsx_runtime_1.jsxs)(Shared.Provider, { value: shared, children: [(0, jsx_runtime_1.jsx)("style", { href: "liquid-glass-carousel", precedence: "default", children: CAROUSEL_CSS }), (0, jsx_runtime_1.jsx)(carousel_1.Carousel, { "data-adhere-liquid-glass": '', ...tokens.attributes, "data-glass-carousel": "", render: (props) => (0, jsx_runtime_1.jsx)("div", { ...props, "aria-roledescription": rest['aria-roledescription'] ?? Intl.get('carousel') }), align: "center", orientation: orientation, controller: shared.controller, className: vertical ? `flex w-full min-w-0 gap-4 [container-type:size] ${className}` : `@container grid w-full min-w-0 grid-cols-[minmax(0,1fr)] gap-4 ${className}`, style: {
                    ...(vertical ? { height: tokens.cssLength(height ?? tokens.dimensions.height) } : null),
                    ...style,
                    ['--glass-carousel-slide']: slideSize ? tokens.cssLength(slideSize) : `min(${vertical ? '60cqh' : '72cqw'}, ${limit})`,
                }, ...rest, dir: dir, children: (0, jsx_runtime_1.jsx)(direction_1.DirectionScope, { dir: rest.dir, children: children }) })] }));
}
/**
 * The window onto the slides, and the row inside it. It reads where the slides are while they
 * move and writes each one's size and dimness from that.
 */
/** One end's blur: every layer shows in its own band, and blurs twice as much as the one inside it. */
function Blur({ side, edge, blur, ref }) {
    const upright = side === 'top' || side === 'bottom';
    // (The end itself always stands, empty on a phone: it is where the glass reads how wide an end
    // is, and whether its layers are shown is how the glass knows the blur is its own to draw.)
    return ((0, jsx_runtime_1.jsx)("div", { "data-adhere-liquid-glass": '', ref: ref, "aria-hidden": true, "data-glass-carousel-blur": "", className: `pointer-events-none absolute ${upright ? 'inset-x-0' : 'inset-y-0'} select-none`, style: { [side]: 0, [upright ? 'height' : 'width']: edge }, children: Array.from({ length: exports.CAROUSEL.layers }, (_, i) => {
            const mask = `linear-gradient(to ${side}, transparent ${(i / exports.CAROUSEL.layers) * 100}%, black ${((i + 1) / exports.CAROUSEL.layers) * 100}%)`;
            const filter = `blur(${blur / 2 ** (exports.CAROUSEL.layers - 1 - i)}px)`;
            return (0, jsx_runtime_1.jsx)("div", { "data-adhere-liquid-glass": '', className: "absolute inset-0 hidden sm:block", style: { maskImage: mask, WebkitMaskImage: mask, backdropFilter: filter, WebkitBackdropFilter: filter } }, i);
        }) }));
}
/** The most slides the glass at the ends draws (a uniform array's length). */
const BENT = 16;
/** The share of the glass's depth, at its inner end, over which it fades into the slides themselves. */
const MEET = 0.4;
/** Clear room around a slide's picture among the others (device px), so one never shows in its neighbour's blur. */
const GUTTER = 8;
/**
 * The blur the glass draws, where the page's own is not there (a phone). A point is the weighted
 * mean of TAPS points around it, on a sunflower's spiral out to REACH times the blur's radius,
 * weighted as a Gaussian of that radius; each is read from the mip of the slides' pictures that
 * is as coarse as the points are apart (SPREAD of the radius), so nothing between two of them is
 * missed and no grain shows. STRENGTH brings what that gives to what the four layers of
 * backdrop-filter give at the same place.
 * Set aside for now (`on: false`, 2026-12-12: the look on a phone was not liked): the ends of a
 * phone only fade, as they did. All of it stays here to come back improved; `on: true` is the switch.
 */
const SOFT = { on: false, taps: 16, reach: 2, strength: 1.1 };
const SOFT_SPREAD = Math.sqrt(Math.PI / SOFT.taps) * SOFT.reach;
const SOFT_TAPS = (() => {
    const all = Array.from({ length: SOFT.taps }, (_, k) => {
        const f = (k + 0.5) / SOFT.taps;
        const turn = k * Math.PI * (3 - Math.sqrt(5));
        return { x: SOFT.reach * Math.sqrt(f) * Math.cos(turn), y: SOFT.reach * Math.sqrt(f) * Math.sin(turn), w: Math.exp((-SOFT.reach * SOFT.reach * f) / 2) };
    });
    const sum = all.reduce((a, t) => a + t.w, 0);
    return all.map((t) => `vec3(${t.x.toFixed(5)},${t.y.toFixed(5)},${(t.w / sum).toFixed(6)})`).join(',');
})();
const BEND_VERTEX = `#version 300 es
in vec2 p;
void main(){gl_Position=vec4(p,0.,1.);}`;
// A point of the glass shows the page at another point: pushed towards the window's middle by an
// amount that falls off exponentially from the edge (so much at the edge itself that the picture
// turns over there), and nearer the middle line, so what is under the edge looks taller. Both are
// brought to exactly nothing at the glass's inner end (uDepth). Then: which slide is at that
// point, and its picture's colour there. In a vertical carousel (uTurn) the edges are the top and
// the bottom: the same sums with the two axes changed over, and changed back to look a slide up.
const BEND_FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uOrigin,uWindow,uAtlas,uCell;
uniform float uRatio,uCanvas,uDepth,uMeet,uPush,uReach,uSwell,uSwellReach,uBow,uCols,uSplit,uTurn;
uniform int uCount;
uniform vec4 uBox[${BENT}];
uniform vec2 uLook[${BENT}];
uniform sampler2D uPictures;
out vec4 o;
float fall(float d,float l){float e=exp(-uDepth/l);return max(0.,(exp(-d/l)-e)/(1.-e));}
vec4 slide(vec2 s,vec2 gx,vec2 gy){
for(int i=0;i<${BENT};i++){
if(i>=uCount)break;
vec4 b=uBox[i];
vec2 l=(s-b.xy)/b.zw;
if(abs(l.x)<1.&&abs(l.y)<1.){
float n=uLook[i].y;
vec2 cell=vec2(mod(n,uCols),floor(n/uCols))*(uCell+${GUTTER * 2}.)+${GUTTER}.;
vec2 k=uCell/(2.*b.zw)/uAtlas;
return textureGrad(uPictures,(cell+(l*.5+.5)*uCell)/uAtlas,gx*k,gy*k)*uLook[i].x;}}
return vec4(0.);}
vec2 turn(vec2 a){return uTurn>.5?a.yx:a;}
void main(){
vec2 at=turn(uOrigin+vec2(gl_FragCoord.x,uCanvas-gl_FragCoord.y)/uRatio);
float left=at.x,right=uWindow.x-at.x,mid=uWindow.y*.5;
float yn=clamp((at.y-mid)/(mid*1.3),-1.,1.);
float push=uPush*(1.+uBow*(1.-yn*yn))*(fall(left,uReach)-fall(right,uReach));
float swell=1.+uSwell*(fall(left,uSwellReach)+fall(right,uSwellReach));
vec2 s=turn(vec2(at.x+push,mid+(at.y-mid)/swell));
vec2 gx=dFdx(s),gy=dFdy(s);
vec4 c=slide(s,gx,gy);
if(uSplit>0.){
// (Each colour from its own place: red pushed further, blue less. Only where there is a slide
// at the point itself, and as solid as it is there: a colour that finds no slide at its own
// place keeps the point's, so no patch of one colour lies on the page beside a slide.)
vec2 far=turn(vec2(push*uSplit,0.));
vec4 r=slide(s+far,gx,gy),b=slide(s-far,gx,gy);
if(c.a>0.)c=vec4(r.a>0.?r.r/r.a*c.a:c.r,c.g,b.a>0.?b.b/b.a*c.a:c.b,c.a);}
// Past where the bend ends the glass hands over to the page: the slides come in under it (a mask,
// m) and the glass goes out by as much as keeps the two together exactly as solid as a slide is.
float m=clamp((min(left,right)-uDepth)/max(uMeet-uDepth,1.),0.,1.);
c*=(1.-m)/max(1.-c.a*m,1e-4);
o=c;}`;
// The same glass where it also blurs (a phone: see SOFT). A program of its own, so that the one
// above stays as it is to the letter, and draws from `sm` up exactly what it drew: the same sums
// written in another order round a pixel here and there to the level beside it.
const SOFT_FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uOrigin,uWindow,uAtlas,uCell;
uniform float uRatio,uCanvas,uDepth,uHand,uMeet,uPush,uReach,uSwell,uSwellReach,uBow,uCols,uSplit,uTurn,uGutter,uSpread,uBlur,uEdge;
uniform int uCount;
uniform vec4 uBox[${BENT}];
uniform vec2 uLook[${BENT}];
uniform sampler2D uPictures;
out vec4 o;
float fall(float d,float l){float e=exp(-uDepth/l);return max(0.,(exp(-d/l)-e)/(1.-e));}
const vec3 TAPS[${SOFT.taps}]=vec3[](${SOFT_TAPS});
// (Under a blur a slide is read a little past its own edge too, into the clear room around its
// picture (uSpread), where a coarse mip of it goes softly to nothing: two slides may then be at
// one point, and both count. With no blur the first slide found is the only one.)
vec4 slide(vec2 s,vec2 gx,vec2 gy){
vec4 c=vec4(0.);
vec2 e=1.+uSpread*2./uCell;
for(int i=0;i<${BENT};i++){
if(i>=uCount)break;
vec4 b=uBox[i];
vec2 l=(s-b.xy)/b.zw;
if(abs(l.x)<e.x&&abs(l.y)<e.y){
float n=uLook[i].y;
vec2 cell=vec2(mod(n,uCols),floor(n/uCols))*(uCell+uGutter*2.)+uGutter;
vec2 k=uCell/(2.*b.zw)/uAtlas;
c+=textureGrad(uPictures,(cell+(l*.5+.5)*uCell)/uAtlas,gx*k,gy*k)*uLook[i].x;
if(uSpread==0.)break;}}
return c;}
// The slides at a point, out of focus by a radius of g (px; under a quarter of a device pixel: as they are).
vec4 look(vec2 s,vec2 gx,vec2 gy,float g){
if(g*uRatio<=.25)return slide(s,gx,gy);
float far=max(1.,${SOFT_SPREAD.toFixed(4)}*g*uRatio);
vec4 c=vec4(0.);
for(int k=0;k<${SOFT.taps};k++)c+=TAPS[k].z*slide(s+g*TAPS[k].xy,gx*far,gy*far);
return c;}
vec2 turn(vec2 a){return uTurn>.5?a.yx:a;}
void main(){
vec2 at=turn(uOrigin+vec2(gl_FragCoord.x,uCanvas-gl_FragCoord.y)/uRatio);
float left=at.x,right=uWindow.x-at.x,mid=uWindow.y*.5;
float yn=clamp((at.y-mid)/(mid*1.3),-1.,1.);
float push=uPush*(1.+uBow*(1.-yn*yn))*(fall(left,uReach)-fall(right,uReach));
float swell=1.+uSwell*(fall(left,uSwellReach)+fall(right,uSwellReach));
vec2 s=turn(vec2(at.x+push,mid+(at.y-mid)/swell));
vec2 gx=dFdx(s),gy=dFdy(s);
// The blur at this point: that of the layers of backdrop-filter that would lie over it, each
// twice the one inside it and coming in over its own band of the end (uEdge), as one radius.
float g=0.;
if(uBlur>0.){
float t=clamp(1.-min(left,right)/uEdge,0.,1.),v=0.;
for(int i=0;i<${exports.CAROUSEL.layers};i++){float r=uBlur/exp2(float(${exports.CAROUSEL.layers - 1}-i));v+=r*r*clamp(t*${exports.CAROUSEL.layers}.-float(i),0.,1.);}
g=sqrt(v)*${SOFT.strength.toFixed(3)};}
vec4 c=look(s,gx,gy,g);
if(uSplit>0.){
// (Each colour from its own place: red pushed further, blue less. Only where there is a slide
// at the point itself, and as solid as it is there: a colour that finds no slide at its own
// place keeps the point's, so no patch of one colour lies on the page beside a slide.)
vec2 far=turn(vec2(push*uSplit,0.));
vec4 r=look(s+far,gx,gy,g),b=look(s-far,gx,gy,g);
if(c.a>0.)c=vec4(r.a>0.?r.r/r.a*c.a:c.r,c.g,b.a>0.?b.b/b.a*c.a:c.b,c.a);}
// Past where the bend ends the glass hands over to the page: the slides come in under it (a mask,
// m) and the glass goes out by as much as keeps the two together exactly as solid as a slide is.
float m=clamp((min(left,right)-uHand)/max(uMeet-uHand,1.),0.,1.);
c*=(1.-m)/max(1.-c.a*m,1e-4);
o=c;}`;
/** What the shader is handed at every draw, by name: each one's place in the program is looked up once. */
const BEND_UNIFORMS = ['uOrigin', 'uWindow', 'uAtlas', 'uCell', 'uRatio', 'uCanvas', 'uDepth', 'uHand', 'uMeet', 'uGutter', 'uSpread', 'uBlur', 'uEdge', 'uPush', 'uReach', 'uSwell', 'uSwellReach', 'uBow', 'uSplit', 'uTurn', 'uCols', 'uCount', 'uBox', 'uLook'];
/** One end's program (the one that also blurs, with `soft`), and the texture the slides' pictures go to, on that end's context. */
function buildBend(gl, soft = false) {
    const program = gl.createProgram();
    for (const [type, source] of [
        [gl.VERTEX_SHADER, BEND_VERTEX],
        [gl.FRAGMENT_SHADER, soft ? SOFT_FRAGMENT : BEND_FRAGMENT],
    ]) {
        const shader = gl.createShader(type);
        if (!shader)
            return null;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
        // (It goes with the program.)
        gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl.deleteProgram(program);
        return null;
    }
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(program, 0, 'p');
    gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const at = {};
    for (const name of BEND_UNIFORMS)
        at[name] = gl.getUniformLocation(program, name);
    return { program, buffer, texture, at, soft };
}
/** Lets the browser hand back a context it took. (One function: adding it to a canvas again adds nothing.) */
const handBack = (e) => e.preventDefault();
/**
 * The glass on the window's two ends: the slides' pictures, and a canvas over each end that
 * draws them bent. `draw` is called with where the slides are, in the frame they are written.
 * `again` asks for a draw when nothing has moved: a picture inside a slide has arrived, or the
 * browser has handed back a context it took. In a `vertical` carousel the two ends are the top
 * and the bottom, and what is said of a slide's width below is said of its height.
 * `tuned` says what the glass does now: bend (its numbers, or null) and blur (`soft`: the blur at
 * the very edge and how wide an end is, in px, or null where the page blurs the ends itself).
 */
function createBend(frame, viewport, canvases, tuned, again, vertical) {
    const sheet = document.createElement('canvas');
    const pen = sheet.getContext('2d');
    if (!pen)
        return null;
    const sides = [];
    /** Gives back what an end holds. The canvases are React's: one that has left the page gives its context back too, since a page may only hold so many. One that stays (this effect only runs again: React's StrictMode, a hot update) keeps it, because a canvas whose context was given back never gets another, and the glass would be gone until the page is loaded again. */
    const free = () => {
        for (const { canvas, gl, made } of sides) {
            if (made) {
                gl.deleteProgram(made.program);
                gl.deleteBuffer(made.buffer);
                gl.deleteTexture(made.texture);
            }
            if (!canvas.isConnected)
                gl.getExtension('WEBGL_lose_context')?.loseContext();
        }
    };
    for (const canvas of canvases) {
        const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
        if (!gl) {
            free();
            return null;
        }
        canvas.addEventListener('webglcontextlost', handBack);
        // (A context the browser has taken is waited for; a shader that does not build is no glass.)
        const made = gl.isContextLost() ? null : buildBend(gl);
        sides.push({ canvas, gl, made, version: -1 });
        if (!made && !gl.isContextLost()) {
            free();
            return null;
        }
    }
    let ratio = 1;
    let cell = { w: 0, h: 0 };
    let cols = 1;
    let gutter = GUTTER;
    let version = 0;
    let stale = true;
    let cut = '';
    let ready = false;
    let dead = false;
    const late = () => {
        if (dead)
            return;
        stale = true;
        again();
    };
    /** Every slide's picture, side by side on one sheet, each at the size it has in the middle. */
    const picture = (items, room) => {
        const first = items[0].getBoundingClientRect();
        ratio = Math.min(2, window.devicePixelRatio || 1);
        gutter = room;
        cell = { w: Math.ceil(first.width * ratio), h: Math.ceil(first.height * ratio) };
        if (!cell.w || !cell.h)
            return false;
        cols = Math.max(1, Math.min(items.length, Math.floor(4096 / (cell.w + gutter * 2))));
        sheet.width = cols * (cell.w + gutter * 2);
        sheet.height = Math.ceil(items.length / cols) * (cell.h + gutter * 2);
        items.forEach((item, i) => {
            const face = item.firstElementChild;
            // (As it is in the middle: whole, at full strength, and where its slide is: a face that is
            // on its way there (the glide) would be pictured beside its place, and cut off by it.
            // Put back before anything is painted.)
            const was = face ? [face.style.scale, face.style.opacity, face.style.translate] : null;
            if (face)
                [face.style.scale, face.style.opacity, face.style.translate] = ['1', '1', 'none'];
            const x = (i % cols) * (cell.w + gutter * 2) + gutter;
            const y = Math.floor(i / cols) * (cell.h + gutter * 2) + gutter;
            pen.save();
            pen.setTransform(1, 0, 0, 1, 0, 0);
            pen.beginPath();
            pen.rect(x, y, cell.w, cell.h);
            pen.clip();
            pen.setTransform(ratio, 0, 0, ratio, x, y);
            // (A picture inside a slide that has not arrived yet is left out, and the slides are
            // pictured and drawn again when it has: not only at the row's next move.)
            (0, dom_snapshot_1.drawDom)(pen, item, { origin: item.getBoundingClientRect(), onStale: late });
            pen.restore();
            if (face && was)
                [face.style.scale, face.style.opacity, face.style.translate] = was;
        });
        version++;
        stale = false;
        return true;
    };
    /** The window is cut for the glass, and the glass shown, only while the glass has drawn what is there now. */
    const show = (on) => {
        if (on === ready)
            return;
        ready = on;
        frame.toggleAttribute('data-glass-carousel-bent', on);
    };
    // A context the browser takes (a page may only hold so many, and a GPU can restart) takes the
    // program and the pictures with it: the ends show the slides themselves until it is handed
    // back, then everything is made and drawn again.
    const gone = () => {
        for (const side of sides)
            if (side.gl.isContextLost())
                side.made = null;
        show(false);
    };
    const back = () => {
        for (const side of sides) {
            if (side.made || side.gl.isContextLost())
                continue;
            side.made = buildBend(side.gl);
            side.version = -1;
        }
        // (The sheet of pictures may have gone with it.)
        stale = true;
        again();
    };
    for (const { canvas } of sides) {
        canvas.addEventListener('webglcontextlost', gone);
        canvas.addEventListener('webglcontextrestored', back);
    }
    const paint = (items, slides) => {
        if (dead || sides.some((side) => !side.made))
            return false;
        if (!items.length || items.length > BENT)
            return false;
        const box = viewport.getBoundingClientRect();
        const outer = frame.getBoundingClientRect();
        const slide = slides[0];
        // The window along the way the slides go and across it, and a slide's length along that way.
        const [along, across, length] = vertical ? [box.height, box.width, slide?.h] : [box.width, box.height, slide?.w];
        if (!along || !length)
            return false;
        const { bend, soft } = tuned();
        // Under a blur the clear room around a slide's picture is as wide as the coarsest mip the
        // blur reads is: a slide's own picture goes softly to nothing in it, and no neighbour is in it.
        const far = soft ? soft.blur * Math.sqrt((1 - 0.25 ** exports.CAROUSEL.layers) / 0.75) * SOFT.strength : 0;
        const clear = soft ? Math.min(64, Math.max(GUTTER, Math.ceil(SOFT_SPREAD * far * Math.min(2, window.devicePixelRatio || 1)))) : GUTTER;
        if (clear !== gutter)
            stale = true;
        if (stale && !picture(items, clear))
            return false;
        // How deep the glass is: as deep as the bend asks, but never over the slide in the middle.
        const { push, reach, swell, swellReach, bow, depth: reaches, split } = bend ?? exports.CAROUSEL.bend;
        const full = Math.max(1, reach * reaches * length);
        const room = Math.max(0, Math.floor((along - length) / 2));
        const thick = bend ? Math.min(Math.round(full), room) : 0;
        // (No room for the glass: the ends are not bent, and blurred where that is the glass's to do.)
        const glass = thick >= 8 ? thick : 0;
        // The blur's end, where it is the glass's to draw: as wide as the page's own would be, but
        // never over the slide in the middle either (a narrow carousel has less room beside it than an end is wide).
        const end = soft ? Math.min(Math.round(soft.edge), room) : 0;
        const now = Math.max(glass, end);
        if (now < 8)
            return false;
        // The bend ends before the glass does: over the rest (MEET) the glass fades into the slides
        // themselves, which are the same picture there, so no line shows where one takes over.
        const bent = Math.round(glass * (1 - MEET));
        const by = bent / full;
        // (A blur alone hands over to the slides over the inner quarter of its end, the band of its
        // faintest layer; with the glass, wherever the bend has ended and the blur is that faint.)
        const hand = soft ? Math.max(bent, now - Math.max(glass - bent, Math.round(end / exports.CAROUSEL.layers))) : bent;
        // A slide is at most `swell` taller at the edge: that much room above and below the window.
        // (And never less than a blur over the glass spreads.)
        const tall = Math.max(16, Math.ceil((across * swell) / 2) + 2);
        const pad = soft ? Math.max(glass ? tall : 0, Math.ceil(soft.blur * 2.5)) : tall;
        const key = `${hand} ${now} ${tall}`;
        if (key !== cut || !ready) {
            cut = key;
            frame.style.setProperty('--glass-carousel-bend', `${hand}px`);
            frame.style.setProperty('--glass-carousel-meet', `${now}px`);
            frame.style.setProperty('--glass-carousel-pad', `${tall}px`);
        }
        sides.forEach((side, n) => {
            const { canvas, gl } = side;
            // (The blur has come or gone, a window made narrower or wider: the end's other program.)
            if (side.made && side.made.soft !== !!soft) {
                gl.deleteProgram(side.made.program);
                gl.deleteBuffer(side.made.buffer);
                gl.deleteTexture(side.made.texture);
                side.made = buildBend(gl, !!soft);
                side.version = -1;
            }
            const { made } = side;
            if (!made)
                return;
            const { at } = made;
            const deep = Math.round(now * ratio);
            const wide = Math.round((across + pad * 2) * ratio);
            const [w, h] = vertical ? [wide, deep] : [deep, wide];
            if (canvas.width !== w || canvas.height !== h) {
                canvas.width = w;
                canvas.height = h;
                canvas.style.width = `${w / ratio}px`;
                canvas.style.height = `${h / ratio}px`;
            }
            gl.viewport(0, 0, w, h);
            const x = n === 0 ? 0 : along - now;
            const [left, top] = vertical ? [-pad, x] : [x, -pad];
            canvas.style.left = `${box.left - outer.left + left}px`;
            canvas.style.top = `${box.top - outer.top + top}px`;
            if (side.version !== version) {
                side.version = version;
                gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
                gl.generateMipmap(gl.TEXTURE_2D);
            }
            gl.uniform2f(at.uOrigin, left, top);
            gl.uniform2f(at.uWindow, along, across);
            gl.uniform1f(at.uTurn, vertical ? 1 : 0);
            gl.uniform2f(at.uAtlas, sheet.width, sheet.height);
            gl.uniform2f(at.uCell, cell.w, cell.h);
            gl.uniform1f(at.uRatio, ratio);
            gl.uniform1f(at.uCanvas, h);
            // (With no glass nothing is pushed, over a depth that is only there to divide by.)
            gl.uniform1f(at.uDepth, glass ? bent : 1);
            gl.uniform1f(at.uHand, hand);
            gl.uniform1f(at.uMeet, now);
            gl.uniform1f(at.uPush, glass ? push * length * by : 0);
            gl.uniform1f(at.uReach, glass ? reach * length * by : 1);
            gl.uniform1f(at.uSwell, glass ? swell : 0);
            gl.uniform1f(at.uSwellReach, glass ? swellReach * length * by : 1);
            gl.uniform1f(at.uBow, bow);
            gl.uniform1f(at.uSplit, glass ? split : 0);
            gl.uniform1f(at.uGutter, gutter);
            gl.uniform1f(at.uSpread, soft ? gutter : 0);
            gl.uniform1f(at.uBlur, soft ? soft.blur : 0);
            gl.uniform1f(at.uEdge, Math.max(1, end));
            gl.uniform1f(at.uCols, cols);
            gl.uniform1i(at.uCount, slides.length);
            gl.uniform4fv(at.uBox, slides.flatMap((b) => [b.x + b.w / 2 - box.left, b.y + b.h / 2 - box.top, (b.w * b.scale) / 2, (b.h * b.scale) / 2]));
            gl.uniform2fv(at.uLook, slides.flatMap((b, i) => [b.opacity, i]));
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        });
        return true;
    };
    return {
        /** What the slides show may have changed: picture them again at the next draw. */
        retake: () => (stale = true),
        /** Draws the ends, or shows the slides themselves there when it cannot (no room for the glass, more slides than it draws, a context the browser took). */
        draw(items, slides) {
            const drawn = paint(items, slides);
            show(drawn);
            return drawn;
        },
        remove() {
            show(false);
            // (What may still call after this, a promise or a frame, finds nothing to draw with.)
            dead = true;
            for (const { canvas } of sides) {
                canvas.removeEventListener('webglcontextlost', gone);
                canvas.removeEventListener('webglcontextrestored', back);
            }
            free();
        },
    };
}
function GlassCarouselSlides({ children, className = '', contentClassName = '', fade: ownFade, bend: ownBend, ...rest }) {
    const tokens = (0, context_1.useGlassTokens)('GlassCarousel', 'GlassCarouselSlides');
    const [slideCount, setSlideCount] = (0, react_2.useState)(0);
    const fade = ownFade ?? (tokens.edgeBlur !== undefined);
    const bend = ownBend ?? tokens.bend ?? false;
    const glideSpeed = (0, engine_1.finite)(tokens.glide, exports.CAROUSEL.glide, 0.1, 200);
    const viewportRef = (0, react_2.useRef)(null);
    const { dir, direction } = (0, direction_1.useDirection)(rest.dir, viewportRef);
    const contentRef = (0, react_2.useRef)(null);
    const frameRef = (0, react_2.useRef)(null);
    const startRef = (0, react_2.useRef)(null);
    const endRef = (0, react_2.useRef)(null);
    // The glass's numbers as they are now, read at every draw; a change of them draws again.
    const tuned = (0, react_2.useRef)(exports.CAROUSEL.bend);
    const baseBend = typeof tokens.bend === 'object' ? tokens.bend : undefined;
    tuned.current = (0, engine_1.tune)(exports.CAROUSEL.bend, { ...baseBend, ...(typeof ownBend === 'object' ? ownBend : {}) }, {
        push: [0, 10], reach: [0.01, 10], swell: [0, 3], swellReach: [0.01, 10], bow: [0, 2], depth: [0.01, 10], split: [0, 5],
    });
    const redraw = (0, react_2.useRef)(null);
    const bent = !!bend;
    const blurRef = (0, react_2.useRef)(null);
    // Whether the page blurs the ends itself (the layers of backdrop-filter, there from `sm` up).
    // Where it does not, the blur is the glass's to draw, from the pictures of the slides.
    const [bare, setBare] = (0, react_2.useState)(false);
    // How wide an end is and how blurred at its very edge: the kit's, or what `fade` says in their place.
    const ends = fade && typeof fade === 'object' ? fade : null;
    const { controller, vertical } = (0, react_2.useContext)(Shared);
    // UI SDK checks the inline axis before comparing pages. Re-selecting the same page
    // remeasures the track on a direction change, even when its size stays the same.
    const previousDirection = (0, react_2.useRef)(direction);
    (0, react_2.useLayoutEffect)(() => {
        const changed = previousDirection.current !== direction;
        previousDirection.current = direction;
        if (changed && !vertical)
            controller.setPage(controller.getPage());
    }, [controller, direction, vertical]);
    // (A vertical carousel's ends are a share of its height.)
    const edge = ends?.edge ? tokens.cssLength(ends.edge) : `min(${vertical ? '20cqh' : '20cqw'}, ${tokens.cssLength(`${tokens.dimensions.edgeMaxSize}px`)})`;
    const blur = tokens.pixels(typeof ends?.blur === 'number' ? Math.max(0, ends.blur) : tokens.edgeBlur ?? exports.CAROUSEL.blur);
    const soft = !!fade && blur > 0;
    (0, react_2.useLayoutEffect)(() => {
        if (!soft)
            return;
        const read = () => {
            const layer = blurRef.current?.firstElementChild;
            setBare(!!layer && getComputedStyle(layer).display === 'none');
        };
        read();
        window.addEventListener('resize', read);
        return () => window.removeEventListener('resize', read);
    }, [soft]);
    // (What the glass draws: bent ends, blurred ends, or both in one.)
    const drawn = bent || (SOFT.on && soft && bare);
    const softRef = (0, react_2.useRef)(0);
    softRef.current = SOFT.on && soft && bare ? blur : 0;
    const numbers = JSON.stringify([tuned.current, softRef.current, edge]);
    (0, react_2.useEffect)(() => redraw.current?.(), [numbers]);
    (0, react_2.useEffect)(() => {
        const viewport = viewportRef.current;
        const content = contentRef.current;
        const root = viewport?.closest('[data-glass-carousel]');
        if (!viewport || !content || !root)
            return;
        let frame = 0;
        let until = 0;
        let live = true;
        let down = null;
        /** The glass's bend and blur as they are now; an end is as wide as the page's own blur would be (read from where that stands). */
        const look = () => {
            const end = softRef.current ? blurRef.current?.getBoundingClientRect() : null;
            return { bend: bent ? tuned.current : null, soft: end ? { blur: softRef.current, edge: vertical ? end.height : end.width } : null };
        };
        const glass = drawn && frameRef.current && startRef.current && endRef.current ? createBend(frameRef.current, viewport, [startRef.current, endRef.current], look, () => touch(), vertical) : null;
        const slides = () => Array.from(content.querySelectorAll(':scope > [data-glass-carousel-item]'));
        // The glide. UI SDK springs the row to a slide in a third of a second; a slide the row is
        // sent to is shown arriving on a softer spring (CAROUSEL.glide) instead. The row itself is
        // left to UI SDK: every face is shown `shift` px from where its slide is, and that is what
        // the sizes, the dimness and the glass on the ends are read from. While UI SDK's spring to a
        // slide runs (it turns snapping off for it), how far that slide is shown from the middle
        // (`gap`) goes to nothing on our spring and the shift is what is left between that and where
        // the slide really is; at every other time the shift itself goes to nothing on the same
        // spring. A row that is held keeps its shift, so it never jumps under the finger, and a drag
        // let go keeps UI SDK's own spring. With reduced motion UI SDK does not spring, and nothing glides.
        // (All of it along the way the slides go: across the page, or down it in a vertical carousel.)
        let shift = 0;
        let shiftSpeed = 0;
        let gap = 0;
        let gapSpeed = 0;
        let gliding = false;
        let aim = -1;
        let before = [];
        let wasMode = 'rest';
        let pressed = false;
        let dragged = false;
        let last = 0;
        // (Snapping that is off while nothing moves is a carousel that never snaps, `dragFree`: nothing is sent to a slide there.)
        const free = viewport.style.scrollSnapType === 'none';
        /** A critically damped spring to nothing, `dt` seconds on. */
        const ease = (x, v, dt) => {
            const w = glideSpeed;
            const c = v + w * x;
            const fall = Math.exp(-w * dt);
            return [(x + c * dt) * fall, (v - w * c * dt) * fall];
        };
        /** Works out this frame's shift from where the slides are (`boxes`, as the page has them). */
        const glide = (boxes, middle) => {
            if (tokens.motion === false)
                return 0;
            const now = performance.now();
            const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
            last = now;
            const holding = pressed || viewport.hasAttribute('data-dragging');
            if (viewport.hasAttribute('data-dragging'))
                dragged = true;
            const mode = holding ? 'held' : !free && viewport.style.scrollSnapType === 'none' ? 'spring' : 'rest';
            const offs = boxes.map((r) => (vertical ? r.top + r.height / 2 : r.left + r.width / 2) - middle);
            const page = controller.getPage() - 1;
            const off = offs[page] ?? 0;
            if (mode === 'spring' && (wasMode !== 'spring' || page !== aim)) {
                // Sent to a slide from rest, or tapped: glide. Let go of after a drag: UI SDK's spring.
                if (wasMode !== 'spring')
                    gliding = wasMode === 'rest' || !dragged;
                // The gap to the slide it is sent to, as it was shown in the frame before, at the speed it had.
                // (Another slide chosen on the way: the gap is to that one from here on.)
                gap = (before[page] ?? off) + shift;
                gapSpeed = shiftSpeed;
                aim = page;
            }
            before = offs;
            if (mode === 'held' && wasMode !== 'held')
                dragged = false;
            if (mode === 'held') {
                shiftSpeed = 0;
            }
            else if (mode === 'spring' && gliding) {
                ;
                [gap, gapSpeed] = ease(gap, gapSpeed, dt);
                shift = gap - off;
                shiftSpeed = gapSpeed;
            }
            else {
                ;
                [shift, shiftSpeed] = ease(shift, shiftSpeed, dt);
                if (Math.abs(shift) < 0.05 && Math.abs(shiftSpeed) < 1)
                    shift = shiftSpeed = 0;
            }
            // (Nothing to move: the clock stops, so the first frame of the next move is not a long one.)
            if (mode === 'rest' && shift === 0)
                last = 0;
            wasMode = mode;
            return shift;
        };
        // (A finger's scroll: whether one began this move, where the row was last read and when.)
        let fingered = false;
        let was = 0;
        let seen = 0;
        /** Whether the glide still has somewhere to go, so the slides are read on. */
        const glides = () => shift !== 0 || shiftSpeed !== 0;
        // Where every slide is, in steps from the middle of the window (0: in the middle, 1: one
        // slide on), read from the screen: a scroll, a spring, a drag past the end and a loop's
        // slides taking turns all show there. Everything is read first, then written.
        const place = () => {
            const items = slides();
            if (!items.length)
                return;
            const box = viewport.getBoundingClientRect();
            if (!(vertical ? box.height : box.width))
                return;
            const middle = vertical ? box.top + box.height / 2 : box.left + box.width / 2;
            const gaps = getComputedStyle(content);
            const between = parseFloat(vertical ? gaps.rowGap : gaps.columnGap) || 0;
            const boxes = items.map((item) => item.getBoundingClientRect());
            const by = glide(boxes, middle);
            const bent = boxes.map((r) => {
                const [from, size] = vertical ? [r.top, r.height] : [r.left, r.width];
                const far = Math.min(1, Math.abs((from + by + size / 2 - middle) / (size + between || 1)));
                return { x: vertical ? r.left : r.left + by, y: vertical ? r.top + by : r.top, w: r.width, h: r.height, scale: 1 - (1 - exports.CAROUSEL.scale) * far, opacity: 1 - (1 - exports.CAROUSEL.dim) * far };
            });
            const slid = by ? (vertical ? `0 ${by.toFixed(2)}px` : `${by.toFixed(2)}px 0`) : '';
            items.forEach((item, i) => {
                const face = item.firstElementChild;
                if (!face)
                    return;
                face.style.scale = bent[i].scale.toFixed(4);
                face.style.opacity = bent[i].opacity.toFixed(4);
                if (face.style.translate !== slid)
                    face.style.translate = slid;
            });
            // The glass on the ends draws the same slides, at the same places, in this same frame.
            // Under a finger the browser scrolls the row off the main thread, and what is read here is
            // already a frame old when the glass shows it: the glass draws the slides where they will
            // be by then, a frame further the way they are going. (Not a jump: a loop's slides taking turns.)
            const at = vertical ? viewport.scrollTop : viewport.scrollLeft;
            const now = performance.now();
            const went = fingered && seen ? at - was : 0;
            const span = now - seen;
            const lead = went && span > 0 && span < 100 && Math.abs(went) < 160 ? -(went / span) * Math.min(span, 1000 / 60) * exports.CAROUSEL.lead : 0;
            was = at;
            seen = now;
            glass?.draw(items, lead ? bent.map((b) => (vertical ? { ...b, y: b.y + lead } : { ...b, x: b.x + lead })) : bent);
        };
        const step = () => {
            place();
            frame = performance.now() < until || glides() ? requestAnimationFrame(step) : 0;
            if (!frame)
                fingered = false;
        };
        /** The slides moved, or may be about to: read them for a while. */
        const touch = () => {
            if (!live)
                return;
            until = performance.now() + exports.CAROUSEL.watch;
            if (!frame)
                frame = requestAnimationFrame(step);
        };
        // A tap on a neighbour brings it to the middle. (It is inert there, so the tap lands on the row.)
        const onDown = (e) => {
            down = { x: e.clientX, y: e.clientY };
            pressed = true;
            touch();
        };
        const onUp = () => {
            pressed = false;
            touch();
        };
        const onMove = (e) => {
            if (e.buttons)
                touch();
        };
        const onClick = (e) => {
            const from = down;
            down = null;
            if (!from || Math.hypot(e.clientX - from.x, e.clientY - from.y) > exports.CAROUSEL.slop)
                return;
            const hit = slides().findIndex((item) => {
                const r = item.getBoundingClientRect();
                return vertical ? e.clientY >= r.top + shift && e.clientY <= r.bottom + shift : e.clientX >= r.left + shift && e.clientX <= r.right + shift;
            });
            if (hit >= 0 && hit + 1 !== controller.getPage())
                controller.setPage(hit + 1);
        };
        const onFinger = () => {
            fingered = true;
            seen = 0;
        };
        viewport.addEventListener('touchstart', onFinger, { passive: true });
        viewport.addEventListener('scroll', touch, { passive: true });
        viewport.addEventListener('pointerdown', onDown, { passive: true });
        viewport.addEventListener('pointermove', onMove, { passive: true });
        viewport.addEventListener('click', onClick);
        window.addEventListener('pointerup', onUp, { passive: true });
        window.addEventListener('pointercancel', onUp, { passive: true });
        // What UI SDK moves by itself (a spring to a slide, a mouse drag, the row pulled past an end,
        // with no scroll) is read at once, in the frame it is written: a frame of our own may run
        // before its, and the slides would be a frame behind the row. It notes every move on the
        // carousel (--carousel-progress) and a pull on the row (translate).
        const moved = new MutationObserver(() => {
            place();
            touch();
        });
        moved.observe(root, { attributes: true, attributeFilter: ['style'] });
        moved.observe(content, { attributes: true, attributeFilter: ['style'] });
        // Slides that come and go, and what changes inside one. (The row, not the whole carousel:
        // a dot or the play button changing is nothing a slide shows, and picturing the slides again
        // for it is the most a frame here can cost.)
        setSlideCount(slides().length);
        const grown = new MutationObserver((records) => {
            if (records.some((record) => record.target === content))
                setSlideCount(slides().length);
            glass?.retake();
            touch();
        });
        grown.observe(content, { childList: true, subtree: true });
        // (An observer is told once as it starts to watch, of the size the slides are first pictured at: that one is nothing new.)
        const sizeOf = () => {
            const r = viewport.getBoundingClientRect();
            return `${r.width} ${r.height}`;
        };
        let size = sizeOf();
        const sized = new ResizeObserver(() => {
            const next = sizeOf();
            if (next === size)
                return;
            size = next;
            glass?.retake();
            touch();
        });
        sized.observe(viewport);
        // What a slide shows is pictured for the glass: again when its text changes, when the theme
        // does (a class on the page) and once the fonts are in, if they were not when it was first pictured.
        const written = new MutationObserver(() => {
            glass?.retake();
            touch();
        });
        if (glass) {
            written.observe(content, { characterData: true, subtree: true });
            written.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] });
            if (document.fonts && document.fonts.status !== 'loaded')
                document.fonts.ready.then(() => {
                    glass.retake();
                    touch();
                });
        }
        place();
        touch();
        redraw.current = () => {
            place();
            touch();
        };
        return () => {
            live = false;
            redraw.current = null;
            cancelAnimationFrame(frame);
            viewport.removeEventListener('touchstart', onFinger);
            viewport.removeEventListener('scroll', touch);
            viewport.removeEventListener('pointerdown', onDown);
            viewport.removeEventListener('pointermove', onMove);
            viewport.removeEventListener('click', onClick);
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('pointercancel', onUp);
            moved.disconnect();
            grown.disconnect();
            sized.disconnect();
            written.disconnect();
            glass?.remove();
        };
    }, [controller, bent, drawn, vertical, glideSpeed, tokens.motion, direction]);
    // (The blur is inside what the mask fades: the blurred picture fades with the slides, and no edge of it shows.
    // A blur spreads what it blurs: the frame is taller than the window, above and below, by the
    // room written under here, so the spread is not cut off along the slides' top and bottom. That room takes no pointer.)
    // With `bend` the window is cut where the glass begins once the glass has drawn, and the
    // glass's canvases lie over the ends, under the blur: the bent slides go out of focus and fade
    // as the plain ones do. A slide is taller under the glass, so the room above and below is as
    // much as the glass asks (--glass-carousel-pad, written with the glass). With the glass the
    // frame keeps that room whether the ends fade or not: the window then stands in the same place
    // in its frame, and the glass, which is placed against the frame, is where it belongs the
    // moment `fade` goes on or off. (In a vertical carousel that room is at the window's two sides.)
    const restingPad = tokens.cssLength(`${tokens.dimensions.slidePadding}px`);
    const pad = bent ? `var(--glass-carousel-pad, ${restingPad})` : restingPad;
    // Under a blur the room is also as much as the blur at the very edge spreads, two and a half
    // times its radius: with less, the blurred slide ends in a line where the frame does (on the
    // docs' vertical demo, 3 levels of 255 with 16 px of room, 1 with 24 and none with 40). The
    // room is taken out of the frame's margin, so it moves nothing, and the controls lie over it.
    const room = fade && blur > 0 ? `max(${pad}, ${Math.ceil(blur * 2.5)}px)` : pad;
    const roomy = !!fade || bent;
    return ((0, jsx_runtime_1.jsxs)("div", { "data-adhere-liquid-glass": '', ...tokens.attributes, ref: frameRef, dir: dir, "data-glass-carousel-frame": "", className: `relative min-w-0 ${vertical ? 'h-full flex-1' : ''} ${roomy ? 'pointer-events-none' : ''}`, style: roomy
            ? { ...(fade ? { maskImage: fadeOf(edge, vertical), WebkitMaskImage: fadeOf(edge, vertical) } : null), ...(vertical ? { marginInline: `calc(${room} * -1)`, paddingInline: room } : { marginBlock: `calc(${room} * -1)`, paddingBlock: room }) }
            : undefined, children: [(0, jsx_runtime_1.jsx)(carousel_1.CarouselViewport, { "data-adhere-liquid-glass": '', ...tokens.attributes, ref: viewportRef, "data-glass-carousel-window": drawn ? '' : undefined, className: `pointer-events-auto relative min-w-0 cursor-grab rounded-[20px] [scrollbar-width:none] data-dragging:cursor-grabbing [&::-webkit-scrollbar]:hidden ${vertical ? 'h-full' : ''} ${className}`, ...rest, children: (0, jsx_runtime_1.jsx)(carousel_1.CarouselContent, { "data-adhere-liquid-glass": '', ...tokens.attributes, ref: contentRef, className: `flex gap-4 select-none ${vertical ? `w-full flex-col ${ROOM_UPRIGHT}` : `w-max ${ROOM}`} ${contentClassName}`, children: (0, jsx_runtime_1.jsx)(SlideCount.Provider, { value: slideCount, children: (0, jsx_runtime_1.jsx)(direction_1.DirectionScope, { dir: rest.dir, children: children }) }) }) }), drawn && (0, jsx_runtime_1.jsx)("canvas", { "data-adhere-liquid-glass": '', ...tokens.attributes, ref: startRef, "aria-hidden": true, "data-glass-carousel-glass": "", className: "pointer-events-none absolute" }), drawn && (0, jsx_runtime_1.jsx)("canvas", { "data-adhere-liquid-glass": '', ...tokens.attributes, ref: endRef, "aria-hidden": true, "data-glass-carousel-glass": "", className: "pointer-events-none absolute" }), soft && (0, jsx_runtime_1.jsx)(Blur, { ref: blurRef, side: vertical ? 'top' : 'left', edge: edge, blur: blur }), soft && (0, jsx_runtime_1.jsx)(Blur, { side: vertical ? 'bottom' : 'right', edge: edge, blur: blur })] }));
}
/** One slide. What it shows is its children, held in the one face that shrinks and dims. */
function GlassCarouselItem({ children, className = '', ...rest }) {
    const Intl = (0, intl_1.useIntl)();
    const total = (0, react_2.useContext)(SlideCount);
    const _tokens = (0, context_1.useGlassTokens)('GlassCarousel', 'GlassCarouselItem');
    const { vertical } = (0, react_2.useContext)(Shared);
    // WebKit measures the row by slide widths, so match the width to the flex basis.
    return ((0, jsx_runtime_1.jsx)(carousel_1.CarouselItem, { "data-adhere-liquid-glass": '', ..._tokens.attributes, "data-glass-carousel-item": "", render: (props, { index }) => {
            // Reserve the label before measurement so the SDK never supplies an English position.
            const label = props['aria-label'] ?? (props['aria-labelledby'] ? undefined :
                index < 0 || !total ? '' : Intl.get('slide_position', { index: index + 1, total }));
            return ((0, jsx_runtime_1.jsx)("div", { ...props, "aria-roledescription": rest['aria-roledescription'] ?? Intl.get('carousel_slide'), "aria-label": label }));
        }, className: `${vertical ? 'h-(--glass-carousel-slide) min-h-0' : 'w-(--glass-carousel-slide) min-w-0'} shrink-0 grow-0 basis-(--glass-carousel-slide) ${className}`, ...rest, children: (state) => ((0, jsx_runtime_1.jsx)("div", { "data-adhere-liquid-glass": '', ..._tokens.attributes, "data-glass-carousel-face": "", className: "size-full", children: (0, jsx_runtime_1.jsx)(direction_1.DirectionScope, { dir: rest.dir, children: typeof children === 'function' ? children(state) : children }) })) }));
}
// ── Controls ────────────────────────────────────────────────────────────────
/**
 * The row under the slides, as wide as the slide in the middle: play, the dots, and previous and next
 * at its end. Where the controls need more than the slide's width (many dots under a narrow slide)
 * the row is as wide as they are, as far out on one side of the slide as on the other.
 * Beside a vertical carousel the controls are columns at the middle of its height, what is in
 * one as near the next as in the row: with nothing in it, play over the dots at the slides'
 * start and up over down at their end. With children it is
 * one such column, on the side you write it on: before the slides at their start, after them at
 * their end.
 */
const COLUMN = 'relative z-[1] flex shrink-0 flex-col items-center justify-center gap-2 self-center [@container(max-height:340px)]:gap-1';
/**
 * Whether the row fits. The controls are 48 px wherever the row they make fits in the carousel,
 * a phone's included; where it does not (many dots, and previous and next, under a narrow
 * carousel) the carousel is marked `data-glass-carousel-tight` and they are 32 px. Read as the
 * row is laid out, again when the carousel's width changes or what is in the row does.
 */
function Fit() {
    const ref = (0, react_2.useRef)(null);
    (0, react_2.useLayoutEffect)(() => {
        const row = ref.current?.closest('[data-glass-carousel-controls]');
        const root = row?.closest('[data-glass-carousel]');
        if (!row || !root)
            return;
        let width = -1;
        const fit = () => {
            width = root.clientWidth;
            // (At 48 px, and as wide as what is in it asks: a row that is held to the carousel's width squeezes its dots instead of saying so.)
            root.removeAttribute('data-glass-carousel-tight');
            const [w, m] = [row.style.width, row.style.maxWidth];
            row.style.width = 'max-content';
            row.style.maxWidth = 'none';
            const needs = row.offsetWidth;
            row.style.width = w;
            row.style.maxWidth = m;
            root.toggleAttribute('data-glass-carousel-tight', needs > width + 0.5);
        };
        fit();
        const sized = new ResizeObserver(() => root.clientWidth !== width && fit());
        sized.observe(root);
        const grown = new MutationObserver(fit);
        grown.observe(row, { childList: true, subtree: true });
        return () => {
            sized.disconnect();
            grown.disconnect();
            root.removeAttribute('data-glass-carousel-tight');
        };
    }, []);
    return (0, jsx_runtime_1.jsx)("span", { ref: ref, hidden: true });
}
function GlassCarouselControls(props) {
    return ((0, jsx_runtime_1.jsx)(direction_1.DirectionScope, { dir: props.dir, children: (0, jsx_runtime_1.jsx)(Controls, { ...props }) }));
}
function Controls({ children, className = '', ...rest }) {
    const _tokens = (0, context_1.useGlassTokens)('GlassCarousel', 'GlassCarouselControls');
    const { rotates, vertical } = (0, react_2.useContext)(Shared);
    // (A column lies over the slides' frame, which reaches out to its sides for the blur and the glass.)
    if (vertical && children != null)
        return ((0, jsx_runtime_1.jsx)(Arrives, { "data-adhere-liquid-glass": '', ..._tokens.attributes, vertical: true, "data-glass-carousel-controls": "", className: `${COLUMN} ${className}`, ...rest, children: children }));
    if (vertical)
        return ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsxs)(Arrives, { "data-adhere-liquid-glass": '', ..._tokens.attributes, vertical: true, "data-glass-carousel-controls": "", className: `${COLUMN} -order-1 ${className}`, ...rest, children: [rotates && (0, jsx_runtime_1.jsx)(GlassCarouselPlay, {}), (0, jsx_runtime_1.jsx)(GlassCarouselIndicators, {})] }), (0, jsx_runtime_1.jsxs)(Arrives, { "data-adhere-liquid-glass": '', ..._tokens.attributes, vertical: true, steps: true, "data-glass-carousel-controls": "", className: `${COLUMN} ${className}`, ...rest, children: [(0, jsx_runtime_1.jsx)(GlassCarouselPrevious, {}), (0, jsx_runtime_1.jsx)(GlassCarouselNext, {})] })] }));
    // (The row lies over the slides' frame as well, which reaches down past the space between them for the blur.)
    const row = `relative z-[1] mx-auto flex w-fit max-w-full min-w-[var(--glass-carousel-slide)] items-center gap-2 @max-[340px]:min-w-[min(100cqw,calc(var(--glass-carousel-slide)+16px))] @max-[340px]:gap-1 ${className}`;
    if (children != null)
        return ((0, jsx_runtime_1.jsxs)(Arrives, { "data-adhere-liquid-glass": '', ..._tokens.attributes, "data-glass-carousel-controls": "", className: row, ...rest, children: [children, (0, jsx_runtime_1.jsx)(Fit, {})] }));
    return ((0, jsx_runtime_1.jsxs)("div", { "data-adhere-liquid-glass": '', ..._tokens.attributes, "data-glass-carousel-controls": "", className: row, ...rest, children: [(0, jsx_runtime_1.jsxs)(Arrives, { "data-adhere-liquid-glass": '', ..._tokens.attributes, className: "flex shrink-0 items-center gap-2 @max-[340px]:gap-1", children: [rotates && (0, jsx_runtime_1.jsx)(GlassCarouselPlay, {}), (0, jsx_runtime_1.jsx)(GlassCarouselIndicators, {})] }), (0, jsx_runtime_1.jsxs)(Arrives, { "data-adhere-liquid-glass": '', ..._tokens.attributes, steps: true, className: "relative ms-auto flex shrink-0 gap-2 @max-[340px]:gap-1", children: [(0, jsx_runtime_1.jsx)(GlassCarouselPrevious, {}), (0, jsx_runtime_1.jsx)(GlassCarouselNext, {})] }), (0, jsx_runtime_1.jsx)(Fit, {})] }));
}
/**
 * Controls that arrive: the row under a carousel or the column beside a vertical one when you
 * write what is in it, and in the ones the kit fills, the part that holds play and the dots.
 * They are not there until they are first seen; then they come up from below (CAROUSEL.arrive),
 * written on the engine's frame, so the glass is drawn where its host is. Where a play button
 * stands right before the pill of dots, the two come as one body of glass and the button buds
 * off the pill's end (its top, in a column) as a layer buds off GlassSearch's field. The bud is
 * the pill's own glass: while the two arrive the pill holds a stand-in for the button, which its
 * glass draws as a droplet (GlassCarouselIndicators), and the button waits unseen in its place
 * (GlassCarouselPlay). When the droplet has come to rest the stand-in goes and the button shows,
 * on one frame: its glass is then where the droplet was. With reduced motion, or without
 * WebGL2, the controls only fade in.
 *
 * `steps` is the pair the kit fills in, previous and next: they arrive the same way, as one body
 * that the first of them buds off. Neither is a body that could draw the other, so while they
 * arrive a glass of their own stands over the second (Twin), with a stand-in for the first.
 */
function Arrives({ vertical = false, steps = false, children, ...rest }) {
    const tokens = (0, context_1.useGlassTokens)('GlassCarousel', 'GlassCarouselControls');
    const ref = (0, react_2.useRef)(null);
    const { direction } = (0, direction_1.useDirection)(rest.dir, ref);
    const [stage, setStage] = (0, react_2.useState)('merged');
    // The body whose glass draws the droplet: the pill of dots, or the steps' own (Twin).
    const BODY = steps ? '[data-glass-carousel-twin]' : '[role=tablist][data-glass-host]';
    // Whether a play button stands right before the pill (or the steps are the two they should be): read from the page, whoever wrote them.
    const [buds, setBuds] = (0, react_2.useState)(true);
    const budding = (0, react_2.useRef)(buds);
    (0, react_2.useLayoutEffect)(() => {
        const before = ref.current?.querySelector('[role=tablist][data-glass-host]')?.previousElementSibling;
        budding.current = steps ? ref.current?.querySelectorAll('[data-glass-carousel-step]').length === 2 : !!before?.hasAttribute('data-glass-carousel-play');
        setBuds(budding.current);
    }, [steps, children]);
    // (They arrive once, whatever changes about the carousel afterwards.)
    const over = (0, react_2.useRef)(false);
    (0, react_2.useEffect)(() => {
        const column = ref.current;
        if (!column || over.current)
            return;
        let stop;
        let timer = 0;
        let begun = false;
        const clear = () => {
            column.style.translate = column.style.opacity = column.style.transition = '';
        };
        const done = () => {
            over.current = true;
            clear();
            column.removeAttribute('data-glass-carousel-arriving');
            // The droplet for the button, on this very frame: the stand-in is the glass's droplet no
            // more, the glass is told before it draws, and the button shows. (Left to the commit that
            // follows, the two were drawn over each other for a frame.)
            const pill = column.querySelector(BODY);
            const drop = pill?.querySelector(':scope > [data-glass-drop]');
            // (The steps' glass goes whole: both buttons show in its place.)
            if (steps && pill)
                pill.style.visibility = 'hidden';
            // (Its icon goes with it: the commit that takes the stand-in away comes a frame later, and the button's own icon is there now.)
            if (drop)
                drop.style.visibility = 'hidden';
            drop?.removeAttribute('data-glass-drop');
            column.removeAttribute('data-glass-carousel-buds');
            // (The button's glass too: it last drew as it came up, and shows now.)
            for (const host of column.querySelectorAll('[data-glass-host]'))
                host.dispatchEvent(new Event('glass-measure'));
            setStage('done');
            // Each glass here pictured the page while the other was unseen or on its way. Once they
            // are both at rest, and those pictures are old enough to be taken again, they are told to:
            // twice, as the second picture is the one that no longer changes.
            window.clearTimeout(timer);
            const tell = (more) => {
                for (const host of column.querySelectorAll('[data-glass-host]'))
                    host.dispatchEvent(new Event('glass-measure'));
                if (more > 0)
                    timer = window.setTimeout(tell, 240, more - 1);
            };
            timer = window.setTimeout(tell, 240, 1);
        };
        const begin = () => {
            if (begun)
                return;
            begun = true;
            seen.disconnect();
            const engine = (0, engine_2.getGlassEngine)();
            if (tokens.motion === false || !engine || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                // (Nothing buds: the button is itself from the start, and the controls fade in.)
                setStage('done');
                column.style.transition = tokens.motion === false ? 'none' : 'opacity 300ms ease';
                column.style.opacity = '1';
                timer = window.setTimeout(done, 320);
                return;
            }
            const { rise, part } = exports.CAROUSEL.arrive;
            const spring = (0, engine_1.tune)(exports.CAROUSEL.arrive.spring, tokens.arriveSpring);
            const springs = (0, engine_1.tune)(engine_2.SPRINGS, tokens.glassPhysics?.springs);
            const budWait = tokens.glassPhysics?.bud?.wait ?? engine_2.BUD.wait;
            const bud = budding.current;
            const up = { x: 1, v: 0 };
            // The bud is GlassLayer's. These two only follow it, to know when it has come to rest:
            // the body's end going back, and the droplet coming out a moment after (BUD.wait).
            const body = { x: 0, v: 0 };
            const out = { x: 0, v: 0 };
            let parted = !bud;
            let clock = 0;
            let rested = 0;
            // (On a first load the glass that draws the bud may still wait for its program: the arrival waits for it, a while at most.)
            const glass = column.querySelector(BODY);
            let waited = 0;
            const write = () => {
                column.style.translate = `0 ${(up.x * rise).toFixed(2)}px`;
                column.style.opacity = Math.min(1, Math.max(0, (1 - up.x) / 0.6)).toFixed(3);
            };
            write();
            stop = engine.drive((dt) => {
                if (glass && waited < 5 && engine.awaits(glass)) {
                    waited += dt;
                    return true;
                }
                waited = 5;
                (0, engine_2.stepSpring)(up, 0, spring, dt);
                write();
                if (!parted && Math.abs(up.x) < part) {
                    parted = true;
                    setStage('apart');
                }
                if (parted && bud) {
                    clock += dt;
                    (0, engine_2.stepSpring)(body, 1, springs.budBody, dt);
                    if (clock >= budWait)
                        (0, engine_2.stepSpring)(out, 1, springs.budOut, dt);
                }
                const still = (s, to) => Math.abs(s.x - to) < 0.002 && Math.abs(s.v) < 0.02;
                const all = still(up, 0) && parted && (!bud || (still(body, 1) && still(out, 1)));
                // (A moment more: the glass began its own bud a frame or two after it was told to.)
                rested = all ? rested + dt : 0;
                if (rested < 0.1)
                    return true;
                done();
                return false;
            });
            // (After the motion, so the glass is measured where this frame has put it.)
            (0, glass_layer_1.followGlass)(column);
        };
        // (Seen: most of the controls themselves are on the screen. Of a carousel taller than a small screen, a share might never be.)
        const seen = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && begin(), { threshold: 0.6 });
        seen.observe(column);
        return () => {
            seen.disconnect();
            stop?.();
            window.clearTimeout(timer);
            clear();
        };
    }, [BODY, steps, tokens]);
    // The stand-in is put exactly where the button is (whatever the gap, the pill's border and the
    // button's size are), and the glass, which reads what it holds when it is measured, is told as
    // the stand-in comes and goes: in the commit itself, so the droplet is gone from the glass on
    // the very frame the button shows (told a moment later, the two were drawn over each other once).
    (0, react_2.useLayoutEffect)(() => {
        const column = ref.current;
        const pill = column?.querySelector(BODY);
        const drop = pill?.querySelector(':scope > [data-glass-drop]');
        const marked = column?.querySelectorAll('[data-glass-carousel-step]');
        // (The steps' glass stands over the second of them, and its droplet is the first.)
        if (steps && column && pill && marked?.length === 2) {
            const [from, at] = [column.getBoundingClientRect(), marked[1].getBoundingClientRect()];
            pill.style.left = `${at.left - from.left - column.clientLeft}px`;
            pill.style.top = `${at.top - from.top - column.clientTop}px`;
            pill.style.width = `${at.width}px`;
            pill.style.height = `${at.height}px`;
        }
        const button = steps ? marked?.[0] : pill?.previousElementSibling;
        if (pill && drop && button) {
            const [from, at] = [pill.getBoundingClientRect(), button.getBoundingClientRect()];
            drop.style.left = `${at.left - from.left - pill.clientLeft}px`;
            drop.style.top = `${at.top - from.top - pill.clientTop}px`;
            drop.style.width = `${at.width}px`;
            drop.style.height = `${at.height}px`;
        }
        pill?.dispatchEvent(new Event('glass-measure'));
    }, [stage, buds, BODY, steps, direction]);
    const budsNow = buds && stage !== 'done';
    return ((0, jsx_runtime_1.jsxs)("div", { ref: ref, "data-glass-carousel-arriving": stage === 'done' ? undefined : '', "data-glass-carousel-buds": budsNow ? (steps ? 'steps' : 'dots') : undefined, ...rest, children: [(0, jsx_runtime_1.jsx)(Arrival.Provider, { value: budsNow && !steps ? stage : 'none', children: children }), budsNow && steps && (0, jsx_runtime_1.jsx)(Twin, { vertical: vertical, droplet: stage })] }));
}
/**
 * The glass of previous and next while the two arrive (Arrives): the buttons' own glass, held
 * still, over the second of them, with a stand-in for the first as its droplet. Where it stands
 * is written by Arrives, from where the buttons are. No glass pictures it: the buttons lie
 * right under it.
 */
function Twin({ vertical, droplet }) {
    const _tokens = (0, context_1.useGlassTokens)('GlassCarousel', 'GlassCarouselControls');
    return ((0, jsx_runtime_1.jsxs)("span", { "data-adhere-liquid-glass": '', ..._tokens.attributes, "aria-hidden": true, "data-glass-host": "", "data-glass-skip": "", "data-glass-carousel-twin": "", className: `pointer-events-none absolute grid place-items-center rounded-full text-neutral-900 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900 ${vertical ? '[@container_(max-height:420px)_or_(max-width:340px)]:[&_svg]:size-3.5' : '[[data-glass-carousel-tight]_&]:[&_svg]:size-3.5'}`, children: [(0, jsx_runtime_1.jsx)(glass_layer_1.GlassLayer, { glassTokens: _tokens, swell: false, droplet: droplet }), chevron(vertical, true, _tokens.cssLength(_tokens.dimensions.iconSize)), (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ..._tokens.attributes, "data-glass-drop": vertical ? 'above' : 'beside', className: "absolute grid place-items-center rounded-full", style: { scale: 'var(--glass-drop-size, 1)' }, children: (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ..._tokens.attributes, className: "grid place-items-center", style: rides(), children: chevron(vertical, false, _tokens.cssLength(_tokens.dimensions.iconSize)) }) })] }));
}
// The pill's look before its glass draws (the first paint, and for good without WebGL2): GlassButton's own.
const PILL = 'border border-black/10 bg-white/60 text-neutral-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900';
/**
 * The pill of dots, one for each slide: a tablist with one tab stop, arrows between the dots, Home
 * and End for the ends. The pill is the glass of the buttons beside it, as a surface: it does not
 * swell, and a dot pressed in it lights the glass around it. The dots take the glass's own tone.
 */
function GlassCarouselIndicators({ className = '', material: ownMaterial, tint, count, label, ...rest }) {
    const Intl = (0, intl_1.useIntl)();
    const tokens = (0, context_1.useGlassTokens)('GlassCarousel', 'GlassCarouselIndicators');
    const { dir } = (0, direction_1.useDirection)(rest.dir);
    const material = ownMaterial ?? tokens.glassMaterial ?? 'clear';
    const { vertical } = (0, react_2.useContext)(Shared);
    // A pill that stands up is still the glass of the 48 px buttons beside it: the same rim, bend
    // and shadow. Glass is shaded for its height unless told, so it is told its width (read from
    // the page: 32 px in a short carousel).
    const pillRef = (0, react_2.useRef)(null);
    const arrival = (0, react_2.useContext)(Arrival);
    const [wide, setWide] = (0, react_2.useState)(48);
    (0, react_2.useEffect)(() => {
        const el = pillRef.current;
        if (!vertical || !el)
            return;
        const read = () => setWide(el.offsetWidth || 48);
        read();
        const sized = new ResizeObserver(read);
        sized.observe(el);
        return () => sized.disconnect();
    }, [vertical]);
    // (In a vertical carousel the pill stands up: what was said of its width is said of its height.)
    const pill = vertical ? 'w-12 flex-col py-3 [@container_(max-height:420px)_or_(max-width:340px)]:w-8 [@container_(max-height:420px)_or_(max-width:340px)]:py-2 [@container(max-height:340px)]:py-1.5' : 'h-12 px-3 [[data-glass-carousel-tight]_&]:h-8 [[data-glass-carousel-tight]_&]:px-2 @max-[340px]:px-1.5';
    const dot = vertical ? 'w-12 py-2 [@container_(max-height:420px)_or_(max-width:340px)]:w-8 [@container_(max-height:420px)_or_(max-width:340px)]:py-1.5 [@container(max-height:340px)]:py-1' : 'h-12 px-2 [[data-glass-carousel-tight]_&]:h-8 [[data-glass-carousel-tight]_&]:px-1.5 @max-[340px]:px-1';
    return ((0, jsx_runtime_1.jsx)(carousel_1.CarouselIndicatorGroup, { "data-adhere-liquid-glass": '', ...tokens.attributes, ref: pillRef, "data-glass-host": "", "aria-orientation": vertical ? 'vertical' : undefined, className: `flex shrink-0 items-center rounded-full ${pill} ${material === 'clear' ? PILL : ''} ${className}`, ...rest, children: (state) => ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)(glass_layer_1.GlassLayer, { glassTokens: tokens, dir: dir, material: material, tint: tint, swell: false, droplet: arrival, restHeight: vertical ? wide : undefined }), Array.from({ length: state.pageCount ?? count ?? 0 }, (_, i) => ((0, react_1.createElement)(carousel_1.CarouselIndicator, { "data-adhere-liquid-glass": '', ...tokens.attributes, key: i, page: i + 1, "aria-label": label ? label(i + 1) : Intl.get('slide_number', { index: i + 1 }), "data-glass-carousel-dot": "", style: {
                        color: tokens.controlColor,
                        ...(tokens.indicatorSize !== undefined && {
                            '--lg-indicator-size': tokens.cssLength(`${tokens.indicatorSize}px`),
                            '--lg-indicator-bar': tokens.cssLength(`${tokens.indicatorSize * 3}px`),
                        }),
                    }, "data-glass-item": "", className: `group/glass-carousel-dot grid shrink-0 cursor-pointer place-items-center rounded-full outline-none [-webkit-tap-highlight-color:transparent] focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-inset ${dot}` },
                    (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, "aria-hidden": true, style: { height: vertical ? undefined : tokens.cssLength(tokens.indicatorSize) }, className: `relative block overflow-hidden rounded-full bg-current/35 group-hover/glass-carousel-dot:bg-current/60 ${vertical ? '' : 'h-2 [[data-glass-carousel-tight]_&]:h-1.5'}`, children: (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, "data-glass-carousel-fill": "", className: "absolute inset-0 rounded-[inherit] bg-current" }) })))), arrival !== 'none' && ((0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, "aria-hidden": true, "data-glass-skip": "", "data-glass-drop": vertical ? 'above' : 'beside', className: `pointer-events-none absolute grid place-items-center rounded-full ${vertical ? '[@container_(max-height:420px)_or_(max-width:340px)]:[&_svg]:size-3.5' : '[[data-glass-carousel-tight]_&]:[&_svg]:size-3.5'}`, style: { scale: 'var(--glass-drop-size, 1)' }, children: (0, jsx_runtime_1.jsxs)("span", { "data-adhere-liquid-glass": '', ...tokens.attributes, className: "grid place-items-center", style: rides(), children: [(0, jsx_runtime_1.jsx)("span", { "data-glass-carousel-bud-play": "", children: glyph(PLAY, tokens.cssLength(tokens.dimensions.iconSize)) }), (0, jsx_runtime_1.jsx)("span", { "data-glass-carousel-bud-pause": "", children: glyph(PAUSE, tokens.cssLength(tokens.dimensions.iconSize)) })] }) }))] })) }));
}
/** A control: the kit's GlassButton, `lg`, as a 48 px disc (32 px in a carousel the row would not fit in at 48: `Fit` marks it). */
const DISC = 'size-12! px-0! [[data-glass-carousel-tight]_&]:size-8! [[data-glass-carousel-tight]_&]:[&_svg]:size-3.5 [-webkit-tap-highlight-color:transparent]';
/** The same beside a vertical carousel, where it is height the column may be short of: 32 px in a carousel under 420 px tall, and in one under 340 px wide (`slim`), whose slides the two columns would squeeze. */
const DISC_UPRIGHT = 'size-12! px-0! [@container_(max-height:420px)_or_(max-width:340px)]:size-8! [@container_(max-height:420px)_or_(max-width:340px)]:[&_svg]:size-3.5 [-webkit-tap-highlight-color:transparent]';
const icon = (path, size) => ((0, jsx_runtime_1.jsx)("svg", { "data-adhere-liquid-glass": '', "aria-hidden": true, viewBox: "0 0 24 24", width: size, height: size, fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round", style: { width: size, height: size }, className: "pointer-events-none", children: (0, jsx_runtime_1.jsx)("path", { d: path }) }));
/** The arrow of a step: to the slide before or the one after, up and down in a vertical carousel. */
const chevron = (vertical, after, size) => vertical ? icon(after ? 'm6 9 6 6 6-6' : 'm18 15-6-6-6 6', size) : (0, jsx_runtime_1.jsx)("span", { "data-adhere-liquid-glass": '', "data-glass-carousel-chevron": "", className: "inline-flex", children: icon(after ? 'm9 18 6-6-6-6' : 'm15 18-6-6 6-6', size) });
// In a column, glass casts its shadow on the glass under it: the one above is drawn over the one
// below (left as written, the lower button's glass lay over the upper one's shadow and cut it off).
const OVER = 'z-[1]';
/**
 * How an icon comes with its droplet, as GlassSearch's do: `--glass-drop-out` is how far out the
 * droplet is, written by the glass on the droplet's element (CAROUSEL.arrive.icon).
 */
const rides = () => {
    const { from, to, scale, blur } = exports.CAROUSEL.arrive.icon;
    const focus = `clamp(0, (var(--glass-drop-out, 1) - ${from}) / ${to - from}, 1)`;
    return { opacity: focus, scale: `calc(${scale} + ${1 - scale} * ${focus})`, filter: `blur(calc((1 - ${focus}) * ${blur} * var(--lg-unit, 1px)))` };
};
// Play and pause are Hugeicons' PlayIcon and PauseIcon (the free set, MIT), drawn here as that set
// draws them, an outline 1.5 wide on a 24 box, so that the kit needs no icon package.
const PLAY = ['M18.8906 12.846C18.5371 14.189 16.8667 15.138 13.5257 17.0361C10.296 18.8709 8.6812 19.7884 7.37983 19.4196C6.8418 19.2671 6.35159 18.9776 5.95624 18.5787C5 17.6139 5 15.7426 5 12C5 8.2574 5 6.3861 5.95624 5.42132C6.35159 5.02245 6.8418 4.73288 7.37983 4.58042C8.6812 4.21165 10.296 5.12907 13.5257 6.96393C16.8667 8.86197 18.5371 9.811 18.8906 11.154C19.0365 11.7084 19.0365 12.2916 18.8906 12.846Z'];
const PAUSE = [
    'M4 7C4 5.58579 4 4.87868 4.43934 4.43934C4.87868 4 5.58579 4 7 4C8.41421 4 9.12132 4 9.56066 4.43934C10 4.87868 10 5.58579 10 7V17C10 18.4142 10 19.1213 9.56066 19.5607C9.12132 20 8.41421 20 7 20C5.58579 20 4.87868 20 4.43934 19.5607C4 19.1213 4 18.4142 4 17V7Z',
    'M14 7C14 5.58579 14 4.87868 14.4393 4.43934C14.8787 4 15.5858 4 17 4C18.4142 4 19.1213 4 19.5607 4.43934C20 4.87868 20 5.58579 20 7V17C20 18.4142 20 19.1213 19.5607 19.5607C19.1213 20 18.4142 20 17 20C15.5858 20 14.8787 20 14.4393 19.5607C14 19.1213 14 18.4142 14 17V7Z',
];
const glyph = (paths, size) => ((0, jsx_runtime_1.jsx)("svg", { "data-adhere-liquid-glass": '', "aria-hidden": true, viewBox: "0 0 24 24", width: size, height: size, fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinejoin: "round", style: { width: size, height: size }, className: "pointer-events-none", children: paths.map((d) => (0, jsx_runtime_1.jsx)("path", { d: d }, d)) }));
/** Starts and stops the carousel turning by itself. Its icon changes as every glass button's does (GlassSwap). */
function GlassCarouselPlay({ className = '', material, tint, labels, ...rest }) {
    const Intl = (0, intl_1.useIntl)();
    const tokens = (0, context_1.useGlassTokens)('GlassCarousel', 'GlassCarouselPlay');
    const { vertical } = (0, react_2.useContext)(Shared);
    // (While the controls arrive, the pill of dots draws this button as its own droplet: it waits
    // unseen where it is, hidden by a rule on the controls and not by a style of its own.)
    return ((0, jsx_runtime_1.jsx)(carousel_1.CarouselPlayToggle, { ...rest, render: (props, state) => ((0, jsx_runtime_1.jsx)(glass_button_1.GlassButton, { "data-adhere-liquid-glass": '', ...tokens.attributes, ...props, "data-glass-carousel-play": "", style: { color: tokens.controlColor, ...props.style }, size: "lg", material: material, tint: tint, "aria-label": props['aria-label'] ?? (state.playing
                ? labels?.pause ?? Intl.get('pause_slide_rotation')
                : labels?.play ?? Intl.get('start_slide_rotation')), className: `${vertical ? `${DISC_UPRIGHT} ${OVER}` : DISC} ${className}`, children: state.playing ? glyph(PAUSE, tokens.cssLength(tokens.dimensions.iconSize)) : glyph(PLAY, tokens.cssLength(tokens.dimensions.iconSize)) })) }));
}
/** Shows the slide before (the one above, in a vertical carousel, where its arrow points up). At the first one it stays focusable and does nothing, unless the carousel loops. `children` replaces the icon. */
function GlassCarouselPrevious({ children, className = '', material, tint, ...rest }) {
    const Intl = (0, intl_1.useIntl)();
    const tokens = (0, context_1.useGlassTokens)('GlassCarousel', 'GlassCarouselPrevious');
    const { vertical } = (0, react_2.useContext)(Shared);
    return ((0, jsx_runtime_1.jsx)(carousel_1.CarouselPrevious, { "aria-label": Intl.get('previous_slide'), ...rest, render: (props) => ((0, jsx_runtime_1.jsx)(glass_button_1.GlassButton, { "data-adhere-liquid-glass": '', ...tokens.attributes, ...props, style: { color: tokens.controlColor, ...props.style }, "data-glass-carousel-step": "", size: "lg", material: material, tint: tint, className: `${vertical ? `${DISC_UPRIGHT} ${OVER}` : DISC} ${className}`, children: children ?? chevron(vertical, false, tokens.cssLength(tokens.dimensions.iconSize)) })) }));
}
/** Shows the slide after (the one below, in a vertical carousel, where its arrow points down). At the last one it stays focusable and does nothing, unless the carousel loops. `children` replaces the icon. */
function GlassCarouselNext({ children, className = '', material, tint, ...rest }) {
    const Intl = (0, intl_1.useIntl)();
    const tokens = (0, context_1.useGlassTokens)('GlassCarousel', 'GlassCarouselNext');
    const { vertical } = (0, react_2.useContext)(Shared);
    return ((0, jsx_runtime_1.jsx)(carousel_1.CarouselNext, { "aria-label": Intl.get('next_slide'), ...rest, render: (props) => ((0, jsx_runtime_1.jsx)(glass_button_1.GlassButton, { "data-adhere-liquid-glass": '', ...tokens.attributes, ...props, style: { color: tokens.controlColor, ...props.style }, "data-glass-carousel-step": "", size: "lg", material: material, tint: tint, className: `${vertical ? DISC_UPRIGHT : DISC} ${className}`, children: children ?? chevron(vertical, true, tokens.cssLength(tokens.dimensions.iconSize)) })) }));
}
exports.default = GlassCarousel;
