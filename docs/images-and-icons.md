# Images and icons

Content images use `Image` or `Picture` from `astro:assets`. Icons use local SVGs imported as Astro components. These approaches produce static HTML, with no browser JavaScript or additional library.

## Locations and names

| Use                                                         | Location                              | Usage                              |
| ----------------------------------------------------------- | ------------------------------------- | ---------------------------------- |
| Site photos, illustrations, logos                           | `src/assets/images/`                  | Import from `@/assets/images/…`    |
| Reusable interface icons                                    | `src/assets/icons/`                   | SVG import from `@/assets/icons/…` |
| Favicon, downloadable files, social images with stable URLs | `public/`; images in `public/images/` | Public URL, no import              |

Create these folders when adding the first useful file. The boilerplate provides only `public/favicon.svg`; the other visuals mentioned in the examples must be supplied. Media specific to a piece of content may stay alongside that content, with a relative import. Styles stay in the component family that uses them.

Name files in lowercase **kebab-case**, without spaces or accents: `atelier-equipe.jpg`, `logo-atelier.svg`, `arrow-up-right.svg`. Describe the subject or shape rather than its current position (`image-1`, `gauche`). Add a suffix only for an actual variant: `atelier-equipe-portrait.jpg`. SVG component imports use PascalCase names: `ArrowUpRight`.

Keep one source per visual and let Astro generate derived sizes and formats. Prepare a source of sufficient quality for the largest displayed size and its target pixel density, without artificial upscaling. Exclude working exports and unused duplicates; keep required credits and licenses alongside the relevant files.

Files in `public/` are copied as-is: optimize them before adding them. Build their URLs with `import.meta.env.BASE_URL`, as with the layout's favicon, to respect a possible base path. See the [Astro image guide](https://docs.astro.build/en/guides/images/#where-to-store-images).

## Content images

### Default image

Import the local image and pass the imported object to `src`. Intrinsic dimensions come from the file; here, `width` sets the output width, while the existing reset allows the image to shrink within its container.

```astro
---
import { Image } from 'astro:assets';
import equipe from '@/assets/images/atelier-equipe.jpg';
---

<Image
  src={equipe}
  alt="The team gathered around the worktable"
  width={1200}
  widths={[480, 800, 1200]}
  sizes="(min-width: 75rem) 75rem, 100vw"
  format="webp"
/>
```

Adapt `widths` and `sizes` to the actual width occupied, gutters and page columns. The example assumes a full-width image capped at 1200 px. For a small, fixed-size visual, prefer `width` and `densities={[1, 2]}`; `densities` and `widths` are alternative strategies. Keep a small set of useful sizes to limit the variants produced at build time.

