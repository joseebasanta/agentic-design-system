# Agentic Design System

A React and TypeScript component workspace with Storybook 10, Vite, Tailwind CSS, accessibility checks, and story tests.

## Get started

```bash
npm install
npm run storybook
```

Storybook opens at [http://localhost:6006](http://localhost:6006). Add each new component and its `*.stories.tsx` file under `src/components/`.

## Use it in a product

The package is built with `npm run build:lib` and verified with `npm run test:package`, which installs the packed tarball into a fresh Vite app and checks strict TypeScript, a production build and the dev server. It is not published yet; until it is, install a packed copy:

```bash
npm run build:lib && npm pack
```

```bash
npm install ../agentic-design-system/joseebasanta-agentic-design-system-0.0.0.tgz
```

Then, once at the app root:

```tsx
import '@joseebasanta/agentic-design-system/styles.css'
import { AdsProvider } from '@joseebasanta/agentic-design-system'
import { Link } from 'your-router' // optional: every href renders through it

<AdsProvider linkComponent={Link}>{app}</AdsProvider>
```

| Entry | Contents |
| --- | --- |
| `@joseebasanta/agentic-design-system` | Components, `Icon`, `AdsProvider` and their types |
| `…/styles.css` | Tokens (`--ads-*`), fonts, type roles (`ads-type-*`) and all component styles. No Tailwind needed |
| `…/tokens` | Token data: `colorTokens`, `spacingTokens`, `radiusTokens`, `shadowTokens`, `motionDurations` and helpers |
| `…/icons` | `iconCatalog`: every icon name with its category and Figma node |
| `…/tailwind.css` | Optional Tailwind v4 `@theme` mappings, e.g. `bg-ads-bg-weak-50`, `p-ads-12` |
| `…/stylelint` | Shared config that rejects raw colors and spacing in product CSS |

React 19 is a peer dependency. Icons load as one lazy chunk the first time an `Icon` renders and are applied as CSS masks from `data:` URLs, so a strict Content-Security-Policy needs `img-src data:`. To publish to GitHub Packages, remove `"private": true` from `package.json`; `publishConfig` already points there.

## For coding agents

- Working in this repo: read `AGENTS.md` (commands, rules, component folder layout).
- Using the library: the Storybook site serves `llms.txt`, `llms-full.txt` (every component page with props and example code), `manifests/components.full.json` and `tokens.md`. During development, `npm run storybook` also serves a Storybook MCP server at `http://localhost:6006/mcp`.
- Token reference: `docs/tokens.md` (generated; ships in the package under `docs/`).

## Components

| Component | Use for | Docs |
| --- | --- | --- |
| `Button` / `IconButton` | Actions: save, submit, cancel, delete, compact utilities | **Components → Button** |
| `CompactButton` | A 24 or 20 px icon-only action inside a row, card, field or heading | **Components → CompactButton** |
| `FancyButton` | The same actions as `Button` with a raised, gradient look | **Components → FancyButton** |
| `LinkButton` | Contextual links (`href`) and low-emphasis inline actions (`onClick`) | **Components → LinkButton** |
| `ProviderAuthButton` | “Continue with Google/Apple/GitHub…” sign-in and sign-up entry | **Components → ProviderAuthButton** |
| `TextInput` | A labeled single-line field with hint and validation error | **Components → TextInput** |
| `Checkbox` | An independent on/off choice, or a “select all” parent (`indeterminate`) | **Components → Checkbox** |
| `CheckboxCard` | A few options to compare, each with a picture or a sentence | **Components → Checkbox → CheckboxCard** |
| `Divider` | A rule, “or” between alternatives, or a short section label | **Components → Divider** |
| `Alert` | An inline error, warning, success, information or feature message | **Components → Alert** |
| `Accordion` / `AccordionItem` | Titled sections that open and close: FAQs, product details, long settings | **Components → Accordion** |
| `ActivityFeed` / `ActivityFeedItem` | Who did what, and when: project activity, the history of a record, an agent's steps. With `ActivityFeedFile`, `ActivityFeedComment`, `ActivityFeedStatus` and `ActivityFeedFilter` | **Components → ActivityFeed** |
| `Toaster` | Floating messages: `toast()` confirms an action, `notify()` brings news in a corner | **Components → Toaster** |
| `Avatar` / `AvatarGroup` | A person as a photo, initials or icon, with an optional status. `AvatarGroup` and `CompactAvatarGroup` show several and count the rest | **Components → Avatar** |
| `Badge` / `StatusBadge` | A small label or number next to something: "New", 4 unread. `StatusBadge` says what state something is in: "Paid", "Failed" | **Components → Badge** |
| `Banner` | A message about the whole page or product, across the top: an outage, maintenance, news | **Components → Banner** |
| `Breadcrumbs` | Where the current page is, with links to the levels above it | **Components → Breadcrumbs** |
| `ButtonGroup` | Small buttons that belong together: pick a view, format text, go back or forward | **Components → ButtonGroup** |
| `CommandMenu` | Search from anywhere with ⌘K: go to a page, find a person or run an action | **Components → CommandMenu** |
| `DatePicker` | Choose a day, or a first and a last day with quick periods (`DateRangePicker`) | **Components → DatePicker** |
| `Drawer` | A panel at the side for details or a short task, with a header, sections and a footer | **Components → Drawer** |
| `Dropdown` | A menu next to a button, with actions, links, checkboxes, switches and an optional search | **Components → Dropdown** |
| `FileUpload` | An area to choose or drop files, with cards for their progress, and an upload for one photo or logo | **Components → FileUpload** |
| `FilterBar` | One row above a table, list or calendar with dates or views, a search field and more filters | **Components → FilterBar** |
| `FilterPanel` | A panel with several filters, which opens from a button: a list at the side and the choices for one of them | **Components → FilterPanel** |
| `Label` | The name of a native field, or of a group | **Components → Label** |
| `HintText` | Help or an error under a native field or a group | **Components → HintText** |
| `PasswordStrength` | Bars and rules under a field for a new password | **Components → PasswordStrength** |
| `KeyIcon` / `PaymentIcon` | An icon in a circle next to a title. `PaymentIcon` has one for each kind of bill | **Components → KeyIcon** |
| `ContentLabel` / `ContentCard` | A title with a sentence and an icon or picture: titles of cards, people, settings. `ContentCard` can be closed | **Components → ContentLabel** |
| `ChartLegend` | The colors of a chart with their names | **Components → ChartLegend** |
| `Modal` / `StatusModal` | A window over the page for one short task. `StatusModal` asks before something that cannot be undone, or shows an important result | **Components → Modal** |
| `NotificationFeed` | What happened while people were away, next to a bell button or in the page: tabs, unread rows, requests to answer | **Components → NotificationFeed** |
| `Pagination` | Goes through a long list page by page, with links or buttons | **Components → Pagination** |
| `Popover` | A small panel that points at the thing it is about: an explanation, one quick change, or a step of a tour | **Components → Popover** |
| `ProgressBar` | How far something is, or how much is used. `CircularProgressBar` is the same as a circle | **Components → ProgressBar** |
| `Radio` / `RadioGroup` | A question where people choose exactly one answer | **Components → Radio** |
| `RadioCard` | The same, as cards to compare: plans, people, payment methods | **Components → Radio → RadioCard** |
| `Rating` | Shows a rating from 0 to 5 with stars or hearts | **Components → Rating** |
| `RatingInput` / `RatingBar` | Asks for a rating: big stars or hearts, or a bar with emojis, numbers and a comment | **Components → Rating** |
| `ScrollArea` | A box with its own scrollbar, for a long list, a log or a wide table | **Components → ScrollArea** |
| `Select` / `CompactSelect` / `InlineSelect` | One option from a list that opens: a whole field, a small one (also inside `TextInput`), or one in a line of text | **Components → Select** |
| `Slider` / `RangeSlider` | A number, or a lowest and a highest one, that people choose by moving a thumb | **Components → Slider** |
| `StepIndicator` / `StepIndicatorSidebar` / `StepperDots` | The steps of a longer task: done, current and next. In a row, in a panel, or only dots | **Components → StepIndicator** |
| `TabMenu` / `Tabs` | Go between a few views of one subject: links to pages, or content on the same page | **Components → TabMenu** |
| `Table` | Rows with the same facts about each, that people compare, sort and select | **Components → Table** |
| `Tag` | A topic, a person or a filter that people can remove, press or follow | **Components → Tag** |
| `TextArea` | A labeled field for several lines of text, with a counter for texts with a limit | **Components → TextArea** |

Not sure which one to use? **Patterns → Choosing an action** maps intents to components, and **Patterns → Sign in** shows them together in one form (`src/patterns/SignIn/SignInForm.tsx`).

All components follow one API convention (`docs/api-conventions.md`): the label is `children` (form controls take `label`), an action is `onClick`, navigation is `href`, and `href` decides whether an anchor or a button renders. Each component page follows the same order: purpose, import, use when / don't, do / don't code, props, examples, accessibility, Figma mapping. Review history and the reasons for differences from Figma live in `DECISIONS.md`.

Stateful flows (async save, destructive confirmation, resend with retry) are real components under each component's `examples/` folder and import only from `@joseebasanta/agentic-design-system`, so they can be copied into a product as-is.

Run `npm test -- src/components/<Name>` for focused browser checks. After `npm run build-storybook`, `npm run test:provider-auth` verifies the rendered ProviderAuthButton docs, source marks, contrast, motion preferences, forced colors and narrow/zoomed layouts.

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
