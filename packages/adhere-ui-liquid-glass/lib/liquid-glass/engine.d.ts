import { type GlassPhysics } from "../theme/engine.js";
export type Rgb = [number, number, number];
export type Rgba = [number, number, number, number];
/** One frame of one glass shape. Lengths in CSS px; origin = the canvas's top-left. */
/**
 * A frosted face, in place of the kit's own light, rim and shadow (GlassLens.face; its numbers and
 * their source are in glass-surface.tsx). Lengths in CSS px.
 */
export type GlassFace = {
    dark: boolean;
    /** The frost is averaged as colour^gamma: over 1 it leans to the lighter detail, under 1 to the darker. */
    gamma: number;
    /** The tone of what shows through, on its luma: lift + luma × (gain − curve × luma); then its saturation. */
    lift: number;
    gain: number;
    curve: number;
    saturation: number;
    /** How deep the rim bends, and by how much at the very edge (a share of the glass's shorter half). */
    bezel: number;
    pull: number;
    /** The line of light on the rim, the sheen inside it, the dark hairline outside it, and how much of that is left at the top and the bottom. */
    shine: number;
    sheen: number;
    hairline: number;
    hairlineCap: number;
    /** The light on the rim comes from the pointer's side while there is one, by this much (0–1); else from straight above. */
    follow?: number;
    /**
     * The light on it is the kit's own, drawn by the same code as on `liquid`,
     * and none of the face's (`hybrid` on a dark page). The number is how much its own colour would cover
     * it there (GlassLens.refraction.frost): what the rim mirrors goes by that.
     */
    kitLight?: number;
    /**
     * Under 1 the face is laid over the lens's own glass, by this much, on the body and not on a blob
     * melted into it (a control whose surface is coming out of it, GlassPopup). Left out, it is the whole glass.
     */
    share?: number;
    /** With `share`: how far past the body it fades out over a blob melted into it, in CSS px (default 3). */
    spread?: number;
    /** Its frost, a gaussian deviation in CSS px (default: `refraction.blur`). 0: what lies behind is sharp. */
    frost?: number;
    /** How far the rim parts the colours of what it bends (a share of the bend at the very edge). Left out, not at all. */
    split?: number;
    /** A dark layer over what shows through, under the light (0–1). */
    dim?: number;
    /** Coloured glass: its colour, and how much of it (it keeps some of the light and dark behind it). */
    tint?: {
        color: Rgb;
        alpha: number;
    };
    /** Corners that ease into the edges (a squircle, as Apple's are) in place of circular ones. */
    squircle?: boolean;
    shadow: {
        y: number;
        sigma: number;
        alpha: number;
    };
};
export type GlassLens = {
    /** Canvas position inside its positioned parent, and its size. */
    left: number;
    top: number;
    width: number;
    height: number;
    /**
     * Room in the canvas that is there for the glass alone, not for its shadow: this much at each
     * side and at the top (CSS px). The drop shadow fades out before the canvas's edge, so a canvas
     * that takes more room in one frame (a pull begins: the glass may stretch) would cast more of
     * it in that frame. With the room named, the shadow ends where it did without it.
     */
    room?: {
        x: number;
        top: number;
    };
    /** CSS px per design unit (the shading is designed for a 120-unit-tall lens). */
    unit: number;
    /** Body centre and half size. */
    cx: number;
    cy: number;
    hx: number;
    hy: number;
    radius: number;
    /** The radius of each corner where they differ: top left, top right, bottom right, bottom left (CSS px). Omit it and all four are `radius`. */
    corners?: [number, number, number, number];
    /** Horizontal shift of the body (it pulls back while a droplet separates). */
    bodyX: number;
    /** Separated droplet: centre x relative to the lens centre, radius, gooey bridge softness. */
    droplet?: {
        x: number;
        r: number;
        k: number;
    };
    /**
     * More droplets, four at most, each melted into the shape before it (the body, then the
     * droplets listed earlier), so a row of them buds off as one chain (see BUD): centre relative
     * to the lens centre, radius and gooey bridge softness, in CSS px.
     */
    droplets?: {
        x: number;
        y: number;
        r: number;
        k: number;
    }[];
    /**
     * A second rounded box melted into the body, in any direction: centre relative to the body's
     * centre, half size, corner radius and gooey bridge softness (all CSS px). Omit it and the
     * shape is exactly the body (and droplet) alone.
     */
    blob?: {
        x: number;
        y: number;
        hx: number;
        hy: number;
        r: number;
        k: number;
        /** Gathers the bridge around one point: the softness falls off from `x` (relative to the body's centre) over `w` px, so a thinning bridge narrows into a neck there. */
        neck?: {
            x: number;
            w: number;
        };
        /** Fades the softness out towards the body's far edge: `amount` 0–1 (0 = none), recovering over `reach` × the body's height from that edge. */
        fade?: {
            amount: number;
            reach: number;
        };
        /**
         * The blob's own glass, when it is not the body's: tint cover (0–1), frost in CSS px, the
         * bend's falloff and depth (as `tune.bendCurve` / `tune.bendDepth`) and a rim line
         * (opacity, width in CSS px). It casts no shadow then, and the two glasses melt at the neck.
         * `color` is its tint colour (left out: the body's `color`), `saturation` how vivid what
         * shows through it is (left out: the lens's own) and `borderShade` the line's grey, from
         * 0 black to 1 white (left out: white).
         */
        material?: {
            frost: number;
            blur: number;
            bendCurve: number;
            bendDepth: number;
            borderAlpha?: number;
            borderWidth?: number;
            color?: Rgb;
            saturation?: number;
            borderShade?: number;
        };
    };
    /** Bevel width (design units). */
    bevel: number;
    /**
     * Width of the band that bends the backdrop (design units), when it must not follow
     * the bevel: a lens with square corners keeps its bevel within the corner radius but
     * still bends as deep as a pill. Omit for the default, `bevel × 0.35`.
     */
    band?: number;
    shadow: number;
    shadowSoftness: number;
    shadowOffset: number;
    /** `true`: the drop shadow begins right at the glass's edge. Left out, it comes up a little way off the edge, as the kit's buttons cast it. */
    shadowFlush?: boolean;
    /** The glass has a frosted face (see GlassFace): how it bends, is lit and casts a shadow is then that face's. With `refraction.tab`, the lens is lit to go with such a bar. */
    face?: GlassFace;
    /**
     * Glass with a look of its own in the frame of a frosted Card: the light on its rim, the dark line
     * outside it and its corners (frameOf in glass-surface.tsx). On a blob with a glass of its own it
     * is the blob's; on the body it is `body` of it (0–1).
     */
    frame?: {
        shine: number;
        sheen: number;
        hairline: number;
        hairlineCap: number;
        body: number;
    };
    /** 0 = flat liquid (no light or shadow), 1 = full glass lighting. */
    strength: number;
    color: Rgb;
    surface: Rgb;
    /** How much the rim thins towards the surface colour (tinted glass). */
    edgeClear: number;
    border?: Rgb;
    /** Opacity of the border line (0–1, default 1). */
    borderAlpha?: number;
    /** Width of the border line in CSS px (default 1). */
    borderWidth?: number;
    /** An outline: a second flat line on the very edge of the glass, `width` CSS px wide. The border line, if any, then lies just inside it. */
    outline?: {
        color: Rgb;
        alpha: number;
        width: number;
    };
    /** Textured lens: paints what lies beneath and bends it. */
    refraction?: {
        /**
         * Return `false` when both layers came out exactly as the last time, colours included: they
         * are not uploaded again, not even on a frame that re-read sizes and colours. Return `'same'`
         * when they were painted anew and came out so: they are not uploaded either, and the painter
         * is next asked when it would be after any new picture (REPAINT_EVERY). `kept`: the
         * engine still has what this painter last painted, at this size. Then `false` may be said
         * without painting at all, and `'back'` says that only `back` was painted, and the `front` of
         * last time goes on. A painter that declares only `back` has no front layer (none is cleared
         * or uploaded).
         */
        paint: (back: CanvasRenderingContext2D, front: CanvasRenderingContext2D, kept?: boolean) => void | boolean | 'back' | 'same';
        /** `false`: a painter that asks for `kept` has no front layer either. */
        front?: false;
        refract: number;
        magnify: number;
        dispersion: number;
        blurCenter: number;
        blurEdge: number;
        /** 1 = frosted (flat `color`), 0 = perfectly clear. */
        frost: number;
        /** Frosted blur of the backdrop: a gaussian deviation in CSS px, like CSS `blur()`. 0 or omitted = sharp. */
        blur?: number;
        /** How much of the frost shows over the sharp bend (0–1, default 1). */
        blurMix?: number;
        /**
         * Radial bend, as the old SVG card drew it: each point near the rim looks towards the
         * centre, by this fraction of the viewport (0.065 there), falling off as (1 − d/half)^bendCurve,
         * and the frost blurs the bent picture. `refract`, `magnify` and the bend band are then unused.
         */
        radial?: number;
        /**
         * Bezel bend, as Glisse's glass bends a picture (github.com/0kzh/glisse, MIT): a point a share
         * x of the bevel's width in from the edge shows what lies `bend × (1 − √((2 − x) x))` further
         * in, along the way in from the rim. `depth` is the bevel's width and `bend` the pull at the
         * very edge, both in CSS px (a bevel as wide as half the glass is a dome: a lens; a negative
         * bend pulls outwards). `zoom` magnifies about the centre (1 = not at all). `split` is how far
         * apart the colours are read along the bend, as a share of it (Glisse: 0.2 × its dispersion).
         * `shine` is the light on the rim, 0–1: a white line 1.2px wide, lit from the upper left and,
         * as its echo, the lower right. `refract`, `magnify`, `radial` and the bend band are then unused.
         */
        bezel?: {
            depth: number;
            bend: number;
            zoom?: number;
            split?: number;
            shine?: number;
        };
        /**
         * The lifted lens of a tab bar (GlassTabBar), a capsule that bends its picture its own way
         * (tabLens in the shader): `back` is the page with the bar on it, bent round the lens and not
         * magnified; `front` the labels alone, magnified by `zoom` and curled in at the rim. `lift` is
         * how far it is up (0–1), `size` how much of its size it has. The bend is measured for a lens
         * 78px tall: `px` is how many CSS px one of its px takes on another (default 1). The other bends are then unused;
         * the light, the rim and the shadow are the lens's as on any glass.
         */
        tab?: {
            lift: number;
            size: number;
            zoom: number;
            dark: boolean;
            px?: number;
        };
        /**
         * Glass that travels over a page changing under it (a slide's thumb over its track): the
         * painter paints all of it on every frame, and the glass reads only what lies under its body,
         * bent `refract` at most, and as far again as its blur gathers. Only that part of the
         * picture is uploaded; the rest of the texture keeps what it last held, which the glass never
         * reads (and once it would, the whole picture is painted again). Glass whose reading that does
         * not bound (a bezel, a radial bend, a frost, a blob or droplets, glass melted into another)
         * uploads its whole picture as before.
         */
        part?: boolean;
    };
    /**
     * What the rim mirrors, while the glass is clear: the page around it (see MIRROR). `paint` draws it into a context
     * whose origin is the canvas's top-left (one unit = one CSS px), `reach` CSS px past the canvas
     * on every side; leave the glass itself out. `height` is the glass's own height at rest, in CSS
     * px: the rim looks about that far. A neighbour brighter or more colourful than the surface
     * shows on the rim that faces it, and the rim light's far side takes its colour. Without it the
     * glass mirrors the surface colour alone, which shows nothing. The picture is small and taken
     * rarely: when sizes and colours are re-read and when the canvas changes size, a few times a
     * second at most. `live` takes it again while the glass moves, too. A picture that shows
     * something new does not replace the last one at once: the rim goes over to it (MIRROR.fade).
     */
    reflection?: {
        paint: (around: CanvasRenderingContext2D, reach: number) => void;
        height: number;
        live?: boolean;
    };
    /** Fine-tuning of the look. Every field defaults to the kit's own value, noted in brackets. */
    tune?: {
        /** × rim light [1] and × its line's thickness [1]. */
        rim?: number;
        rimWidth?: number;
        /** × fresnel glow on the lit side [1], × inner shading [1], × top reflection [1], × warm caustic [1]. */
        fresnel?: number;
        inner?: number;
        reflection?: number;
        caustic?: number;
        /** × what the rim of clear glass mirrors of its surroundings [1] (see `reflection` above; 0 = nothing). */
        mirror?: number;
        /** Falloff of the bend from the rim inwards, an exponent [1.6]; × how far in it reaches [1]. */
        bendCurve?: number;
        bendDepth?: number;
        /** Saturation of what shows through [1]; × the frost at the rim [1]. */
        saturation?: number;
        frostEdge?: number;
    };
    /** Rim light leans towards the cursor. */
    cursorLight: boolean;
    /**
     * Light let into the glass at one point (a press): centre relative to the body's centre and
     * reach, in CSS px, and how strong (0 = none; see GLOW). It brightens all the glass near it alike, a melted blob
     * included, unless `blob` says how much of it the blob takes (0–1; 0 keeps the light to the body). `halo` lets it
     * spill past one edge, the body's or the blob's (0–1, how much): there
     * it brightens the page's colour the same way. Without it nothing shows outside the glass.
     */
    glow?: {
        x: number;
        y: number;
        r: number;
        amount: number;
        blob?: number;
        halo?: {
            around: 'body' | 'blob';
            amount: number;
        };
    };
    /** `false`: this glass does not take the light under the pointer (see LIGHT). Every other glass does, unless that light is turned off. */
    pointerLight?: boolean;
    /**
     * Another view this glass continues (one shape drawn by two canvases, each on its side of a
     * seam): it takes that view's light of a press (LIGHT) as it is, where it is on screen, instead
     * of one of its own, so the light does not stop at the seam.
     */
    lightOf?: GlassView;
    /**
     * The parts of this canvas that show at all, where its owner cuts it with a CSS `clip-path` (one
     * shape drawn by two canvases, each on its side of a seam): boxes in the canvas's own CSS px, none
     * over another, a little larger than the cut. The rest is not asked of the GPU, and stays empty.
     */
    shows?: {
        x: number;
        y: number;
        w: number;
        h: number;
    }[];
    /** Lens centre on screen, for aiming the cursor light. */
    screenX: number;
    screenY: number;
    /**
     * How large one CSS px of the canvas is on screen: the host's own CSS `scale` and its
     * ancestors' (1 when omitted). Glass that melts into its neighbours (COHESION) is measured with it.
     */
    scale?: number;
};
export type GlassView = {
    /** These getters let an active view pick up theme updates without losing its textures or springs. */
    readonly physics?: ReturnType<typeof resolvePhysics>;
    readonly scopeId?: string;
    readonly motion?: boolean;
    canvas: HTMLCanvasElement;
    ctx: CanvasRenderingContext2D;
    dirty: boolean;
    /**
     * Set it (and wake the engine) when what lies behind the glass may have changed and the glass
     * itself has not, as on scroll: the layers are painted again, sizes and colours are not re-read.
     */
    repaint?: boolean;
    /**
     * What surrounds the glass, when it changes and neither the glass nor what lies behind it
     * does, as a box that scrolls beside it. `'moving'` while it changes: the picture the rim
     * mirrors (see `reflection`) is not taken until it rests, whoever asks for it. `'changed'` (and
     * wake the engine) once it has come to rest: that picture is taken again, and nothing else is
     * read. The glasses told so on one frame go over to their new pictures together, a frame apart.
     * The engine sets both itself for a box that scrolls beside glass that mirrors (AROUND_REST);
     * whoever changes the surroundings some other way sets `'changed'`.
     */
    around?: 'moving' | 'changed';
    visible: boolean;
    /** Advance springs; return true while anything still moves. */
    step: (dt: number, reducedMotion: boolean) => boolean;
    /** The shape to draw, or null to clear. `refresh`: re-read sizes and colours. */
    lens: (refresh: boolean) => GlassLens | null;
    /** A frame has been drawn. It is on the canvas once the engine's frame has ended, or as soon as `settled` asks for it. */
    drawn?: () => void;
    /** The GPU context is gone: return to the plain CSS look. */
    lost: () => void;
    /**
     * `true`: a pointer that holds this glass pulls it after itself (see PULL). Buttons ask for it;
     * no other glass is pulled. A view may change it at any time: set back to `false`, held glass is let go.
     */
    pull?: boolean;
    /** Set by the engine: a pointer holds this glass and may be pulling it. The press lasts as long, outside the glass too. */
    held?: boolean;
    /**
     * The CSS scale this view wants on its host (1 = none), when it swells its host itself. The
     * engine writes the host's `scale`: this, times the stretch of a pull. A view that sets it
     * never writes `host.style.scale` itself.
     */
    grow?: number;
    /**
     * `true`: this glass is a button (see "The light of a press", above GLOW). A press on it lets
     * light in where it lands (GLOW), on top of the light every glass takes under a press (LIGHT).
     * Left out, the glass is a surface (a card, a menu, a lens) and takes LIGHT alone. The engine
     * hears the press and the keys itself: a view only says what it is.
     */
    button?: boolean;
    /** A surface that takes a button's light under a press (GLOW), this much of it (0–1), and is no button otherwise: it does not melt into its neighbours (GlassTabBar's bar). */
    flash?: number;
    /** With `button` or `flash`: the element a press must land in, when it is not the glass's host. */
    pressArea?: Element;
    /**
     * `false`: this surface does not take the engine's light around a choice pressed in it (see the
     * rule above GLOW), because it brings that light itself (GlassPopup's lists do) or wants none.
     */
    choices?: boolean;
    /**
     * Set by the engine: where a pull has this glass (px from its rest) and how it stretches its
     * host (1 = not at all), as written on the host this frame. A view reads it to undo the stretch
     * on its canvas and draw it in the glass instead (GlassLayer and GlassPopup do).
     */
    pulled?: {
        x: number;
        y: number;
        sx: number;
        sy: number;
    };
    /**
     * Set by the engine: the hosts of the glass this one melts into (COHESION), or none. Melted,
     * they are one body with it, so a view leaves them out of its picture of what lies behind
     * (GlassLayer does). The list is replaced only when the glass it names changes.
     */
    near?: Element[];
    /**
     * `true`: this glass follows its host by measuring it in `lens`, on every frame (GlassPopup's
     * control does). So it is asked for it on every frame a finger moves, too, whatever that drags
     * along; other glass rides with the page and is spared.
     */
    follows?: boolean;
    /**
     * The parts of the shader its first frame needs (GlassPart; none of them: `[]`), as far as its
     * owner can tell. The engine starts on that program as the view comes in, and glass that comes
     * with the page is first drawn once it is ready: nothing waits for it, and until then it has its
     * plain CSS look. Left out, or wrong, it costs time and nothing else.
     */
    parts?: readonly GlassPart[];
};
/**
 * The parts of the shader that only some glass needs (PARTS in the engine): a `face` (GlassLens.face),
 * the `tab` bar's lens (refraction.tab), a Card's `frame`, a radial or bezel `bend`, the frost worked
 * out beforehand on large glass (`pass`), `drops` (droplet and droplets), a `blob`, what melts into a
 * `near` button, and `lit`: a face with the kit's own light over it (`hybrid` on a dark page), or one
 * that gives way to the lens's own glass (`share`). Glass without a face always has that light.
 */
