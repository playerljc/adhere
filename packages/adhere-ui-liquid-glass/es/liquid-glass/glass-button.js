'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// GlassButton — a button made of liquid glass. It swells under the pointer and grows when pressed.
// A pointer that holds it and drags away pulls it after itself, stretched like gel (`pull={false}`
// keeps it in its place).
//
//   <GlassButton icon={<ArrowRight />}>Get started</GlassButton>                     // clear glass
//   <GlassButton material="tinted" className="bg-blue-500 text-white">Save</GlassButton>
//   <GlassButton asChild><Link href="/docs">Read the docs</Link></GlassButton>       // any element
//
// Clear glass bends the page behind it. Tinted glass takes its colour from the button's
// own CSS background, so you colour it with a normal class. With `asChild` the glass goes
// on your own element (a router link, an <a>) instead of a <button>.
//
// A label or an icon that changes (Save → Saved) comes in out of a blur, letter by letter for
// plain text: that is GlassSwap of glass-layer.tsx, the same change Action Button makes.
//
// The button itself is UI SDK's: return a Promise from `onClick` and it stays pending
// (no second press, announced to screen readers) until it settles. Needs @ui-sdk/core
// and @ui-sdk/react. COPY VERBATIM. MIT.
import { useGlassTokens } from "../theme/context.js";
import { DirectionScope, useDirection } from "../theme/direction.js";
import { useIntl } from "../intl.js";
import { sizeSuffix } from "../theme/formSizes.js";
import { Button } from '@ui-sdk/react/button';
import { Children, cloneElement } from 'react';
import { GlassLayer, GlassSwap } from "./glass-layer.js";
import { DEFAULT_SURFACE, useGlassSurface } from "./glass-surface.js";
const sizes = {
    sm: 'h-8 gap-1.5 px-4 text-[13px] [&_svg]:size-3.5',
    md: 'h-10 gap-2 px-5 text-sm [&_svg]:size-4',
    lg: 'h-12 gap-2 px-6 text-[15px] [&_svg]:size-[18px]',
    xl: 'h-16 gap-2.5 px-8 text-lg [&_svg]:size-5',
};
// The look before the glass draws (first paint, and the permanent look without WebGL2).
const fallback = {
    // Text follows the glass's own tone once it draws, so it reads on any backdrop.
    clear: 'border border-black/10 bg-white/60 text-neutral-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900',
    tinted: '',
};
export function GlassButton({ children, material: ownMaterial, surface, size = 'md', icon, iconPosition = 'end', tint, pull: ownPull, asChild = false, tempo, className = '', type = 'button', style, ...rest }) {
    const Intl = useIntl();
    const tokens = useGlassTokens('GlassButton');
    const child = asChild ? Children.only(children) : null;
    const { dir } = useDirection(rest.dir ?? child?.props.dir);
    const material = ownMaterial ?? tokens.glassMaterial ?? 'clear';
    const pull = ownPull ?? tokens.pull ?? true;
    // A pill unless you bring your own corners: any `rounded-*` class replaces `rounded-full`
    // (the stylesheet's order, not the class order, would otherwise decide which one wins).
    const own = asChild ? `${Children.only(children).props.className ?? ''} ${className}` : className;
    const corners = /(^|\s)!?rounded-/.test(own) ? '' : 'rounded-full';
    const classes = `inline-flex shrink-0 cursor-pointer items-center justify-center ${corners} font-semibold whitespace-nowrap select-none outline-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 aria-disabled:opacity-40 [&_svg]:shrink-0 ${sizes[size]} ${fallback[material]}`;
    // (A tint of yours, how much or its colour, is that of `liquid`.)
    const glass = useGlassSurface(surface, tokens.glassSurface ?? (tint === undefined && tokens.glassTint === undefined && !own.includes('--glass-tint') ? DEFAULT_SURFACE : 'liquid'));
    const suffix = sizeSuffix[size];
    // Keep the utility classes in control until a dimension is actually customized.
    const dims = tokens.dimensionOverrides;
    const themed = {
        height: tokens.cssLength(dims?.[`height${suffix}`]
            ?? (size === 'sm' ? tokens.controlHeightSM : size === 'lg' ? tokens.controlHeightLG : undefined)
            ?? tokens.controlHeight),
        borderRadius: corners ? tokens.cssLength(tokens.borderRadius) : undefined,
        gap: tokens.cssLength(tokens.iconGap ?? dims?.[`gap${suffix}`]),
        paddingInline: tokens.cssLength(dims?.[`padding${suffix}`]),
        ...(material === 'tinted' && !/(^|\s)!?bg-/.test(own) ? { backgroundColor: tokens.tintedBg ?? tokens.colorPrimary, color: tokens.colorTextLightSolid } : {}),
    };
    // The glass layer must be the host's first child.
    const content = (label) => (_jsxs(DirectionScope, { dir: rest.dir ?? child?.props.dir, children: [_jsx(GlassLayer, { glassTokens: tokens, material: material, surface: glass, tint: tint, pull: pull }), icon && iconPosition === 'start' && _jsx(GlassSwap, { children: icon }), _jsx(GlassSwap, { children: label }), icon && iconPosition === 'end' && _jsx(GlassSwap, { children: icon })] }));
    if (child) {
        return cloneElement(child, { "data-adhere-liquid-glass": "", ...tokens.attributes, ...rest, dir: rest.dir ?? child.props.dir ?? dir, style: { ...themed, ...child.props.style, ...style }, 'data-glass-host': '', 'data-glass-tempo': tempo ?? tokens.glassTempo, className: `${classes} ${child.props.className ?? ''} ${className}` }, content(child.props.children));
    }
    return (_jsx(Button, { "data-adhere-liquid-glass": '', ...tokens.attributes, pendingAnnouncement: Intl.get('loading'), "data-glass-host": "", "data-glass-tempo": tempo ?? tokens.glassTempo, style: { ...themed, ...style }, type: type, className: `${classes} ${className}`, ...rest, dir: rest.dir ?? dir, children: content(children) }));
}
export default GlassButton;
