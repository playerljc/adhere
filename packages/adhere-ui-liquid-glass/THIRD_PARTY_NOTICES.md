# Third-party notices

## Liquid Glass UI 4.0.7

The React components and WebGL2 engine in `src/liquid-glass/` come from
[bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass/tree/64e81488d06060c6e5d3a4625a25d8fcf31afc0b/src/components/liquid-glass)
at commit `64e81488d06060c6e5d3a4625a25d8fcf31afc0b`.
Copyright (c) 2026 Bilal Abdullah Gürşen. See [LICENSE](./LICENSE) for the MIT license.

## Additional MIT notices

The following credits and shared MIT terms accompany the distributed JavaScript and CSS.

- [Liquid Glass](https://github.com/unzoid/liquid-glass) and [Glass HQ Liquid Glass](https://github.com/Glass-HQ/liquid-glass) contribute the glass materials, optics and motion. The notices in `glass-surface.tsx` and `glass-tab-bar-motion.ts` also credit UiUi, IPR and Respring.
- [Distortion Waves 0.1.0](https://github.com/Jakubantalik/Libraries.dev/tree/2ac798e/packages/distortion-waves) supplies the model and renderer in `glass-wave-model.ts` and `glass-wave-renderer.ts`.
- [Glimm](https://glimm.dev/) supplies the page effects used by Sweep and Toast.
- [Glisse](https://github.com/0kzh/glisse) and [Liquid Glass Studio](https://github.com/iyinchao/liquid-glass-studio) contribute optics and surface fusion.
- [Arc UI Carousel](https://uiarc.dev/components/carousel), [Apple Carousel](https://chanhdai.com/components/apple-carousel) and [Apple Accordion](https://chanhdai.com/components/apple-accordion) contribute carousel and accordion styling and motion.
- The carousel uses the play and pause icons from the [Hugeicons free set](https://github.com/hugeicons/hugeicons).
- The compiled stylesheet uses [Tailwind CSS 4.3.3](https://github.com/tailwindlabs/tailwindcss/tree/v4.3.3).

```text
MIT License
Copyright (c) 2026 Glass HQ
Copyright (c) 2026 unzoid
Copyright (c) 2026 ktiays (UiUi)
Copyright (c) 2025-2026 ktiays (IPR)
Copyright (c) 2024-Present ktiays (Respring)
Copyright (c) 2026 Jakub Antalik.
Copyright (c) Noman Ijaz
Copyright (c) 2026 Kelvin Zhang
Copyright (c) 2024 Charles Yin
Copyright (c) 2026 Elia Kuratli
Copyright (c) 2026 Chánh Đại
Copyright (c) 2025 Hugeicons
Copyright (c) Tailwind Labs, Inc.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Other upstream credits

The optional UMD bundle includes [UI SDK](https://github.com/vercel-labs/ui)
(`@ui-sdk/core` and `@ui-sdk/react`, Apache-2.0). Its license accompanies the bundle in
`UI-SDK-LICENSE.txt`. The ES and CommonJS builds use these packages as external dependencies.

Liquid Glass UI credits Jakub Antalik’s [Spinning counter](https://transitions.dev/detail.html?t=spinning-counter)
for the digit motion in `glass-counter.tsx` and [Lué Studio](https://lue.studio/contact)
for the validation feedback in `glass-input.tsx`.