export type GlassPart = 'face' | 'tab' | 'frame' | 'bend' | 'pass' | 'drops' | 'blob' | 'near' | 'lit';
export type GlassEngine = {
    add: (view: GlassView) => void;
    remove: (view: GlassView) => void;
    /**
     * Glass that needs these parts of the shader is coming (GlassPart; left out: a lens with a
     * `face` or `refraction.tab`): its program is made ready ahead of the first frame that needs it.
     * `later`: that glass is not on the page yet (a surface that opens, a droplet that comes out), and
     * its program waits until the glass that is has been drawn. Nothing depends on it but time: a frame
     * whose program was never asked for waits for it. (What a view needs from the start is its `parts`.)
     */
    prepare: (parts?: readonly GlassPart[], later?: boolean) => void;
    /** Schedule a frame (call after changing state the springs read). */
    wake: () => void;
    /**
     * Hands the engine a motion that resizes or moves glass from outside it (a spring on a host's
     * height, written to the DOM). `step` is called at the start of every frame, before any glass
     * is measured or drawn, with the seconds since the last one, and says whether it still moves:
     * the glass is then drawn as its host is on that same frame. A loop of its own beside the
     * engine's runs after the glass has drawn, and the glass shows the frame before. A motion
     * that rests is let go of; the function returned lets go of it sooner.
     */
    drive: (step: (dt: number) => boolean) => () => void;
    /**
     * Lights a glass at its centre with no press behind it, for one that answers what has ended by
     * itself (see the rule above GLOW). A button takes the light of a press (GLOW: it comes up,
     * holds a moment and fades as it spreads): GlassLayer calls it with the swell of a `pulse`. A
     * surface takes the soft light of a choice made in it (GLOW's `select` values). `on`: the
     * element the light is measured on when it is not the canvas's parent (a thumb in its track);
     * `press: true` gives a surface the button's light, spilling past its edge as an open
     * surface's does (a thumb that has ended a slide: white glass shows a light only around itself).
     * `brief: true` times it by GLOW_BRIEF: it peaks at once and fades fast.
     */
    light: (view: GlassView, how?: {
        on?: HTMLElement;
        press?: boolean;
        brief?: boolean;
    }) => void;
    /**
     * Whether a light is still on this glass (a press's, or one `light` gave it). Glass that is only
     * drawn while it moves (a lens that has landed) stays until this is false: taken away sooner,
     * what is left of the light would go out in one frame.
     */
    lit: (view: GlassView) => boolean;
    /** Whether this host's glass came with the page and still waits for its first drawing: it has its plain CSS look until then. */
    awaits: (host: Element) => boolean;
    /** Any CSS colour (oklch, var(), color-mix…) → 0..1 RGBA. */
    resolveColor: (css: string, host?: Element) => Rgba;
};
/** Damped spring. `omega` = speed (rad/s), `zeta` = damping ratio (< 1 bounces). Returns true while moving. */
export type Spring = {
    x: number;
    v: number;
};
export declare function stepSpring(s: Spring, target: number, { omega, zeta }: {
    omega: number;
    zeta: number;
}, dt: number): boolean;
/**
 * The light of a press. The rule, kept here and applied by the engine:
 *
 * - A button is lit by GLOW: a press lets light in where it lands, the light holds a moment and
 *   fades as it spreads. A view says `button: true` and the engine does the rest (Button, Action
 *   Button and Button Group, through GlassLayer). The control of a surface that opens (GlassPopup)
 *   is a button too and brings the same light itself (`glow` on its lens), because there it goes
 *   on to open the surface.
 * - A surface is lit by LIGHT alone: a soft white light where the press lands, for as long as it
 *   is held. Every glass that is not a button is a surface: a card, a menu or a list that has
 *   opened, a lens, a thumb, a badge. Nothing asks for it; `pointerLight: false` on a lens opts out.
 * - A surface that holds choices also lights up around a choice pressed in it, with GLOW's
 *   `select` values: a wide, soft light that stays inside the glass. A choice is an option, a
 *   menu item, or anything marked `data-glass-item` or `data-glass-pick`. The engine does it for
 *   every surface (a menu, a submenu, a card with rows); the lists of a Select, a Dropdown Menu
 *   and a Popover bring the same light themselves (theirs leaves with the surface) and say
 *   `choices: false`.
 * - A surface pressed as one control takes a share of a button's GLOW too, and says how much (`flash`): the bar of
 *   a GlassTabBar, whose tabs have no glass of their own.
 * - A button takes LIGHT too, beneath its GLOW. No light follows the pointer, and a pointer that
 *   only rests on the glass lights nothing.
 * - A button that swells by itself at the end of something (GlassLayer's `pulse`: an action that
 *   has succeeded) takes the same GLOW at its centre, as if pressed there once: the swell is a
 *   press nobody made, and it is lit as one. So is the thumb of a slide that has ended in a
 *   success. A surface that lands by itself (a lens arriving on an option, an accordion's item
 *   that opens) takes the soft light of a choice at its centre. The engine does all of it
 *   (`light`); a component says when it has landed, and never draws the light.
 *
 * A new component follows the rule by saying what it is: it never draws a light of its own.
 *
 * GLOW: a press lets light into the glass where it lands. The light paints nothing: it brightens what
 * is already there, keeping its colour (luminance L becomes L^(1 / (1 + amount)) at the centre,
 * so black stays black and white stays white). These are
 * the values for wider controls; GLOW_SMALL, below, holds the same set for small ones.
 */
