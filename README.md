# Agentic Design System

A React and TypeScript component workspace with Storybook 10, Vite, Tailwind CSS, accessibility checks, and story tests.

## Get started

```bash
npm install
npm run storybook
```

Storybook opens at [http://localhost:6006](http://localhost:6006). The Button and IconButton implementation, API docs, and Figma variant stories live in `src/components/Button/`. Add each new component and its `*.stories.tsx` file under `src/components/`.

## Button behavior and documentation

Review **Components → Button → Docs** for the action hierarchy, destructive confirmation, async submission, complete labels, and specific mistakes with alternatives. **Components → IconButton → Docs** provides the compact-action API. Both pages use component and prop JSDoc; their Default columns read the shared runtime values in `src/components/Button/Button.defaults.ts`.

Use controlled `loading` with an action-specific `loadingMessage` while a request runs. Busy buttons retain focus and their accessible names, keep their dimensions, and block activation. Guard the owning form's submit handler synchronously too. Labeled buttons wrap and grow above their size minimum; icon buttons remain square. Request results and confirmation belong to the owning flow.

Run `npm test -- src/components/Button/Button.stories.tsx src/components/Button/IconButton.stories.tsx` for focused browser checks. The MDX page records known Figma contrast failures; the project's Accessibility panel keeps them visible under its existing `todo` policy. Passing interaction tests does not establish WCAG conformance.

## Link Buttons

Review **Components → Link Buttons → Docs** for contextual navigation, local actions, appearance choices, focus, unavailable states, progress, and specific mistakes with alternatives. The implementation and English documentation live in `src/components/LinkButton/`. Use `href` for navigation or `behavior="action"` with `onAction` for an operation. Defaults use Primary, a permanent underline, Medium, and no icons. Run `npm test -- src/components/LinkButton/LinkButton.stories.tsx` for the focused interaction and accessibility checks. The Docs page records the reviewed differences from Figma.

## Provider authentication buttons

Review **Components → Provider Auth Button → Docs** for provider-based sign-in/registration, native action versus navigation, pending and unavailable behavior, complete labels, and mistakes with alternatives. Implementation, prop JSDoc, focused stories, and MDX live in `src/components/ProviderAuthButton/`. The reviewed contract requires an explicit `provider` and localized `label`; it has one standard provider treatment, 44 px targets, and no default identity. The application owns the enabled provider subset and authentication integration. Stories mock sign-in and never contact a real provider.

Run `npm test -- src/components/ProviderAuthButton/ProviderAuthButton.stories.tsx` for the focused browser checks. After `npm run build-storybook`, run `npm run test:provider-auth` to verify the rendered API/default tables, source marks, text contrast, motion preferences, forced colors, and narrow/zoomed layouts. The component's Accessibility checks use `error` without changing the global policy. The Docs page records intentional differences from Figma's Social Buttons [1.1] and the SDK/asset integration boundary.

## Color foundations

Storybook documents all 256 Figma color variables under **Foundations → Colors**. The Semantic page includes mode-by-mode values and alias chains, color pairings used in Figma, and contrast checks across all 16 theme combinations. See the [Color Palette frame](https://www.figma.com/design/jc3iyvFl45ESgrCMzprckl/Align-UI-%E2%9C%A6-Design-System--1.1---Copy-?node-id=2623-2287) and [Token System frame](https://www.figma.com/design/jc3iyvFl45ESgrCMzprckl/Align-UI-%E2%9C%A6-Design-System--1.1---Copy-?node-id=2645-344).

Use semantic custom properties in components, such as `color: var(--ads-color-text-strong-950)` and `background-color: var(--ads-color-bg-white-0)`. The app and Storybook load `src/tokens/colors.css` through `src/index.css`. JavaScript consumers can import `colorTokens` and `resolveColor` from `src/tokens/colors.ts`.

All values default to Light, Blue, and Gray. To switch modes globally, set the attributes on `<html>`. For an isolated preview, put the attributes and `data-color-scope` on the same container. Storybook's Semantic page uses this mechanism for its preview controls.

| Attribute | Values |
| --- | --- |
| `data-color-mode` | `light`, `dark` |
| `data-color-brand` | `blue`, `purple`, `orange`, `sky` |
| `data-color-neutral` | `gray`, `slate` |

The canonical source is `tokens/colors.tokens.json`, using [DTCG 2025.10 sRGB colors](https://www.designtokens.org/tr/2025.10/color/) and token references. Each token keeps its exact Figma name and variable ID. The Figma extension records collection modes, nondefault values, and swatch node IDs where available. The generator lowercases names, replaces separators with hyphens, and adds `--ads-color-` for CSS. The intermediate Neutral aliases use `--ads-color-reference-neutral-`.

For a Figma update, read the variable collections and every mode, match tokens by Figma variable ID, and update the source values or references. Preserve the sRGB channels and alpha from the variables and compare swatch labels and fills separately. Record any discrepancies in the source extension. Run `npm run tokens:build` to update `src/tokens/colors.css`, `src/tokens/colors.generated.ts`, and `src/tokens/colors.tailwind.css`. Review the generated diff and run `npm run tokens:check` before rebuilding Storybook.

## Typography foundations

Use the shared role classes for text, such as `ads-type-title-h4`, `ads-type-label-sm`, and `ads-type-paragraph-md`. Choose the HTML element for its role in the document. The app and Storybook load the same generated typography CSS and self-hosted Inter fonts through `src/index.css`.

The source is `tokens/typography.tokens.json`. Run `npm run tokens:build` after updating the verified Figma styles. Storybook documents the type scale, font fallbacks, and usage under **Foundations → Typography**. [Figma Typography overview](https://www.figma.com/design/jc3iyvFl45ESgrCMzprckl/Agentic-Design-System--1.1-?node-id=2697-307).

## Iconography foundations

Import `Icon` and `IconName` from `src/icons`. The library ships 3,057 original SVG assets with the exact Figma component names. Use `<Icon name="home-2-line" size={24} />`, or sizes 20 and 16 for the existing button slots. Icons inherit `currentColor` and are decorative by default. Put the accessible action name on an icon-only button.

Storybook includes the searchable gallery and examples under **Foundations → Iconography**. Asset provenance lives in `src/icons/catalog.generated.ts` and the Remix Icon license accompanies the SVGs. [Figma icon overview](https://www.figma.com/design/jc3iyvFl45ESgrCMzprckl/Agentic-Design-System--1.1-?node-id=2716-25504).

## Shadow foundations

Apply a complete stack with `box-shadow: var(--ads-shadow-custom-shadows-medium)` or the Tailwind class `shadow-ads-custom-shadows-medium`. The app and Storybook load the same generated CSS through `src/index.css`. JavaScript consumers can import `shadowTokens` and `resolveShadow` from `src/tokens/shadows`.

The canonical source is `tokens/shadows.tokens.json`. It preserves all 15 named Figma effect styles and their original layers. Run `npm run tokens:build` after updates. Storybook documents values, theme behavior, browser approximations, and source discrepancies under **Foundations → Shadows**. [Figma shadow overview](https://www.figma.com/design/jc3iyvFl45ESgrCMzprckl/Agentic-Design-System--1.1-?node-id=2767-1801).

## Motion foundations

Use `Dissolve` from `src/motion` for controlled decorative crossfades, with `active`, `speed`, `from`, and `to` props. Its CSS consumes the same five duration tokens and ease-out mapping shown under **Foundations → Motion**. It honors the system reduced-motion preference by showing the requested state immediately. Keep accessible names and state on the surrounding control.

The canonical source is `tokens/motion.tokens.json`. It records the verified Figma text specifications, node references, and browser mapping separately. No prototype transitions, delay values, or spring parameters were accessible on the source page. Run `npm run tokens:build` after updates. [Figma motion overview](https://www.figma.com/design/jc3iyvFl45ESgrCMzprckl/Agentic-Design-System--1.1-?node-id=2814-1329).

## Corner radius foundations

Apply `border-radius: var(--ads-radius-12)` or Tailwind's `rounded-ads-12`. Import `radiusStyle` from `src/tokens/radius` for a typed uniform radius or explicit physical corners. The shared CSS loads through `src/index.css`. `radius-full` preserves Figma's 999 px value.

The canonical source is `tokens/radius.tokens.json`. It retains all 12 variables, source bindings, mixed-corner samples, and inspected component dimensions. Storybook documents the scale, individual corners, circles, and pills under **Foundations → Corner Radius**. Run `npm run tokens:build` after source updates. [Figma corner radius overview](https://www.figma.com/design/jc3iyvFl45ESgrCMzprckl/Agentic-Design-System--1.1-?node-id=2839-908).

## Spacing foundations

Use `gap: var(--ads-spacing-8)` and `padding: var(--ads-spacing-16)`, or Tailwind utilities such as `gap-ads-8` and `p-ads-16`. The app and Storybook load the same generated spacing CSS through `src/index.css`. JavaScript consumers can import `spacingTokens`, `spacingProvenance`, and the `SpacingName` type from `src/tokens/spacing`.

Storybook includes all 13 variables from Figma's **05-Spacing** collection under **Foundations → Spacing**, with an actual-size scale and a gap/padding playground. The canonical source is `tokens/spacing.tokens.json`, preserving Figma variable IDs and values. Run `npm run tokens:build` after updates and `npm run tokens:check` to verify generated files. [Figma source file](https://www.figma.com/design/jc3iyvFl45ESgrCMzprckl/Agentic-Design-System--1.1-).

## Tailwind in components

The Vite app and Storybook use Tailwind CSS 4 without its global Preflight reset. Use generated semantic utilities like `bg-ads-bg-white-0`, `text-ads-text-strong-950`, and `border-ads-stroke-sub-300`. They follow the existing Figma mode attributes. The generated Tailwind theme uses the existing CSS variables as its source.

Use Tailwind's custom property syntax for values scoped to a component. For example, use `bg-(--ads-button-bg)`, `gap-(--ads-button-gap)`, and `rounded-(--ads-button-radius)` on a component that declares those variables. Keep class names complete in source so Tailwind can detect them at build time.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run storybook` | Develop and preview components |
| `npm run build-storybook` | Build a static Storybook |
| `npm test` | Run Storybook interaction and accessibility tests |
| `npm run test:motion` | Check the built Storybook's motion timing, keyboard replay, and reduced motion in Chromium |
| `npm run test:provider-auth` | Verify built provider-auth documentation, defaults, contrast, assets, and responsive/preference behavior |
| `npm run dev` | Run the small Vite landing page |
| `npm run build` | Typecheck and build the Vite page |
| `npm run lint` | Run Oxlint |
| `npm run tokens:build` | Regenerate color, typography, shadow, motion, radius, and spacing tokens |
| `npm run tokens:check` | Validate foundation sources and check generated files |
