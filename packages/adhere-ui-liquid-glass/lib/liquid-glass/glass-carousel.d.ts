import { Carousel, CarouselIndicatorGroup, CarouselItem, CarouselPlayToggle, CarouselPrevious, CarouselViewport, createCarouselController, type CarouselItemState } from '@ui-sdk/react/carousel';
import { type ComponentProps, type ReactNode } from 'react';
import { type GlassMaterial } from "./glass-layer.js";
export { createCarouselController };
/** The look, in numbers (Arc UI's Carousel). */
export declare const CAROUSEL: {
    /** A slide one whole step from the middle: its scale and its opacity. Further ones stay there. */
    scale: number;
    dim: number;
    /** A dot and the current one's bar: their width (px), and how long and on what curve one becomes the other (Chánh Đại's Apple Carousel). */
    dot: number;
    bar: number;
    /** The same where the controls are 32 px and not 48: under a carousel too narrow for the row at 48 px, and beside a vertical one shorter than `narrow` (px). */
    small: {
        dot: number;
        bar: number;
    };
    narrow: number;
    /** A vertical carousel narrower than this (px) has the 32 px controls too: they stand on its two sides, and at 48 px would leave the column of slides too little of a phone's width. */
    slim: number;
    /** How many frames ahead the glass on the ends draws the slides under a finger, whose scroll the browser shows before a frame of ours can. */
    lead: number;
    morph: string;
    /** A press that moves less than this (px) is a tap: on a neighbour, it brings that slide to the middle. */
    slop: number;
    /** The ends of the window, where the slides blur and fade: how wide each is, the blur at the very edge (px), and in how many layers it gets there. (`fade` on GlassCarouselSlides takes the first two in an object; tried out in /carousel-lab.) */
    edge: string;
    blur: number;
    layers: number;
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
    bend: {
        push: number;
        reach: number;
        swell: number;
        swellReach: number;
        bow: number;
        depth: number;
        split: number;
    };
    /** How long the slides go on being read after the last time they were seen to move (ms): a spring's slow end falls within it. */
    watch: number;
    /**
     * How softly the row comes to a slide it was sent to (a dot, a neighbour tapped, an arrow key,
     * the rotation): a critically damped spring of this many rad/s, which is the step of HorizonX's
     * Glass Edge Slider, read off its running preview on 2026-12-10 (the place it hands its shader,
     * frame by frame over three steps: 5.0 fits it to 0.0004 of a card). UI SDK's own spring to a
     * slide is 18.5 (a response of 0.34 s) and is not ours to set, so the row is only shown gliding: see GlassCarouselSlides.
     * A drag let go keeps UI SDK's spring.
     */
    glide: number;
    /**
     * How the play button and the pill of dots arrive, the first time the carousel is seen: one
     * body, from `rise` px below, on `spring`; once that has `part` of its way left (0–1), the
     * button buds off the pill's end. That part is GlassSearch's, to the number: the
     * engine's BUD and SPRINGS.bud*, and how the icon comes with the droplet (`icon`: it begins
     * when the droplet is `from` of the way out and is all there at `to`, fading up, growing from
     * `scale` × its size and clearing out of `blur` px).
     */
    arrive: {
        rise: number;
        spring: {
            omega: number;
            zeta: number;
        };
        part: number;
        icon: {
            from: number;
            to: number;
            scale: number;
            blur: number;
        };
    };
};
export type GlassCarouselProps = {
    children?: ReactNode;
    className?: string;
    /**
     * A slide's width, as a CSS length (default `min(72cqw, 308px)`; `cqw` is a share of the
     * carousel's width). In a vertical carousel it is a slide's height (default `min(60cqh, 308px)`;
     * `cqh` is a share of the carousel's height).
     */
    slideSize?: string;
    /** How tall a vertical carousel is, as a CSS length (default `32rem`; `100%` fills what it is in). A horizontal one is as tall as its slides. */
    height?: string;
} & Omit<ComponentProps<typeof Carousel>, 'children' | 'className' | 'render' | 'align' | 'slidesPerPage'>;
export type GlassCarouselSlidesProps = {
    children?: ReactNode;
    /** The window onto the slides (its corners: `rounded-[20px]` by default). */
    className?: string;
    /** The row of slides inside it (the gap between two: `gap-4` by default). */
    contentClassName?: string;
    /**
     * The slides go out of focus and fade away at the window's two ends (default false: a slide
     * is cut off where the window ends). `true` is the kit's ends; an object changes how wide an end is (`edge`, a CSS length: `cqw` is a share
     * of the carousel's own width) and how blurred a slide is at the very edge (`blur`, px; 0: the
     * ends only fade).
     */
    fade?: boolean | {
        edge?: string;
        blur?: number;
    };
    /**
     * Thick glass on the window's two ends, which bends the slides that pass under it; the blur and
     * the fade lie over it (default false). `true` is the kit's glass (`CAROUSEL.bend`); an object
     * changes some of its numbers.
     */
    bend?: boolean | Partial<typeof CAROUSEL.bend>;
} & Omit<ComponentProps<typeof CarouselViewport>, 'children' | 'className' | 'render'>;
export type GlassCarouselItemProps = {
    /** What the slide shows, or a function of its state: its `index`, whether it is `active` (the current one) and `inView`. */
    children?: ReactNode | ((state: CarouselItemState) => ReactNode);
    className?: string;
} & Omit<ComponentProps<typeof CarouselItem>, 'children' | 'className' | 'render'>;
export type GlassCarouselControlsProps = {
    /** The controls, when you write them yourself. Left out: play (when the carousel has an `interval`), the dots, previous and next. */
    children?: ReactNode;
    className?: string;
} & Omit<ComponentProps<'div'>, 'children' | 'className'>;
type Disc = {
    className?: string;
    /** The button's glass: `clear` bends the page behind it, `tinted` takes its colour from your `bg-*` class (default `clear`). */
    material?: GlassMaterial;
    /** Clear glass: how much tint covers the page behind it (0–1). */
    tint?: number;
};
export type GlassCarouselIndicatorsProps = Disc & {
    /** How many slides there are, for the first paint on the server: the carousel knows only once it has measured them. */
    count?: number;
    /** Names a slide's dot for screen readers (default `Slide 1`, `Slide 2`…). */
    label?: (slide: number) => string;
} & Omit<ComponentProps<typeof CarouselIndicatorGroup>, 'children' | 'className' | 'render'>;
export type GlassCarouselStepProps = Disc & {
    children?: ReactNode;
} & Omit<ComponentProps<typeof CarouselPrevious>, 'children' | 'className' | 'render'>;
export type GlassCarouselPlayProps = Disc & {
    /** What the button is called while the carousel stands still and while it turns (default `Start slide rotation`, `Pause slide rotation`). */
    labels?: {
        play: string;
        pause: string;
    };
} & Omit<ComponentProps<typeof CarouselPlayToggle>, 'children' | 'className' | 'render'>;
export declare function GlassCarousel({ children, className, orientation, slideSize, height, controller, style, ...rest }: GlassCarouselProps): import("react").JSX.Element;
export declare function GlassCarouselSlides({ children, className, contentClassName, fade: ownFade, bend: ownBend, ...rest }: GlassCarouselSlidesProps): import("react").JSX.Element;
/** One slide. What it shows is its children, held in the one face that shrinks and dims. */
export declare function GlassCarouselItem({ children, className, ...rest }: GlassCarouselItemProps): import("react").JSX.Element;
export declare function GlassCarouselControls({ children, className, ...rest }: GlassCarouselControlsProps): import("react").JSX.Element;
/**
 * The pill of dots, one for each slide: a tablist with one tab stop, arrows between the dots, Home
 * and End for the ends. The pill is the glass of the buttons beside it, as a surface: it does not
 * swell, and a dot pressed in it lights the glass around it. The dots take the glass's own tone.
 */
export declare function GlassCarouselIndicators({ className, material: ownMaterial, tint, count, label, ...rest }: GlassCarouselIndicatorsProps): import("react").JSX.Element;
/** Starts and stops the carousel turning by itself. Its icon changes as every glass button's does (GlassSwap). */
export declare function GlassCarouselPlay({ className, material, tint, labels, ...rest }: GlassCarouselPlayProps): import("react").JSX.Element;
/** Shows the slide before (the one above, in a vertical carousel, where its arrow points up). At the first one it stays focusable and does nothing, unless the carousel loops. `children` replaces the icon. */
export declare function GlassCarouselPrevious({ children, className, material, tint, ...rest }: GlassCarouselStepProps): import("react").JSX.Element;
/** Shows the slide after (the one below, in a vertical carousel, where its arrow points down). At the last one it stays focusable and does nothing, unless the carousel loops. `children` replaces the icon. */
export declare function GlassCarouselNext({ children, className, material, tint, ...rest }: GlassCarouselStepProps): import("react").JSX.Element;
export default GlassCarousel;