export declare const GLOW: {
    /** One press, at the centre of the light. Presses that land before the last has faded add up, to `stack` presses at most. */
    amount: number;
    stack: number;
    /**
     * A choice made inside an open surface: this much of a press, and a light of its own size. It
     * is a wide, soft light around the choice (`selectReach` at first, `selectSpread` more as it
     * fades, both × the control's height) and it leaves as the surface starts back in.
     */
    select: number;
    selectReach: number;
    selectSpread: number;
    /** A choice's light is gone once the surface is this far back in (0–1 of the way open; higher = it leaves sooner). */
    selectLeave: number;
    /** The light's reach at first, and how much further it spreads as it fades (both × the control's height). */
    reach: number;
    spread: number;
    /** It stays for at least this long (seconds), comes up at `riseSpeed`, fades at `fadeSpeed` and spreads at `spreadSpeed` (springs: higher = faster). */
    hold: number;
    riseSpeed: number;
    fadeSpeed: number;
    spreadSpeed: number;
    /**
     * The press that opens a surface: its light grows with the surface until it covers it whole
     * (its reach ends at `cover` × the surface's diagonal). It lets go once the surface is this
     * far open (0–1) and fades at `coverFadeSpeed`: a flash, not a wash.
     */
    cover: number;
    coverUntil: number;
    coverFadeSpeed: number;
    /** How much of the light spills past an open surface's edge (0 = none). */
    halo: number;
};
/**
 * What the rim mirrors of the page around the glass. Each point of the rim looks outwards and
 * takes the colour of what it faces, where that differs from the surface the glass sits on: an
 * orange button above a control shows as an orange edge along its top. Only clear glass
 * mirrors: glass in its own colour (tinted, or a lens frosted over at rest) shows nothing.
 * These values are the look.
 */