The project keeps positioning and cropping in its layered CSS. The examples use the default `layout="none"` behavior and define responsive candidates with `widths` / `sizes`. If a use case requires Astro's automatic layouts, define their styles in the project's layers and keep `image.responsiveStyles` disabled. See the [responsive styles configuration](https://docs.astro.build/en/reference/configuration-reference/#imageresponsivestyles).

### Multiple formats with Picture

Use `Picture` when the same image needs to offer multiple encodings. Choose formats after comparing file size and rendering; WebP is sufficient by default, while AVIF is an option for visuals that benefit from it. Keep SVG for vector illustrations and logos; preserve transparency where needed.

```astro
---
import { Picture } from 'astro:assets';
import equipe from '@/assets/images/atelier-equipe.jpg';
---

<Picture
  src={equipe}
  alt="The team gathered around the worktable"
  formats={['avif', 'webp']}
  fallbackFormat="jpg"
  width={1200}
  widths={[480, 800, 1200]}
  sizes="(min-width: 75rem) 75rem, 100vw"
/>
```

`class` targets the inner `<img>`; use `pictureAttributes={{ class: '…' }}` for the `<picture>`. This component offers formats of the same visual: different crops for different screens require a dedicated `<picture>` composition. Options are detailed in the [`astro:assets` reference](https://docs.astro.build/en/reference/modules/astro-assets/).

### Loading, dimensions and cropping

- Keep the default lazy loading for images below the fold. Add `priority` to the main above-the-fold image likely to be the LCP; avoid applying it to an entire gallery. This option applies `loading="eager"`, `decoding="sync"` and `fetchpriority="high"`.
- Keep the generated `width` and `height` attributes to reserve space before loading. For a native `<img>` or remote source, provide dimensions consistent with the file's aspect ratio.
- Reserve CSS background images for decoration. A visual that conveys information belongs in HTML with a text alternative.
- Use [Frame](../src/components/compositions/frame/README.md) with `Image`, which renders a direct `<img>`. Its current contract crops only its direct `<img>` and `<video>` children: `Picture` requires block-specific styles, or a documented and tested extension to Frame.
- Check the subject after cropping. Set `object-position` in the block's CSS if centering cuts off useful information.

### Remote sources and public files

Remote images to be optimized must come from origins explicitly allowed with `image.remotePatterns` or `image.domains` in `astro.config.mjs`. Limit patterns to the necessary protocol, domain and path. Prefer dimensions supplied by the CMS; reserve `inferSize` for allowed origins whose dimensions are unknown. Validate external URLs and metadata before use. Remote optimization adds network access at build time; do not use third-party services for the boilerplate examples.

A native `<img>` suits an already prepared public file or a URL already optimized by an image service. Provide `alt`, `width`, `height` and appropriate loading attributes. Social images keep an absolute URL built from the project's actual domain; follow the [BaseLayout](../src/layouts/base/README.md) metadata contract.

## SVG icons

### Source and styling

Use a consistent visual family per project: the same grid, stroke weight and line caps. Add only the icons in use, respecting their license. Logos retain their brand colors and belong with images.

Each interface SVG keeps its `viewBox` and uses `currentColor` for strokes or monochrome fills. Remove fixed export dimensions, editor metadata and unnecessary embedded styles. Keep sources free of scripts, event handler attributes and external resources; review third-party SVGs before integration. Define the accessible name at the point of use rather than in a generic embedded `<title>`. Prefer paths without IDs; if masks or gradients require them, ensure unique IDs for each instance in the rendered HTML.

Import the SVG directly as a component, with an explicit relative size. `currentColor` inherits the parent text color, and therefore its semantic tokens and theme. For a recurring customizable size, define a token on the relevant block's root. The reset displays SVGs as blocks: alignment within a line of text must be defined in the component's layered CSS; existing buttons already have flex alignment.

```astro
---
import ArrowUpRight from '@/assets/icons/arrow-up-right.svg';
import { LinkButton } from '@/components/ui/button';
---

<LinkButton href="/contact">
  Contact us
  <ArrowUpRight width="1em" height="1em" aria-hidden="true" focusable="false" />
</LinkButton>
```

[Astro's native SVG import](https://docs.astro.build/en/guides/images/#svg-components) is sufficient for this use. Keep imports explicit; a dynamic registry or generic `Icon` component is justified only when a shared need arises. SVGs from untrusted external content must not be injected with `set:html`.

### Accessible names

| Context                              | Convention                                                                                                    |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| Informative image                    | `alt` describes the useful information in context, without copying the filename.                              |
| Purely decorative or redundant image | `alt=""`; keep the attribute.                                                                                 |
| Complex diagram or chart             | Short alternative and detailed explanation in nearby content.                                                 |
| Icon accompanying explicit text      | SVG with `aria-hidden="true"` and `focusable="false"`.                                                        |
| Icon-only action or link             | Name the button or link with `aria-label` or `.visually-hidden` text; hide the SVG from assistive technology. |
| Standalone informative SVG           | `role="img"`, an `aria-label` describing the information, and `focusable="false"`.                            |

For a control, the name describes the action ("Close the window"), not the shape ("Cross"). Focus and the clickable area belong to the button or link, never the SVG. Preserve the components' focus styles and target dimensions; the icon's size alone does not define the control's size. A state must not rely solely on color. See the WAI guides on [functional images](https://www.w3.org/WAI/tutorials/images/functional/), [decorative images](https://www.w3.org/WAI/tutorials/images/decorative/) and [choosing an alternative](https://www.w3.org/WAI/tutorials/images/decision-tree/).

## Checking an addition

1. Check the license, location, name and absence of generated variants in the sources.
2. Check rendering at 320 px and on a large screen, in light/dark themes and without JavaScript: aspect ratio, cropping, no overflow and icon contrast.
3. Inspect the HTML and network: reserved dimensions, `srcset` candidates, `sizes` value, actual transferred size and loading priority.
4. Check alternatives, control names and focus; check IDs when the same SVG is used multiple times. Include new states in [accessibility audits](accessibility.md), then run `npm run verify` for any site change.