export declare const MIRROR: {
    /**
     * How much of a neighbour shows on the rim's line (1 at most: the line is the rim light's own,
     * as thin as the one that leans towards the cursor), and in the band that begins inside it.
     */
    line: number;
    band: number;
    /**
     * How deep that band goes: this × the glass's shorter half (or its reach, on taller glass).
     * The rim's edge looks `reach` far; the look shortens with depth and ends here, so a
     * neighbour's picture fills the band where it is near and thins out where the rim turns
     * away from it: a crescent on a round glass.
     */
    depth: number;
    /** How fast the picture fades from the rim inwards, an exponent (1 = evenly, higher = it keeps closer to the rim). */
    fall: number;
    /** How soft the picture is: the patch each point gathers, × the reach (0 = a sharp mirror). */
    soft: number;
    /** How much more than its plain difference from the surface a neighbour counts. */
    gain: number;
    /** How much a darker neighbour dims the rim (× the above; 0 = not at all). */
    dim: number;
    /**
     * Glass that lies on a picture (a photo, a coloured block) mirrors what differs from that
     * picture, not from the page: what is under it shows through and is no neighbour, so the tint
     * covers the glass to its edge. The picture counts from this much difference from the page's
     * surface (0–1; below it, it is a neighbour's colour reaching in), and in full from `underFull`.
     */
    under: number;
    underFull: number;
    /** How far the rim's edge looks: this × the glass's height, between `reachMin` and `reachMax` px. */
    reach: number;
    reachMin: number;
    reachMax: number;
    /** What a point gathers along its look: shares from its near part, from further out and from its far end. */
    near: number;
    mid: number;
    far: number;
    /** The rim light's far side: its brightness (× the lit side's), and how much of the surroundings' colour it takes (0 = always white). */
    bounce: number;
    tint: number;
    /**
     * A new picture of the surroundings does not take the old one's place at once: the rim goes
     * over to it in this long (ms), slowly out of the old colours and slowly into the new ones, as
     * a breath (0 = at once). The two pictures are mixed into the one the glass reads, a few
     * thousand texels: the glass itself reads no more than before. A picture that shows what the
     * last one showed starts nothing.
     */
    fade: number;
};
/**
 * The same light on a small control: a single icon, or a label of about five letters (up to
 * roughly twice as wide as it is tall, as in GOOEY). In between the two sets are blended. The
 * light stays close to the press there, comes up slower and holds until the surface is half open.
 */
export declare const GLOW_SMALL: typeof GLOW;
/**
 * The light of a glass lit once by itself and briefly (`light(view, { brief: true })`): the Tabs
 * lens as it lands, a Slide to Confirm thumb that has ended in success. It peaks at once, holds
 * barely and fades fast; these replace GLOW's timing for that one light, whatever the glass's size.
 */
export declare const GLOW_BRIEF: {
    hold: number;
    riseSpeed: number;
    fadeSpeed: number;
    spreadSpeed: number;
};
/** The light on a morphing control (Popover): GLOW's, staying longer and adding up a little further. */
export declare const MORPH_GLOW: typeof GLOW;
export declare const MORPH_GLOW_SMALL: typeof GLOW;
/**
 * LIGHT, the light every glass takes under a press and the only one a surface takes (the rule is
 * above GLOW): glass lit from within, beginning where the press landed. A press (any
 * pointer, or Space / Enter on the focused control) brings it up, and it stays at that point of
 * the glass for as long as the press is held, wherever the pointer goes; let go, it sinks back.
 * It follows nothing, and a pointer that only rests on the glass lights nothing. It is white laid over the
 * glass: strongest at that point, falling off evenly to nothing at its radius, and it never
 * leaves the glass. Every glass takes it: the kit's controls, and a surface that opens
 * (GlassPopup), on top of its own light (GLOW). A lens that says `pointerLight: false` does not,
 * and `on: false` turns it off everywhere. The light and its numbers are those of Glass HQ's liquid-glass 0.0.2 (MIT,
 * https://github.com/Glass-HQ/liquid-glass). Read on every frame: do not tune them casually.
 */
export declare const LIGHT: {
    on: boolean;
    /** How white the glass is under the pointer at full light (0–1): on a light page, and on a dark one. */
    strength: number;
    strengthDark: number;
    /** How much of the full light a press brings. */
    press: number;
    /** The light's radius: `size ×` the glass's longer side, between `sizeMin` and `sizeMax` px. */
    size: number;
    sizeMin: number;
    sizeMax: number;
    /** A press comes up in about `rise` seconds, overshooting a little (`riseBounce`: 0 = none), and sinks back in `fade` seconds, without bounce. */
    rise: number;
    riseBounce: number;
    fade: number;
};
/** Every spring the kit uses. Hover width/height bounce out of phase: the glass wobbles like a drop. */
export declare const SPRINGS: {
    readonly press: {
        readonly omega: 16;
        readonly zeta: 0.6;
    };
    readonly hoverX: {
        readonly omega: 17;
        readonly zeta: 0.42;
    };
    readonly hoverY: {
        readonly omega: 12;
        readonly zeta: 0.34;
    };
    /** A droplet separating from the body: slow, one small overshoot. */
    readonly dropletOut: {
        readonly omega: 5;
        readonly zeta: 0.72;
    };
    /** The droplet melting back in (pointer leaves or presses). */
    readonly dropletIn: {
        readonly omega: 13;
        readonly zeta: 0.7;
    };
    /** A row of droplets budding off (BUD): the body pulling back, a droplet on its way out, and all of it going back in. */
    readonly budBody: {
        readonly omega: 9;
        readonly zeta: 0.6;
    };
    readonly budOut: {
        readonly omega: 10.8;
        readonly zeta: 0.75;
    };
    readonly budIn: {
        readonly omega: 31.46;
        readonly zeta: 1;
    };
    /** A lens sliding to the newly selected option. */
    readonly slide: {
        readonly omega: 14;
        readonly zeta: 0.75;
    };
    /** A dragged lens following the finger. */
    readonly drag: {
        readonly omega: 40;
        readonly zeta: 0.999;
    };
};
/**
 * Glass that a held pointer pulls after itself: press it, drag away, and it follows a little way
 * through a rubber band, stretches along the pull and thins across it, then swings back like gel
 * when let go. It is for buttons: the engine does it for glass whose view says `pull: true`
 * (GlassLayer does, so Button, Action Button and Button Group; `pull={false}` there keeps one in
 * its place), the innermost one under the press, by moving and stretching its host (CSS
 * `translate` and `scale`, content included). The control of a surface that opens (GlassPopup:
 * Select, Dropdown Menu, Popover, Menu) is a button too while it is shut, and opens when the press
 * is let go on it. No other glass is pulled, and `on: false` here turns it off everywhere. The motion and its numbers are those of Glass HQ's liquid-glass 0.0.2 (MIT,
 * https://github.com/Glass-HQ/liquid-glass). Read on every frame: do not tune them casually.
 */
export declare const PULL: {
    on: boolean;
    /**
     * Glass whose longer side is at most this (px) is small: it follows the pointer from the point
     * it was pressed at. Larger glass moves only once the pointer is past its edge, by how far past.
     */
    smallUntil: number;
    /** The furthest the pull moves small glass, px: `smallReach + smallReachPerPx × its longer side`. */
    smallReach: number;
    smallReachPerPx: number;
    /** The same for larger glass, `reachMax` at most. */
    reach: number;
    reachPerPx: number;
    reachMax: number;
    /** How fast the band stiffens: 0.55 is a scroll view's. */
    resistance: number;
    /** Following the pointer takes `follow + followPerPx × the longer side` seconds, without bounce (larger glass is heavier). */
    follow: number;
    followPerPx: number;
    /** Let go: back to rest in about `release` seconds, overshooting like gel (`releaseBounce`: 0 = none, towards 1 = more). */
    release: number;
    releaseBounce: number;
    /**
     * The stretch along one axis: `stretch × the pull ÷ the glass's size that way`, plus
     * `stretchPerSpeed ×` the pull's own speed and `stretchPerDrift ×` the speed the glass's place
     * on the page moves at (px/s). Small glass stretches by `smallStretchMax` at most, larger by
     * `stretchMax`. Across, the glass thins by the square root of the stretch.
     */
    stretch: number;
    stretchPerSpeed: number;
    stretchPerDrift: number;
    smallStretchMax: number;
    stretchMax: number;
    /** The drift speed is smoothed in at this rate while held, and dies out at `driftOut` (per second). */
    driftIn: number;
    driftOut: number;
};
/**
 * Cohesion: the glass of two buttons that come near each other melts into one body, as two drops
 * of liquid do. Within reach the sides that face each other lean out, nearer still a bridge forms
 * between them, and it thins and lets go as they part, whatever brings them together: a pull, a
 * swell, the layout. It is for buttons: the engine does it for glass whose view says
 * `button: true` (GlassLayer's, so Button, Action Button and Button Group). A surface (a card, a
 * menu, a lens) never melts, and a button never melts into glass it sits inside. Each canvas
 * draws its own side of the bridge, up to the line where the two glasses are as near, and across
 * the bridge they share their looks (bevel, bend, tint, shadow), so the line does not show (one
 * over the other, each casts its own shadow whole instead: the upper one's falls across the line). Joined,
 * the light of a press on one runs on into the other (`light` says how much of it), as far as it
 * reaches (GLOW and LIGHT, measured from where the press landed). The shape is a smooth union of
 * the glasses' distance fields, the fusion of Liquid Glass Studio (MIT,
 * https://github.com/iyinchao/liquid-glass-studio). `on: false` turns it off everywhere. Read on
 * every frame: do not tune them casually.
 */
export declare const COHESION: {
    on: boolean;
    /**
     * How soft the bridge is: `reach ×` the shorter glass's height, between `reachMin` and
     * `reachMax` px. Two glasses begin to melt once the gap between them is under this (it eases in
     * until the gap is half of it), and join into one once the gap is under half of it.
     */
    reach: number;
    reachMin: number;
    reachMax: number;
    /**
     * How much of the light of a press on one glass runs on into a glass it has melted into, once
     * the bridge between them has some body (0 = none: each keeps its own light; 1 = all of it, as
     * one body). Short of that, the light crosses only where the two meet.
     */
    light: number;
    /** That light fades as it goes into the other glass, as a reflection would: it is down to a third this far from where the two meet (× that glass's half height). */
    lightFade: number;
};
/** The bridge's softness between glass of this height (px) and glass as tall or taller (COHESION); 0 while it is off. */
export declare function cohesionSoftness(height: number, config?: {
    on: boolean;
    /**
     * How soft the bridge is: `reach ×` the shorter glass's height, between `reachMin` and
     * `reachMax` px. Two glasses begin to melt once the gap between them is under this (it eases in
     * until the gap is half of it), and join into one once the gap is under half of it.
     */
    reach: number;
    reachMin: number;
    reachMax: number;
    /**
     * How much of the light of a press on one glass runs on into a glass it has melted into, once
     * the bridge between them has some body (0 = none: each keeps its own light; 1 = all of it, as
     * one body). Short of that, the light crosses only where the two meet.
     */
    light: number;
    /** That light fades as it goes into the other glass, as a reflection would: it is down to a third this far from where the two meet (× that glass's half height). */
    lightFade: number;
}): number;
/**
 * Budding: a row of droplets let out of a body's end as one chain (GlassLayer with more than one
 * `data-glass-drop`; GlassSearch's layers). The body pulls back, and its end leaves the first
 * droplet behind where that one belongs: it swells there and pinches off. The others come out
 * of the first one's far side as one small string, and grow as they spread to their places,
 * letting go of each other on the way. Going back in is one quick motion (SPRINGS.budIn). Each
 * droplet's own element rides with it (GlassLayer writes where it is and how far out). These
 * values are the look: do not tune them casually.
 */
export declare const BUD: {
    /**
     * The body has pulled back for this long (seconds) before the first droplet shows. The others
     * follow it together, `lead` later, each of them `stagger` after the one before: the first is
     * out and free of the body while the rest are still a small cluster at its end.
     */
    wait: number;
    lead: number;
    stagger: number;
    /** Where the others start from: this share of the way from the first droplet's place to their own (0 = all out of the first, 1 = each in its place). */
    from: number;
    /** A droplet's size as it comes out (× its own). It is full size this far along its way (0–1), each one after the first that much later. */
    seed: number;
    grown: number;
    grownStep: number;
    /** The furthest a droplet swings past its place (× its way there). The canvas keeps room for it. */
    overshoot: number;
    /** The bridge between a droplet and what it buds from: its softness at most, × the glass's height at rest. */
    softness: number;
};
/**
 * Presses the kit sends itself: GlassPopup keeps a press that would open its surface and hands it
 * on when it is let go. Such a press is no pointer holding the glass: nothing is pulled or lit by
 * it, and no release follows it. Whoever dispatches one adds it here first.
 */
export declare const HANDED_ON: WeakSet<Event>;
/**
 * The kit's two tempos. `default`: every motion at the time it was made with. `quick`: the same
 * motions in less time, after Emil Kowalski's rules for interface motion: a list or a menu that opens
 * is in place within 2% by 250 ms and gone by 200 (closing a little faster than opening), a
 * disclosure by 300, a label that changes by 250. Only the time changes, never the shape. The page's tempo is `setGlassTempo`'s
 * (it also marks <html data-glass-tempo>); a component's `tempo` prop overrides it for that one.
 */
export type GlassTempo = 'default' | 'quick';
/** What `quick` plays the motions at. Popups: × their pace. Menu: its spring times (seconds). */
export declare const QUICK: {
    /** The stretch (Select, Dropdown Menu): 2.12 × as fast opening (in place by 250 ms), 1.12 × closing (gone by 200 ms). */
    stretch: {
        open: number;
        close: number;
    };
    /** The morph (Popover, Dropdown Menu `over`): the way down included, in place by 250 ms; back in by 200 ms. */
    morph: {
        open: number;
        close: number;
    };
    /** The growing menu (Menu): MENU.open and MENU.close in place of Glass HQ's 0.42 and 0.32. */
    menu: {
        open: number;
        close: number;
    };
};
/** The page's tempo. */
export declare const glassTempo: () => GlassTempo;
/** Sets the page's tempo, for every component that has no `tempo` of its own. */
export declare function setGlassTempo(tempo: GlassTempo): void;
/** Told whenever the page's tempo changes (for React: useGlassTempo in glass-layer.tsx). */
export declare function onGlassTempo(listener: () => void): () => undefined;
/** A component's tempo: its own `tempo` prop, else the page's. */
export declare const tempoOf: (own?: GlassTempo) => GlassTempo;
/**
 * The CSS times `quick` changes, as custom properties: a label or an icon that changes (GlassSwap,
 * Action Button's letters, a popup control's label). The nearest `data-glass-tempo` decides, so a
 * component's own `tempo` wins over the page's.
 */
export declare const TEMPO_CSS = "[data-glass-tempo=quick]{--glass-swap-time:.25s;--glass-swap-ease:cubic-bezier(0.23,1,0.32,1);--glass-letter-time:.25s;--glass-letter-ease:cubic-bezier(0.23,1,0.32,1)}\n[data-glass-tempo=default]{--glass-swap-time:.38s;--glass-swap-ease:cubic-bezier(.2,.8,.2,1);--glass-letter-time:.4s;--glass-letter-ease:ease-out}";
/** A rubber band: a short pull follows almost one to one, a long one nears `limit` and never reaches it. */
export declare function rubberBand(offset: number, limit: number, resistance?: number): number;
/**
 * The gooey popup: a surface (a list, a menu, a popover) that swells out of its anchor as one
 * body of glass, holds on by a neck that thins and snaps, and plays the same motion backwards to
 * close. Used by GlassPopup (`glass-popup.tsx`). These values are the look: do not tune them casually.
 */
export declare const GOOEY: {
    /** How heavy the two halves are. Heavier glass is thrown less by a jolt and swings back slower. */
    weight: number;
    /** The panel opening: speed, and damping (below 1 it overshoots as it lands). */
    openSpeed: number;
    openDamping: number;
    /** Closing replays the opening backwards, at closeSpeed / openSpeed × its pace (equal = the same pace). */
    closeSpeed: number;
    /** The panel lets go of the trigger once it is this far open (0–1). */
    detachAt: number;
    /** How fast the neck thins once it lets go (lower = a slower snap). */
    snapSpeed: number;
    /** Bridge softness in px at full strength, and how far the panel leans back towards the trigger. */
    neckSoftness: number;
    neckPull: number;
    /** The jolt when the neck snaps: its strength, how fast it swings, how soon it dies out (higher = sooner). */
    kick: number;
    recoilSpeed: number;
    recoilDamping: number;
    /** How far each half is thrown by a jolt, and how far the trigger sags while attached (px). */
    triggerJolt: number;
    panelJolt: number;
    triggerSag: number;
    /** The list: how far open the panel is when the first option appears (0–1), the delay between options and each one's fade (seconds). */
    itemsAt: number;
    itemsGap: number;
    itemsFade: number;
    /**
     * Small controls only: a single icon, or a label of about five letters (up to roughly twice as
     * wide as they are tall). The bridge is as wide as the whole control there, so it gets its own
     * softness in px (in place of neckSoftness), a fade of that softness towards the control's far
     * edge (0–1, and how far in it recovers, × the height) and a neck no thinner than this × the
     * height, at first and once it has gathered. Wider controls keep the values above.
     */
    smallNeckSoftness: number;
    smallEdgeFade: number;
    smallEdgeReach: number;
    smallNeck: number;
    smallNeckWide: number;
};
/**
 * The morphing popup: a control that becomes its surface. The surface (Card's glass, as in the
 * gooey popup) comes out over the control itself: round all the way, a little past its own box,
 * then settled, while the control lets go of its label and its glass gives way to the card. The
 * surface's content comes into focus inside it as it grows. Closing is a calmer motion of its
 * own: the content goes first and the surface slides back into the control, slowing as it lands. Used by GlassPopup with `opening: 'morph'` (`glass-popup.tsx`). These values are the
 * look: do not tune them casually.
 */
export declare const MORPH: {
    /** The side that grows the most: its speed, and damping (below 1 it lands past the surface and comes back). */
    openSpeed: number;
    openDamping: number;
    /** The other side follows on a slower spring with more bounce. */
    crossSpeed: number;
    crossDamping: number;
    /**
     * While the first side runs ahead of the other, the glass is this much thinner across (× how
     * far ahead, 0–1); as the other catches up and passes it, as much wider.
     */
    pinch: number;
    /** Corners, frost and the content's focus follow at this speed, without a bounce. */
    calmSpeed: number;
    /** Closing replays the opening backwards, at this × its pace. */
    closePace: number;
    /** The control's label is gone once the surface is this far out (0–1). */
    labelOut: number;
    /** The content fades in with the calm follow, and is fully visible once that is this far (0–1). */
    contentFade: number;
    /** How soft the label gets as it goes, and the content as it starts (a blur, CSS px). */
    labelBlur: number;
    contentBlur: number;
    /** How much of the surface's growth the content takes: 1 = it is as small as the glass is, 0 = full size from the start, only cut to the glass. */
    zoom: number;
    /**
     * Not gooey: the surface and the control are two shapes laid over each other, with a clean
     * edge where they meet. `gooey: 1` melts them there instead, by `softness` CSS px.
     */
    gooey: number;
    softness: number;
    /** How the surface starts, in the control's middle: 0 = a circle as tall as the control, 1 = the control's own box. */
    seed: number;
    /** It stays round all the way until the calm follow is this far (0–1); its own corners come after. */
    cornersFrom: number;
    /**
     * Its weight. At the press the control is thrown down (`kick`: how hard; `throw`: how far a
     * throw of 1 carries it, CSS px) and swings back at `swingSpeed`, dying out by `swingDamping`
     * (below 1 it swings to and fro). Heavier glass is thrown less and swings slower.
     */
    weight: number;
    kick: number;
    swingSpeed: number;
    swingDamping: number;
    throw: number;
    /** The surface comes out this long after the press (seconds): the control is thrown first. */
    openDelay: number;
    /**
     * The surface's way into place: as it grows it is carried up to `drop` CSS px above its place
     * (negative: below), and comes down `dropDelay` seconds after the press on a soft spring
     * (`dropSpeed`; `dropDamping` 1 = no bounce). 0 px = it grows where it is.
     */
    drop: number;
    dropDelay: number;
    dropSpeed: number;
    dropDamping: number;
    /** Asked to close, the surface stays as it is this long (seconds) before it goes back in. */
    closeDelay: number;
    /**
     * `closeSoft: 1`: closing is a motion of its own (`0`: the opening played backwards). The
     * surface goes back into the control on one spring with no bounce (`closeSpeed`), slowing as it
     * lands, and the control stays still: it is not thrown, does not swell and does not light up. The content
     * does not wait for the glass: it is gone `closeFade` seconds after the close begins. A choice's
     * light comes into the control with the surface and narrows to `closeGlowReach` (× the control's
     * height) as it does, so it does not flood the control. `closeKick`:
     * with the opening played backwards, how much of the throw the control takes once the surface
     * is back in (× `kick`; 0 = it stays still).
     */
    closeSoft: number;
    closeSpeed: number;
    closeFade: number;
    closeGlowReach: number;
    closeKick: number;
    /** The control's own glass (clear, lit) gives way to the card's between these two points of the calm follow (0–1). */
    frostFrom: number;
    frostTo: number;
};
/**
 * The growing popup: a control whose glass becomes its menu. The control's own outline is thrown
 * towards where the menu lies (below, above or beside it) and swells into it as it goes: the edge
 * that leads runs on one spring and the size on another, on each of the two axes, so the edge on
 * the control's side is carried along behind the body before it comes back to its place, and the
 * glass lands past the menu and settles. On the way it is a pill, round all the way, and takes
 * the menu's own corners once it is there. The control's label goes at once and its clear glass gives
 * way to the card's early on; the menu's content comes into focus
 * under the glass a little larger than it is, from the edge by the control, and settles to its
 * size. Closing, every spring runs back as one: the shape shrinks into the control, box to box.
 * A close that is interrupted carries on from where it is, at the speed it has. It takes no light
 * from a press (GLOW is not used here). Used by GlassPopup with `opening: 'grow'`
 * (`glass-popup.tsx`). The opening is a native context menu's, measured frame by frame on a
 * screen recording (the box of the glass, its corners and the size of the content on every frame
 * of five openings) and played over this menu's own time; the springs below are the fits. The
 * growing shape itself, and what lies on it, came with Glass HQ's liquid-glass 0.0.2 (MIT,
 * https://github.com/Glass-HQ/liquid-glass). These values are the look: do not tune them casually.
 */
export declare const MENU: {
    /**
     * The pace of the opening, a spring's period in seconds (`open`) and its bounce: what lies on
     * the glass follows it (the label, the content, the frost, the corners). 0.94 settles in about
     * 0.59 s, as Popover's shape does.
     */
    open: number;
    openBounce: number;
    /** Closing: one spring for everything. 0.56 settles in about 0.42 s, as Popover's closing does. */
    close: number;
    closeBounce: number;
    /**
     * The shape, opening, along the way to the menu: the edge that leads (`reach`, a period in
     * seconds, and how far past the menu it lands, `reachBounce`) and the size (`size`,
     * `sizeBounce`). The size is there first and the edge lands past its place, so the whole body
     * is thrown past the menu and comes back.
     */
    reach: number;
    reachBounce: number;
    size: number;
    sizeBounce: number;
    /** The same across it: slower, and only a little past the menu. */
    reachAcross: number;
    reachAcrossBounce: number;
    sizeAcross: number;
    sizeAcrossBounce: number;
    /**
     * On the way the corners stay round: no tighter than `round` × the shape's shorter side (0.5: a
     * pill), until the pace is `roundFrom` of the way (0–1), easing to the menu's own corners by `roundUntil`.
     */
    round: number;
    roundFrom: number;
    roundUntil: number;
    /** The control's label goes between these two points of the way (0–1), softening by `labelBlur` CSS px. */
    labelFrom: number;
    labelTo: number;
    labelBlur: number;
    /** The menu's content shows between these two points, coming out of a blur of `contentBlur` CSS px (0 = none: the cheapest). */
    contentFrom: number;
    contentTo: number;
    /** Closing, the content does not wait for the glass: it is gone this long (seconds) after the close begins. */
    closeFade: number;
    contentBlur: number;
    /**
     * The content shows larger than it is by `contentZoom` (0.2: a fifth), from the edge by the
     * control, and is its own size by the end of the way; it starts to settle `contentZoomFrom` of the way along.
     */
    contentZoom: number;
    contentZoomFrom: number;
    /** The control's glass (clear, lit) gives way to the card's between these two points. */
    frostFrom: number;
    frostTo: number;
};
/** A renderer is shared per document, while its tuning belongs to each individual view. */
export declare function resolvePhysics(physics?: GlassPhysics): {
    springs: {
        readonly press: {
            readonly omega: 16;
            readonly zeta: 0.6;
        };
        readonly hoverX: {
            readonly omega: 17;
            readonly zeta: 0.42;
        };
        readonly hoverY: {
            readonly omega: 12;
            readonly zeta: 0.34;
        };
        /** A droplet separating from the body: slow, one small overshoot. */
        readonly dropletOut: {
            readonly omega: 5;
            readonly zeta: 0.72;
        };
        /** The droplet melting back in (pointer leaves or presses). */
        readonly dropletIn: {
            readonly omega: 13;
            readonly zeta: 0.7;
        };
        /** A row of droplets budding off (BUD): the body pulling back, a droplet on its way out, and all of it going back in. */
        readonly budBody: {
            readonly omega: 9;
            readonly zeta: 0.6;
        };
        readonly budOut: {
            readonly omega: 10.8;
            readonly zeta: 0.75;
        };
        readonly budIn: {
            readonly omega: 31.46;
            readonly zeta: 1;
        };
        /** A lens sliding to the newly selected option. */
        readonly slide: {
            readonly omega: 14;
            readonly zeta: 0.75;
        };
        /** A dragged lens following the finger. */
        readonly drag: {
            readonly omega: 40;
            readonly zeta: 0.999;
        };
    };
    pull: {
        on: boolean;
        /**
         * Glass whose longer side is at most this (px) is small: it follows the pointer from the point
         * it was pressed at. Larger glass moves only once the pointer is past its edge, by how far past.
         */
        smallUntil: number;
        /** The furthest the pull moves small glass, px: `smallReach + smallReachPerPx × its longer side`. */
        smallReach: number;
        smallReachPerPx: number;
        /** The same for larger glass, `reachMax` at most. */
        reach: number;
        reachPerPx: number;
        reachMax: number;
        /** How fast the band stiffens: 0.55 is a scroll view's. */
        resistance: number;
        /** Following the pointer takes `follow + followPerPx × the longer side` seconds, without bounce (larger glass is heavier). */
        follow: number;
        followPerPx: number;
        /** Let go: back to rest in about `release` seconds, overshooting like gel (`releaseBounce`: 0 = none, towards 1 = more). */
        release: number;
        releaseBounce: number;
        /**
         * The stretch along one axis: `stretch × the pull ÷ the glass's size that way`, plus
         * `stretchPerSpeed ×` the pull's own speed and `stretchPerDrift ×` the speed the glass's place
         * on the page moves at (px/s). Small glass stretches by `smallStretchMax` at most, larger by
         * `stretchMax`. Across, the glass thins by the square root of the stretch.
         */
        stretch: number;
        stretchPerSpeed: number;
        stretchPerDrift: number;
        smallStretchMax: number;
        stretchMax: number;
        /** The drift speed is smoothed in at this rate while held, and dies out at `driftOut` (per second). */
        driftIn: number;
        driftOut: number;
    };
    light: {
        sizeMax: number;
        on: boolean;
        /** How white the glass is under the pointer at full light (0–1): on a light page, and on a dark one. */
        strength: number;
        strengthDark: number;
        /** How much of the full light a press brings. */
        press: number;
        /** The light's radius: `size ×` the glass's longer side, between `sizeMin` and `sizeMax` px. */
        size: number;
        sizeMin: number;
        /** A press comes up in about `rise` seconds, overshooting a little (`riseBounce`: 0 = none), and sinks back in `fade` seconds, without bounce. */
        rise: number;
        riseBounce: number;
        fade: number;
    };
    mirror: {
        reachMax: number;
        underFull: number;
        /**
         * How much of a neighbour shows on the rim's line (1 at most: the line is the rim light's own,
         * as thin as the one that leans towards the cursor), and in the band that begins inside it.
         */
        line: number;
        band: number;
        /**
         * How deep that band goes: this × the glass's shorter half (or its reach, on taller glass).
         * The rim's edge looks `reach` far; the look shortens with depth and ends here, so a
         * neighbour's picture fills the band where it is near and thins out where the rim turns
         * away from it: a crescent on a round glass.
         */
        depth: number;
        /** How fast the picture fades from the rim inwards, an exponent (1 = evenly, higher = it keeps closer to the rim). */
        fall: number;
        /** How soft the picture is: the patch each point gathers, × the reach (0 = a sharp mirror). */
        soft: number;
        /** How much more than its plain difference from the surface a neighbour counts. */
        gain: number;
        /** How much a darker neighbour dims the rim (× the above; 0 = not at all). */
        dim: number;
        /**
         * Glass that lies on a picture (a photo, a coloured block) mirrors what differs from that
         * picture, not from the page: what is under it shows through and is no neighbour, so the tint
         * covers the glass to its edge. The picture counts from this much difference from the page's
         * surface (0–1; below it, it is a neighbour's colour reaching in), and in full from `underFull`.
         */
        under: number;
        /** How far the rim's edge looks: this × the glass's height, between `reachMin` and `reachMax` px. */
        reach: number;
        reachMin: number;
        /** What a point gathers along its look: shares from its near part, from further out and from its far end. */
        near: number;
        mid: number;
        far: number;
        /** The rim light's far side: its brightness (× the lit side's), and how much of the surroundings' colour it takes (0 = always white). */
        bounce: number;
        tint: number;
        /**
         * A new picture of the surroundings does not take the old one's place at once: the rim goes
         * over to it in this long (ms), slowly out of the old colours and slowly into the new ones, as
         * a breath (0 = at once). The two pictures are mixed into the one the glass reads, a few
         * thousand texels: the glass itself reads no more than before. A picture that shows what the
         * last one showed starts nothing.
         */
        fade: number;
    };
    cohesion: {
        reachMax: number;
        on: boolean;
        /**
         * How soft the bridge is: `reach ×` the shorter glass's height, between `reachMin` and
         * `reachMax` px. Two glasses begin to melt once the gap between them is under this (it eases in
         * until the gap is half of it), and join into one once the gap is under half of it.
         */
        reach: number;
        reachMin: number;
        /**
         * How much of the light of a press on one glass runs on into a glass it has melted into, once
         * the bridge between them has some body (0 = none: each keeps its own light; 1 = all of it, as
         * one body). Short of that, the light crosses only where the two meet.
         */
        light: number;
        /** That light fades as it goes into the other glass, as a reflection would: it is down to a third this far from where the two meet (× that glass's half height). */
        lightFade: number;
    };
    bud: {
        /**
         * The body has pulled back for this long (seconds) before the first droplet shows. The others
         * follow it together, `lead` later, each of them `stagger` after the one before: the first is
         * out and free of the body while the rest are still a small cluster at its end.
         */
        wait: number;
        lead: number;
        stagger: number;
        /** Where the others start from: this share of the way from the first droplet's place to their own (0 = all out of the first, 1 = each in its place). */
        from: number;
        /** A droplet's size as it comes out (× its own). It is full size this far along its way (0–1), each one after the first that much later. */
        seed: number;
        grown: number;
        grownStep: number;
        /** The furthest a droplet swings past its place (× its way there). The canvas keeps room for it. */
        overshoot: number;
        /** The bridge between a droplet and what it buds from: its softness at most, × the glass's height at rest. */
        softness: number;
    };
    glow: {
        /** One press, at the centre of the light. Presses that land before the last has faded add up, to `stack` presses at most. */
        amount: number;
        stack: number;
        /**
         * A choice made inside an open surface: this much of a press, and a light of its own size. It
         * is a wide, soft light around the choice (`selectReach` at first, `selectSpread` more as it
         * fades, both × the control's height) and it leaves as the surface starts back in.
         */
        select: number;
        selectReach: number;
        selectSpread: number;
        /** A choice's light is gone once the surface is this far back in (0–1 of the way open; higher = it leaves sooner). */
        selectLeave: number;
        /** The light's reach at first, and how much further it spreads as it fades (both × the control's height). */
        reach: number;
        spread: number;
        /** It stays for at least this long (seconds), comes up at `riseSpeed`, fades at `fadeSpeed` and spreads at `spreadSpeed` (springs: higher = faster). */
        hold: number;
        riseSpeed: number;
        fadeSpeed: number;
        spreadSpeed: number;
        /**
         * The press that opens a surface: its light grows with the surface until it covers it whole
         * (its reach ends at `cover` × the surface's diagonal). It lets go once the surface is this
         * far open (0–1) and fades at `coverFadeSpeed`: a flash, not a wash.
         */
        cover: number;
        coverUntil: number;
        coverFadeSpeed: number;
        /** How much of the light spills past an open surface's edge (0 = none). */
        halo: number;
    };
    glowSmall: {
        /** One press, at the centre of the light. Presses that land before the last has faded add up, to `stack` presses at most. */
        amount: number;
        stack: number;
        /**
         * A choice made inside an open surface: this much of a press, and a light of its own size. It
         * is a wide, soft light around the choice (`selectReach` at first, `selectSpread` more as it
         * fades, both × the control's height) and it leaves as the surface starts back in.
         */
        select: number;
        selectReach: number;
        selectSpread: number;
        /** A choice's light is gone once the surface is this far back in (0–1 of the way open; higher = it leaves sooner). */
        selectLeave: number;
        /** The light's reach at first, and how much further it spreads as it fades (both × the control's height). */
        reach: number;
        spread: number;
        /** It stays for at least this long (seconds), comes up at `riseSpeed`, fades at `fadeSpeed` and spreads at `spreadSpeed` (springs: higher = faster). */
        hold: number;
        riseSpeed: number;
        fadeSpeed: number;
        spreadSpeed: number;
        /**
         * The press that opens a surface: its light grows with the surface until it covers it whole
         * (its reach ends at `cover` × the surface's diagonal). It lets go once the surface is this
         * far open (0–1) and fades at `coverFadeSpeed`: a flash, not a wash.
         */
        cover: number;
        coverUntil: number;
        coverFadeSpeed: number;
        /** How much of the light spills past an open surface's edge (0 = none). */
        halo: number;
    };
    glowBrief: {
        hold: number;
        riseSpeed: number;
        fadeSpeed: number;
        spreadSpeed: number;
    };
};
export declare const lerp: (a: number, b: number, t: number) => number;
export declare const clamp: (v: number, a?: number, b?: number) => number;
export declare const smooth: (a: number, b: number, v: number) => number;
export declare const mixRgb: (a: Rgb, b: Rgb, t: number) => Rgb;
export declare const rgbCss: (c: Rgb) => string;
/** The colour an element sits on: the first ancestor with a painted background. */
export declare function surfaceColorOf(el: Element | null): string;
/** The lens is designed 120 units tall; every optic below is in those units. */
export declare const DESIGN_HEIGHT = 120;
/**
 * May this canvas be read? One that an image of another site was drawn into (without CORS) may not,
 * nor may any canvas it is drawn into in turn, and WebGL takes none of them. A page can draw such an
 * image at any time, so it is asked for every picture: of WebGL itself, with one pixel that stays on
 * the GPU. (Reading one back instead costs the whole canvas: 2 to 5 ms for a large one on a fast
 * computer, where this takes 0.1 in Chrome and under 1 in Safari.) Null while there is no engine.
 */
export declare let canRead: ((canvas: HTMLCanvasElement) => boolean) | null;
/**
 * Glass that needs these parts of the shader may come in later on this page (a dialog that opens, a
 * toast): its program is made ready once the page's own glass has been drawn (see `prepare` on
 * GlassEngine). A page without glass of its own makes the engine for it in an idle moment after it
 * has loaded: what arrives then need not wait for one, nor for its program.
 */
export declare function announceGlass(...parts: GlassPart[]): void;
/** A glass's canvas as this frame has it, for a picture that has the glass in it. */
export declare const settled: (canvas: HTMLCanvasElement) => HTMLCanvasElement;
/** The shared engine (created on first use, client only). `null` = no WebGL2: use the CSS look. */
export declare function getGlassEngine(): GlassEngine | null;
