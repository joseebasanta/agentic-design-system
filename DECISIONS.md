# Decisions and known issues

Review history and rationale live here so component docs can stay focused on
rules. Agents: you do not need this file to use the components.

## Known issues

### Token naming: primary-dark vs primary-darker (open)

In Figma and in `tokens/colors.tokens.json`, `primary-dark` is the darkest shade
(blue-800) and `primary-darker` is lighter (blue-700). Code keeps the Figma names so
design and code match. Renaming needs a design decision; until then use the hex in
`docs/tokens.md` when choosing between them.

### Button contrast (open)

Figma's source colors put three Button combinations below the 4.5:1 text
contrast minimum in the default Light/Blue/Gray theme:

| Combination | Ratio |
| --- | --- |
| `appearance="error" visualStyle="filled"` (white label) | ≈3.65:1 |
| `appearance="error" visualStyle="lighter"` | ≈3.19:1 |
| `appearance="primary" visualStyle="lighter"` | ≈4.49:1 |

The colors stay as designed until the design source is updated. The
Accessibility addon runs with `test: 'error'` globally; only the Button stories
that reproduce these colors disable the `color-contrast` rule
(`knownContrastIssue` in `Button.stories.tsx`).

### Visual baselines are rendered in the CI image

`src/visual/components.visual.test.tsx` compares the Figma state matrices of
every component against PNGs in `src/visual/__screenshots__/` (pixelmatch,
0.1% of pixels may differ: enough to catch a recolored 1 px divider). Text
anti-aliasing and glyph widths depend on the operating system, so the
baselines are rendered in the pinned `mcr.microsoft.com/playwright` image that
the CI `visual` job uses, and a run on another machine reports differences.
Update them in that image (command in the test file's header comment). The
test loads every font face first and fails if Inter is not active, so a
screenshot never records the fallback font.

### Figma drift check needs a token (setup)

`scripts/check-figma-drift.mjs` compares the property definitions of the eight
Figma component sets the code implements (variants and options, text, boolean
and instance-swap properties) with `figma/components.snapshot.json`, and the
`Figma drift` workflow runs it every Monday. The snapshot was taken on
2026-12-20 through the Figma MCP server. It checks component APIs only: colors
and other variables are not compared, because Figma's Variables REST API needs
an Enterprise plan. Until the owner adds a `FIGMA_TOKEN` repository secret, the
workflow passes without checking anything.

### Storybook 11 and TypeScript 6 (2026-12)

Storybook 11 builds the component manifest with react-component-meta, which
needs the TypeScript compiler API. TypeScript 7 does not ship it, so the
`typescript` package is TypeScript 6 and `tsc` comes from `@typescript/native`
(TypeScript 7), as Storybook's own notice recommends. react-component-meta
expands type aliases, so `scripts/build-agent-docs.mjs` shortens unions longer
than 30 members (the icon names) to five members and a count in
`components.full.json` and `llms-full.txt`.

### Code Connect not set up (blocked)

Figma's Code Connect mappings are saved in the component's library. The Figma
MCP server reports that the components in this file cannot be connected
("require edit access to that library"), so no `.figma.ts` templates were
written: they could not be validated or published. To enable it, publish the
file as a team library on an Organization or Enterprise plan, then map each
component (Figma nodes are listed in `AGENTS.md`).

## API conventions (2026-12)

All interactive components share one vocabulary (see `docs/api-conventions.md`):
the label is `children`, an action is `onClick`, navigation is `href`. Whether
a component renders `<a>` or `<button>` follows from `href`. The earlier
`label`, `onAction` and `behavior` props on LinkButton and ProviderAuthButton
were removed; passing them logs a development warning that names the
replacement. LinkButton appearances `gray` and `black` were renamed `neutral`
and `strong` to match Button. Usage problems are reported with `console.warn`
in development and never thrown, so a mistake cannot take a product page down.

## LinkButton (Figma: Link Buttons [1.1])

- **Observed in Figma:** 80 combinations across five styles, four states, two
  sizes and two underline values. Both icon toggles start on. Default text is
  “Link Button”, Style is Gray, Size is Medium and Underline is Off. Component
  and variant descriptions are empty.
- **Kept:** typography, icon sizes (20 px medium, 16 px small), 4 px content
  gaps, content-driven width and the unfilled appearance.
- **Changed defaults:** primary, permanent underline, no icons, no placeholder
  label. Permanent underline keeps links recognizable without relying on color.
- **Added behavior:** native semantics from `href`, a keyboard outline, a 24 px
  target minimum, wrapping labels, guarded disabled links and controlled
  action progress.
- **Color mappings:** error uses red/700 and red/800 in Light and red/300 and
  red/200 in Dark. Primary in Orange and Sky uses darker foreground shades in
  Light; primary in Dark uses brand/300 and brand/200. These meet 4.5:1 on the
  main surface without changing the palette.
- **Modifiable → inverse:** fixed white token on an approved dark background.
- **Docs fix:** Iconography previously described all LinkButton icon slots as
  16 px; medium is 20 px, matching Figma.

## ProviderAuthButton (Figma: Social Buttons [1.1])

- **Observed in Figma:** seven brands, Filled/Stroke, Default/Hover/Focus and
  two icon modes (84 combinations). Default is Apple/Filled/Default/labeled with
  “Login with Brand”. Samples are 40 px high; the 166 px width is placeholder
  geometry. The page prose says five brands while the set contains seven; the
  set wins.
- **Renamed** to ProviderAuthButton: it starts authentication, it is not a
  social-sharing control. Provider and label are required with no defaults, so
  a product never ships Apple or placeholder text by accident.
- **Filled deferred:** white-label contrast is ≈3.75:1 (Google), ≈4.22:1
  (Facebook) and ≈3.55:1 (Dropbox). The single standard treatment avoids those
  pairings. Google uses its Light/Dark foreground, border and surface values
  and a locally hosted Google Sans; Apple uses black/white profiles.
- **Assets:** the original Figma glyphs are local SVGs at source size within 20 px
  slots (provenance in `assets/README`). Apple, X and GitHub have Light/Dark
  exports; Google keeps the color mark PNG with its white plate. Check current
  provider brand rules before shipping a given integration.
- **Sizing:** 44 px targets are a usability decision, above the WCAG AA 24 px
  minimum.
- **Motion:** the source 200 ms ease-out dissolve maps to the Fast duration
  token for boundary feedback; reduced motion disables it.
- **Out of scope:** enabled providers, endpoints, credentials, SDKs, scopes and
  account-creation policy belong to the application.
- **References:** WAI Button and Link patterns; WCAG contrast, non-text contrast,
  target size and status messages; Google, Apple and Dropbox branding guides.
  AlignUI Social Button is an upstream reference only.

## Button (Figma: Buttons [1.1])

- **Observed in Figma:** 384 combinations across 3 appearances, 4 styles, 4
  states, 4 sizes and 2 icon modes. Labels use Inter Medium 14/20 px, −0.6%
  tracking. Component descriptions are empty; page-level guidance supplies the
  prose. Figma prose says three sizes and a 32 px icon-only minimum, but the set
  has four sizes down to 28 px; the set wins.
- **Tokens:** medium corners use radius-10, other sizes radius-8. Figma padding
  and gaps are literal values; the web styles map them to matching spacing
  tokens (an implementation mapping, not a Figma binding).
- **Motion:** Figma hover reactions use a 200 ms ease-out dissolve; the web
  transitions color, border and shadow for 200 ms ease-out. Reduced motion
  disables them.
- **Added in the 3 Dec 2026 review:** action hierarchy, consequence-based
  confirmation guidance, controlled loading with focus preservation and wrapping
  labels. Button never performs requests or opens dialogs by itself.
- **Added in the agent-readiness pass:** `fullWidth`, `className` merging,
  self-contained CSS (no Tailwind utilities needed by consumers), shared Inter
  font file.
- **Migration from the starter API:** `variant="secondary"` →
  `appearance="neutral" visualStyle="stroke"`. Sizes are medium, small, x-small
  and 2x-small; the old large size has no equivalent. Use `IconButton` for a
  square named action.
- **References:** WAI Button pattern; Atlassian, GOV.UK and Carbon button guidance.

## TextInput (Figma: Text Input [1.1])

- **Built:** the Basic type with label, sublabel, required marker, hint, error,
  leading and trailing icons, and three sizes (40/36/32). Email, password,
  search, phone and URL are `type` values on the same component. Phone,
  amount and dropdown came with `Select` (see there). Card, website prefix, inline button
  and emoji types are not built.
- **Label prop:** form controls take `label`, not `children`, because an input
  has no content. Added to `docs/api-conventions.md`.
- **Border:** Figma draws a 1 px stroke inside the frame; CSS subtracts 1 px from
  the padding so heights stay 40/36/32.
- **Error text:** Figma uses `state-error-base` (#FB3748) for the 12 px error
  message (≈3.6:1). Code uses red-700 in light mode and red-300 in dark mode
  (the LinkButton error mapping) to reach 4.5:1. The icon and border keep the
  base red.
- **Placeholder:** keeps `text-soft-400` as in Figma. Placeholders are examples,
  never labels; the contract warns when a placeholder repeats the label.
- **Disabled hint:** stays `text-sub-600` so the reason for disabling stays readable.

## Checkbox (Figma: Checkbox [1.1], Checkbox Label [1.1])

- **Drawing:** the box is drawn with tokens (`bg-soft-200` ring, white inner box,
  `primary-base` fill) instead of exported SVGs, so it follows color mode and
  brand. Hover uses `bg-sub-300` / `primary-darker`, focus uses `primary-base` /
  `primary-dark`, as in Figma. Note the source naming: `primary-dark` is blue-800
  (#1F3BAD) and `primary-darker` is blue-700 (#2547D0), so "darker" is the lighter
  shade. Confirmed against the Figma variables; the tokens match Figma. The check and minus glyphs are the exact Figma
  paths, used as CSS masks.
- **Inner shadow:** Figma's `0 2px 2px #1B1C1D1F` has no token; code uses
  `alpha-black-alpha-10`, which is visually the same at 13 px.
- **Focus:** Figma's focus state only recolors the ring. Code adds a 2 px outline
  with 2 px offset so keyboard focus meets WCAG 2.4.11.
- **Native input:** a transparent native `<input type="checkbox">` covers the
  20 px control, so keyboard, forms and screen readers behave natively.
  `indeterminate` is set as a DOM property on every render.

Added 26 Dec 2026, decided by the agent as product designer:

- **`badge`, `actions`, `controlPosition`:** Badge, Link Button and Flip of Checkbox
  Label. All three are optional, so existing checkboxes do not change. The link is outside
  the `<label>`; inside, it would be part of the name and of the click target.
  Figma only has the link with a description; code allows it without one.
- **Badge when disabled:** turns gray by itself, as on Figma's disabled card.
- **`CheckboxCard` is its own component** (261:3896), because the card is one click
  target: no `actions`, `indeterminate` or `controlPosition`.
- **One `media` slot** for Figma's Avatar, Card Provider, Brand and Company types. They
  only differ in the picture. `leadingIcon` stays separate because the card draws its circle
  (Figma's Key Icons, gray stroke, 40 px).
- **Card states missing in Figma:** keyboard focus draws an outline around the card.
  A checked card looks the same on hover. Disabled does not imply checked.
- **Card border:** Figma's hover has no border. Code makes it transparent, so nothing moves.
- **Disabled card text:** `text-sub-600` and `text-soft-400`, as in Figma. The second is below
  4.5:1, which WCAG allows for disabled controls.
- **Description and name:** on the card, the description is not part of the accessible name.
  On `Checkbox` it still is, as before, so screen readers can read it twice. Changing that is
  the owner's call, because it changes an existing component.

## Divider (Figma: Content Divider [1.1])

- **Built:** Line, Line Spacing, Text & Line, Text and Solid Text. Icon Button and
  Text Button types are `variant="text-line"` with an `IconButton` or `Button`
  child. Button Group types are the same with a `ButtonGroup` child (25 Dec 2026).
- **Text color:** Figma uses `text-soft-400` (≈2.5:1 on white). Code uses
  `text-sub-600` so 11–12 px uppercase labels reach 4.5:1.
- **Semantics:** line variants are `role="separator"`; text variants are read as
  text and hide their rules.
- **Checked against Figma again (27 Dec 2026):** all nine types are covered, so there are no
  new props. `TypeMatrix` measures each one.
- **Naming a section:** the text variants stay plain text, not headings, because only the
  product knows the heading level. `examples/TransferReview.tsx` uses `aria-labelledby`.
- **`line-spacing` is 1 px again (27 Dec 2026, owner decision):** it was drawn 2 px thick, and
  4 px in high-contrast mode, because browsers round 1.5 px transparent borders and high contrast
  paints them. The line is now its own 1 px element, centered in the 4 px of Figma.

## Alert (Figma: Alert & Notification & Toast [1.1])

- **Scope:** the inline Alert only. Notification and toast behavior (corner
  position, timing, stacking) is `Toaster`, which shows this same Alert.
- **Title weight (fixed 25 Dec 2026):** the title is Label/Small (500) as in Figma. A
  `font-weight: inherit` had turned it into regular text.
- **Filled contrast:** white text on `state-*-base` is below 4.5:1 for error
  (3.66), warning (2.78) and success (2.35). Filled uses red-700 (5.26),
  orange-800 (4.93) and green-800 (5.72). Information (blue-500, 5.10) and
  feature (purple-500, 4.77) keep the base color. The large description is fully
  opaque on filled (Figma 72 % dropped it to ≈4.2–4.5:1).
- **Stroke:** drawn as an inset shadow so, like Figma's inside stroke, it does not
  change the height.
- **One-line heights:** LinkButton and the close button keep 24 px targets; they
  overlap the padding with negative margins so small/x-small stay 36/32 px.
- **Status for assistive technology:** the status icon has an accessible name
  (Error, Warning, Success, Information, New), so color is never the only cue.
  `announce` opts into `role="alert"`/`role="status"`; it is off by default
  because alerts present at page load should not interrupt.
- **Icons:** fixed per status, as the Figma guidelines require. Only `feature`
  accepts another icon; the contract warns otherwise.
- **High contrast (fixed 25 Dec 2026):** the close icon had no forced color, so it
  disappeared in Windows high-contrast mode. It now uses `ButtonText`, as in Banner.

## FancyButton (Figma: Fancy Buttons [1.1])

- **Observed in Figma:** 36 variants: four types, three states and three sizes.
  The component description is empty. The guidelines say it shares Button's
  properties (three types, four styles, four states, icon-only), but the set has
  no Style, Focus or icon-only; the set wins. Outside the prototype frame, all 26
  instances in the file are Primary, Medium, full width and without icons, on
  sign-in, onboarding and verification screens.
- **Usage (owner decision, 22 Dec 2026):** allowed anywhere Button is, not only on
  those screens. All four types are built.
- **Separate component:** it reuses `ButtonBase`, so loading, disabled and keyboard
  behavior exist once. One `appearance` prop, without `visualStyle`, leaves no
  unsupported combination. Destructive is `error`, as in Button. `basic` is
  specific to this component because it is an emphasis, not a meaning.
- **Darker fills (owner decision, 22 Dec 2026):** the white label must reach 4.5:1
  over the gradient, on hover too. Flat ratios for Figma's fills are 5.10 (Blue),
  4.79 (Purple), 2.79 (Orange), 2.53 (Sky) and 3.66 (Destructive; 4.15 in dark), and
  the white highlight lowers them further.

  | Fill | Figma | Code | White label on the flat fill |
  | --- | --- | --- | --- |
  | Blue | blue-500 | blue-700 | 7.26 |
  | Purple | purple-500 | purple-700 | 7.93 |
  | Orange | orange-500 | orange-900 | 6.71 |
  | Sky | sky-600 | sky-900 | 6.42 |
  | Destructive | red-500 light, red-600 dark | red-800 | 6.98 |

  Orange and Sky also use a 10 % highlight (16 % on hover) instead of 16 % and
  24 %. The ThemeSurfaces story measures every combination.
- **Ring and shadow:** Neutral and Basic use the generated shadow tokens. The
  Primary and Destructive tokens contain Figma's fill color, so their ring would
  not match the darker fill; code draws the same geometry with
  `alpha-black-alpha-24` and the fill color.
- **Edge highlight:** Figma's `linear/12` has no 12 % white token; code mixes it from
  `static-white`.
- **Dark Neutral:** Figma's Small and X-Small labels use `static-white` on a surface
  that turns white (1:1). Every size uses `text-white-0`, as Medium does. Hover adds
  `alpha-black-alpha-16` at the bottom, because a white highlight does not show on
  white.
- **Focus:** Figma has no Focus variant. Button's focus ring is a 10 % tint, so
  FancyButton uses a solid 2 px outline with a 2 px gap, as Checkbox does.
- **Gap:** 4 px at every size, as in Figma. Button uses 2 px at X-Small.
- **Changed defaults:** `primary`, no icons, no placeholder label.

## Storybook docs tables

MDX has no table syntax of its own, so every Markdown table on the docs pages
showed as raw `|` text. `.storybook/main.ts` now passes `remark-gfm` to
`@storybook/addon-docs`, the option Storybook documents for this.

## Fewer stories (2026-12)

- **Problem:** Button had 15 stories and 10 previews, and the props table appeared
  twice. Most stories were tests or Figma matrices. Agents got full code for only the
  first three, which were Playground, a style grid and a size grid.
- **Decision:** at most 5 visible stories, 4 previews and one props table per component,
  checked by `check:components`. No story was deleted. The others carry `test-only`
  (filtered from the sidebar, left out of docs) and `!manifest` (left out for agents).
  They still run in the browser, axe and visual tests.
- **References:** Storybook's AI guidance (one use case per story, explain why in JSDoc).
  Adobe's Spectrum 2 Button has 2 stories; GitHub's Primer separates Playground,
  features and examples.
- **Fixed for agents:** story explanations were in `parameters.docs.description.story`,
  which the manifest drops. `llms-full.txt` contained no story code, because the script
  did not follow Storybook 11's nested story data. The manifest told agents to import example components such as
  `SaveSettingsForm` from the package; `components.full.json` now has their source and
  the right import. Storybook's own `components.json` and the MCP server still list that
  import, so the story text says the file is not a package export.

## CompactButton (Figma: Compact Button [1.1])

The owner asked for best-practice answers to the step 3 questions (25 Dec 2026).

- **Observed in Figma:** 64 variants: four styles, four states, two sizes and Full
  Radius on or off. The component description is empty; the guidelines say it is for
  "when space is limited". The file has 348 instances outside other instances: 264
  Ghost, 40 White, 41 Stroke and 3 Modifiable. The most common icons are close (94),
  more (82) and arrow right (56).
- **Separate component:** IconButton stops at 28 px and has an action meaning
  (`primary`, `error`) and `loading`. CompactButton has none of these, so sharing one
  component would leave many unsupported combinations.
- **Default style:** `ghost`, because three out of four instances use it. Figma's
  default is Stroke.
- **White → `raised`:** the surface is dark in dark mode, and the conventions avoid
  color names. It differs from Stroke only by having no border.
- **Modifiable → `appearance="inverse"`:** two of the three instances are a white icon
  on a blue card, and LinkButton maps Modifiable the same way. Inverse has one style.
- **Red delete icon (not built):** the third Modifiable instance is a red delete icon in the
  error state of File Upload Cards. FileUploadCard uses the neutral one (see FileUpload), so
  there is still no `appearance="error"`.
- **Active → `aria-expanded` or `aria-pressed`:** the instances with this state are
  open sections, and the prototype never reaches it by pressing. There is no `active`
  prop, so the look cannot appear without the state that screen readers announce.
- **Click area:** Medium is 20 px, below the 24 px minimum of WCAG 2.2 (2.5.8). An
  invisible area extends it to 24 px; the look stays 20 px.
- **Focus:** Figma has no Focus variant. Code uses a solid 2 px outline with a 2 px gap,
  as Checkbox and FancyButton do.
- **Disabled inverse:** Figma uses `icon-disabled-300`, which is light gray in light mode
  and looks almost enabled on a dark surface. Code uses `alpha-white-alpha-24`.
- **Active inverse border:** Figma binds the `neutral/slate/0` primitive. Code uses
  `static-white`, the same value with a role.
- **`aria-disabled`:** blocks the action but keeps focus, for steppers. Figma's Counter
  Input uses this button at its limits, where `disabled` would drop focus.
- **Icon size:** the button sets it (20 or 18 px), because `Icon` has no 18 px size.
- **Not built:** loading and links. Neither exists in Figma.
- **Hover on gray:** Hover uses `bg-weak-50`, as in Figma, so on a `weak-50` surface only
  the icon color changes.

## Accordion (Figma: Accordion [1.1])

The agent answered the step 3 questions as product designer (25 Dec 2026).

- **Observed in Figma:** 6 variants: three states, and Flip Icon on or off. The component
  description is empty; the overview names FAQs, product descriptions and content-heavy
  pages. The page has 26 instances outside the component set, all 440 px wide with a 10 px
  gap: 12 with an icon, 6 without, and 8 with Flip Icon on. The four Blocks frames use no
  instances.
- **Two components:** a Figma instance is one section. Code adds `Accordion` around them
  for what must be the same in every section: heading level, plus side and `singleOpen`.
- **`title` and `children`:** the same split as Alert. `title` is text only, because it is
  the name of a button inside a heading.
- **Flip Icon → `togglePosition="start"`:** the variant has no left icon, so `leadingIcon`
  is ignored there, with a warning.
- **Active → `defaultOpen`, or `open` with `onOpenChange`:** the open look cannot appear
  without the state that screen readers announce.
- **Several open by default:** the prototype opens and closes each section on its own.
  `singleOpen` is opt-in, because closing another section moves the page and stops people
  from comparing.
- **Click area:** in Figma the whole open card is the button. In code only the title row
  is, so text can be selected and links and fields inside work. The hover look still covers
  the whole item.
- **Closed plus:** Figma uses `icon-soft-400`, about 2.5:1 on white. It is the only sign
  that the row opens, so code uses `icon-sub-600` in every state (WCAG 1.4.11, 3:1).
- **Focus:** Figma has no Focus variant. Code uses a solid 2 px outline with a 2 px gap
  around the whole item.
- **Button and heading, not `<details>`:** `<details>` cannot animate its height in every
  supported browser, and screen readers do not all report a heading inside `<summary>`.
  The cost: the browser's page search does not find closed content.
- **No `role="region"`:** many regions fill the landmark list of a screen reader.
- **Motion:** Figma's 200 ms ease-out, for the color, the height and the plus to minus.
- **Not built (open):** the Blocks frames show joined rows in one card, arrows instead of a
  plus, and badges beside the title. They are drawn by hand, not variants. Decide when a
  product screen needs them. `Badge` can go in the title.
- **Not built:** a disabled section. It does not exist in Figma, and a title that never
  opens tells people nothing.

## ActivityFeed (Figma: Activity Feed [1.1])

The agent answered the step 3 questions as product designer (25 Dec 2026).

- **Observed in Figma:** five sets. Activity Feed is one row, in five types. File Items,
  Comment Items and Task Status Items go inside a row. Selected Filter goes above the feed
  (all 10 instances). The Examples page has 12 rows and mixes the types.
- **A list, a row and small parts, not a `type` prop:** the five types share the same
  avatar, sentence, time and button. Only the content below changes, so it is `children`.
  A row can then hold two files and a comment, which no Figma type allows. Double File is
  simply a second file.
- **`ActivityFeed` draws the line:** in Figma it is a loose line drawn next to the
  instances. In code every row draws its part, 4 px away from the avatars. This looks the
  same as Figma's line behind white rings, and also works on a colored background. The line
  runs beside the details of the last row, as in Figma.
- **One `title`, not three texts:** Text Left, Center and Right fix the word order, which
  breaks in other languages, and cannot say "Report **#442** sent for review" as in the
  Blocks frames. `<strong>` marks the names.
- **`avatar` and `icon` are open slots:** Avatar and Key Icons are separate
  Figma components. `<Avatar size={32}>` goes in the slot, and plain initials still work.
  Key Icons is not in code. The background is `bg-soft-200`; Figma's colors
  belong to each sample person. Key Icons' nine colors become six meanings (`status`).
- **The Avatar Group type** is a `CompactAvatarGroup` inside the row
  (`src/components/Avatar/examples/SharedReport.tsx`).
- **Time and file size:** Figma uses `text-soft-400`, about 2.5:1 on white. Code uses
  `text-sub-600`. The download icon is a control, so it uses `icon-sub-600` (3:1), and
  `icon-strong-950` on hover. Paperclip, speech bubble and filter icons keep `icon-soft-400`,
  because the text beside them says the same.
- **Selected filter color:** `primary-base` on its own 10 % tint is 4.49:1 in blue, 4.17 in
  purple, 2.52 in orange and 2.36 in sky. `ActivityFeed.tokens.css` maps the first shade of
  each brand that passes 4.5:1, as LinkButton does.
- **Filters are toggle buttons:** `aria-pressed`, like CompactButton. Tabs would promise
  arrow keys and panels. The Figma name says "Selected", but one component covers both looks.
- **Comment hover:** Figma's Hover variant changes the bubble and Reply together. In code
  this happens when the pointer is on Reply. The rest of the bubble does nothing, so it
  must not look like a button.
- **Download:** `href` gives a link and `onClick` a button. The link is a plain `<a>` and not
  the `AdsProvider` link, because a router cannot open a file.
- **`<ol>`, not `role="feed"`:** that role is for pages that load more while people scroll,
  and needs its own keyboard commands.
- **Outlines for files and results:** their Figma stroke is outside the box. An outline takes
  no space and stays visible in forced colors.
- **Focus:** Figma has no Focus variants. Code uses a solid 2 px outline: with a 2 px gap on
  filters, and inside its box on the download control.
- **Long comments:** Figma only shows one line. When the text fills the width, Reply moves
  below it, as in the Blocks frame.
- **Not built (open):** the Blocks frames show a smaller 24 px avatar, icons without a
  circle with the date on a second line, and a comment with its author. They are drawn by
  hand, not variants. Decide when a product screen needs them.

## Toaster (Figma: Alert & Notification & Toast [1.1])

The agent answered the step 3 questions as product designer (25 Dec 2026).

- **One Figma component, two in code:** Alert, notification and toast look the same but
  behave differently. An Alert belongs to a place in the page and its owner removes it. The
  other two belong to the window, share a queue and leave on their own. Adding that to
  `Alert` would give every Alert props that do nothing. `Toaster` renders `Alert`, so a
  change to the look reaches all three.
- **Functions, not elements:** `toast()` and `notify()` work anywhere, also outside React
  (API clients, agent runs). Two names, because the Figma guidelines give them two jobs.
- **Position:** from the prototypes. Toasts are centered 40 px from the bottom (3245:12853);
  notifications are 390 px wide and 32 px from both edges (3245:12712). Toasts do not move;
  the guidelines say "corners" for notifications, so `notificationPosition` has four. Under
  1024 px both do not fit side by side, so notifications go above toasts.
- **Time:** Figma says they "automatically disappear" and gives no time. Code uses 5 s for a
  toast and 8 s for a notification, which has more text. Errors and messages with actions
  stay, and the timer waits while people use a message (WCAG 2.2.1).
- **Limit of three each**, as many as the guidelines show. Messages that must stay are never
  dropped, only kept back until there is room.
- **No fading stack:** the guidelines draw older toasts at lower opacity. That text falls
  below 4.5:1 while people still need it. Only a message that is leaving fades.
- **Close button always shown:** the toast prototype has none, the guidelines do. Without it
  a message that stays could not be closed.
- **Gap of 14 px** between messages, measured in the guidelines image, which has no layer to read.
- **Motion:** Figma uses Smart Animate (Quick, 744 ms) from outside the screen. Code moves
  16 px in 300 ms and leaves in 200 ms, from the motion tokens, and only fades with reduced motion.
- **Solid surface under light and lighter:** in dark mode those tokens are translucent, and
  page content would show through a floating message.
- **Never interrupts:** the area is `aria-live="polite"`, also for errors, which stay until
  closed. Use `Alert` with `announce` for something that must interrupt.
- **`F8`** reaches the messages, as in Radix UI, which the Figma overview names as the base.
- **Known limit:** a modal `<dialog>` covers the messages, because browsers put it above the
  page. Use an `Alert` in the dialog.

## Avatar (Figma: Avatar [1.1], Avatar Group [1.1], Compact Avatar Group [1.1])

The agent answered the step 3 questions as product designer (25 Dec 2026).

- **Observed in Figma:** 648 avatars, from 12 sample people, 9 sizes and 6 styles. The product
  examples use 40 px in lists (8 of 8), and 48 or 64 px on profile cards. Statuses never
  appear without an avatar.
- **`name` is required:** it gives the initials, the text for screen readers, and something to
  show when a picture is missing. The 12 people are samples, so their photos and drawings are
  not in the package.
- **Four picture styles become `src`:** Image, Solid BG, Memoji and Illustration differ only in
  the picture. A transparent one shows `color` behind it. Text and Icon become `fallback`.
- **The picture falls back by itself:** when it cannot load, the initials show. While it loads,
  only the color shows, so initials do not flash before a photo.
- **`color` keeps the Figma names** (gray, yellow, blue, sky, purple, red), although other
  components use `appearance`: here the color has no meaning.
- **One gray:** the gray person is `slate-200` behind pictures and `gray-200` behind initials.
  Code uses `gray-200` for both.
- **Statuses are props:** Top and Bottom Status are separate Figma sets, but only so that they can
  be swapped. `company` takes a name and a logo, so the name cannot be forgotten.
- **`add` and `remove` are pictures:** Figma has no hover, focus or press for them, and they are
  8 to 24 px wide. The avatar goes inside a button instead.
- **Color alone:** Online, Busy and Away are the same dot in different colors. The look follows
  Figma. Screen readers hear the word, and the docs ask for it in the text too.
- **"+9" is counted:** Edit Number and Show More become `max` and `total`, so the number is never
  wrong and people are never left out without a sign.
- **"+128" grows wider:** Figma only draws one digit, and three do not fit the small circles.
- **No statuses in a group:** the next avatar covers the corner, and no Figma group has one.
- **`CompactAvatarGroup` is its own component**, like CompactButton: it has other sizes, a
  `visualStyle` and another place to use it. Default is `raised`, the name CompactButton uses for
  a surface with a soft shadow. Its default size is 24, as in Activity Feed.
- **The white icon** is about 1.2:1 on gray. It is a placeholder that says nothing by itself, so
  it follows Figma, and the name is there for screen readers.
- **Status shadow:** Figma has a raw 4 % shadow with no variable. Code mixes it from `static-black`.

## Badge (Figma: Badge [1.1], Status Badge [1.1])

The agent answered the step 3 questions as product designer (25 Dec 2026).

- **Observed in Figma:** 490 badges and 8 status badges outside the documentation frames. Most
  badges are Lighter, at 20 px and without an icon. Number badges are nearly all red and filled, in
  menus and tabs. Status badges are nearly all Stroke with an icon, in tables.
- **Two components:** a `Badge` color has no meaning, and a `StatusBadge` color does. One component
  would need both `color` and `status`.
- **`color` keeps the Figma names**, as in Avatar, because it has no meaning.
- **Defaults follow use, not Figma's first variant:** `lighter`, `medium` and gray, where Figma starts
  with Filled, Small and Gray. `StatusBadge` starts with `stroke`, as in Figma.
- **Text contrast:** Figma's text on Lighter and Stroke is 1.7:1 (yellow) to 4.5:1 (blue). Code uses
  the lightest shade of the same color that reaches 4.5:1 in light mode, and `state-*-dark` in dark
  mode. Borders keep the Figma color; dots and icons follow the text. The values are in
  `Badge.tokens.css`.
- **Purple in dark mode** uses `purple-300`, because `state-feature-dark` is 3.9:1 on its own tint.
- **Filled contrast:** white text needs 4.5:1, so filled uses gray-600, orange-800, red-700, green-800,
  yellow-900, sky-800, pink-700 and teal-800. Blue and purple keep the Figma color. Alert does the same.
- **A short number becomes round by itself:** Figma has a Number switch. In code the switch could be
  wrong, so 1 to 3 digits with an optional "+" decide it. A year such as 2026 keeps the normal shape.
- **Numbers grow wider:** Figma only draws one digit. Two or more get 4 px at the sides.
- **`aria-label` is read as text:** a `span` has no role, so browsers ignore `aria-label` on it. The
  component hides the visible number and adds the words as hidden text.
- **Pending is `warning`:** Figma's Pending is the orange triangle, which Alert and ActivityFeedStatus
  call `warning`. The same picture keeps the same name.
- **`pending` was added:** it uses the clock and yellow from ActivityFeedStatus. Without it, "In
  progress" would show a warning sign.
- **Light is `lighter`:** Status Badge's Light uses the lighter color, so it has the same name as in Badge.
- **Status icons keep the Figma colors.** They are decorative, because the words are always there.
- **Not clickable:** Figma has no hover, focus or press. A badge goes inside a button or a link.
- **Disabled contrast** is 1.5:1 as in Figma. WCAG makes an exception for unavailable things.

## Banner (Figma: Banner [1.1])

The agent answered the step 3 questions as product designer (25 Dec 2026).

- **Observed in Figma:** 20 variants (5 statuses, 4 styles), one size. The only 6 real uses are in
  the examples frame: error, warning and feature, all Filled, centered, dismissible and with 10 px
  corners inside a page frame.
- **Own component, not an Alert size:** an Alert belongs to one place in the page, a Banner to the
  whole page. A Banner is also centered, square and a landmark. Both share the status names, icons
  and prop names, so a status always reads the same.
- **`filled` by default,** where Alert has `lighter`: it is Figma's first variant and every real use.
- **`align`:** Figma says to change Auto layout for a left-aligned banner, so it is a real option.
  `start` follows the reading direction.
- **`inset`:** the component has square corners and every example overrides them to 10 px. Not
  called `rounded`, which is on the list of names to avoid. Stroke has a line below; with `inset`
  it goes around, because a line only below rounded corners looks broken.
- **Filled contrast:** the same darker shades as Alert (red-700, orange-800, green-800). Feature
  uses neutral-600 (6.7:1) because white on `state-faded-base` is 4.23:1.
- **Feature is gray here and purple in Alert.** Both follow their own Figma component.
- **Close icon:** Figma has 48 % black and 72 % white. Code uses `icon-sub-600` and full white, as
  in Alert, to stay well above 3:1.
- **A named region:** people using a screen reader can jump to it, and it stays outside the page
  header. It is not `role="banner"`, which means the site header. `announce` puts the live role
  inside, so the region stays.
- **Narrow screens:** Figma only draws 868 and 1440 px. The side space goes from 48 to 16 px, the
  text wraps, the action moves below it and the close button stays on the first line.
- **Not sticky, one at a time:** where a banner sits belongs to the page layout.

## Breadcrumbs (Figma: Breadcrumbs Group [1.1], Breadcrumb Items [1.1])

The agent answered the step 3 questions as product designer (25 Dec 2026).

- **Observed in Figma:** 9 groups (3 dividers, 3 to 5 levels) and 9 items (3 states; text, icon or
  both). All 9 real uses are Arrow with 3 levels, and the example ones sit above a page title.
- **Two components,** like Accordion: `Breadcrumbs` adds the list and dividers, `BreadcrumbItem` is
  one level. Items can come from data or be wrapped by a product component.
- **No `active` prop:** `href` decides, as everywhere in this system. The last item without `href`
  is the current page. A last item with `href` is a link to the parent, not the current page.
- **No `quantity` prop:** it is the number of items. Figma stops at 5; code has no limit.
- **`iconOnly` keeps the text as the name,** as in ProviderAuthButton. Figma allows a path of only
  icons; the docs suggest it for home, because the other icons are hard to guess.
- **Long paths wrap.** One Figma example ends in "…", which hides the page people are on. There is
  no collapsed middle either: Figma does not draw one, and this system has no menu yet.
- **24 px targets:** the row stays 20 px as in Figma and the padding overlaps the space around it.
- **Focus outline added:** Figma has no focus state. Same outline as LinkButton.
- **Hover** fades in 200 ms ease-out, as in the Figma prototype.
- **Dividers** keep the light Figma color (1.5:1). They are decorative and hidden from screen readers.
- **The Blocks frames** show other looks (12 px text, pills, a gray bar, a dropdown). They are not
  made with these components, so they are not part of this one.

## ButtonGroup (Figma: Button Group [1.1], Button Group Items [1.1])

The agent answered the step 3 questions as product designer (25 Dec 2026).

- **Observed in Figma:** 15 groups (3 sizes, 2 to 6 buttons) and 60 items (4 states, 3 sizes, 5 icon
  layouts). Real uses are time ranges in 24 px, view switchers, post actions, text style, date
  filters and previous / next arrows.
- **Two components,** like Breadcrumbs: `ButtonGroup` sets the size and draws the border,
  `ButtonGroupItem` is one button. Quantity is the number of items.
- **`size` only on the group,** as the Figma guidelines advise, so buttons never mix sizes.
- **`2x-small` is 24 px,** and 28 px in `Button`. The Figma names say so in both. Kept, and noted in
  the docs.
- **No `active` prop:** the look follows `aria-pressed` or `aria-expanded`, as in CompactButton.
- **Toggle buttons, not radio buttons:** one component covers one choice, several and plain actions,
  as with the feed filters. The state lives in the product. Segmented Control has its own page in
  Figma and can bring radio behavior and arrow keys.
- **Always a button:** no `href`. Figma uses the items for page numbers too, but Pagination has its
  own component there and will need links.
- **`iconOnly` keeps the text as the name,** as in BreadcrumbItem.
- **`fullWidth`** gives every item the same width: all 24 px time ranges in Figma are stretched so.
- **Active is a quiet look:** the same gray as hover, with darker text. Kept as in Figma. In dark
  mode that gray is also the color of the lines.
- **Lines stay next to a disabled button.** Figma removes its stroke, but the neighbor still draws half.
- **Focus outline added:** Figma has no focus state. It is inside the button, so neighbors never cover it.
- **Labels wrap, the row does not.** A second row would break the shared border. The side padding
  shrinks to 4 px first, so like / comment / share fits a 320 px phone.

## CommandMenu (Figma: Command Menu Search Input, Items and Footer [1.1])

The agent answered the step 3 questions as product designer (27 Dec 2026).

- **Observed in Figma:** a search input (3 states), items (6 types, 2 sizes, 2 states) and a footer.
  Real uses: 6 menus with 6 inputs, 39 items and 6 footers, all in a panel over the page with titled
  groups. All inputs are Active, and no item shows its arrow at rest.
- **Six parts:** the panel, the list and the groups are not Figma components, but every example has
  them, and the keyboard only works when one component connects them.
- **Names:** `CommandMenuInput`, not "SearchInput", so every part starts the same way.
- **A native `<dialog>`:** the browser keeps the rest of the page out of reach, closes on Escape and
  gives the focus back. No dependency needed.
- **Focus stays in the search field** (`aria-activedescendant`), so people can type and move at once.
  The first result is always highlighted, and there is only one highlight for the mouse and the keys.
- **Each group is a `listbox` of its own,** named by its title. A list box may not contain the
  "See all" link, and one list with groups would. The field points to all of them with `aria-controls`.
- **Items are real links or buttons** with `role="option"`. Enter sends a real click, so routers and
  Ctrl or ⌘ + Enter (new tab) work.
- **The product filters and sorts,** because results often come from a server. `CommandMenuList` shows
  `emptyMessage` or `loadingMessage`, and a group without items hides itself.
- **The product listens for ⌘K.** Editors use the same keys for links, and a hidden listener in a
  library is hard to turn off. `examples/WorkspaceCommandMenu.tsx` has it for Mac and Windows.
- **Choosing an item closes the menu,** except with `keepOpen` or when a link opens in a new tab.
- **No `size` prop:** the guidelines say the sizes differ by the description, so `description` decides.
  Small is called 48 in Figma and drawn 40 px high. Code follows the drawing.
- **`leadingIcon` and `media`,** as in CheckboxCard, cover the five types with a picture.
- **The arrow is decoration.** Figma draws it as a Compact Button, but a button inside an option can
  not be reached with the keyboard. It shows on the highlighted item, as in the examples, and not
  next to a shortcut.
- **No info icon.** Figma shows a gray "i" while the field is not active. It has no action or text.
- **The close button closes the menu,** as in the prototype. It does not clear the text.
- **Shortcut color:** `text-sub-600`, not `text-soft-400` (about 2.5:1). The placeholder keeps the
  Figma color, as in TextInput. Capitals are off, so "Ctrl K" reads as on the keys.
- **Fixed distance from the top** (168 px, or 18.5 % of the window), not centered. Centered, the
  search field would move each time the number of results changes.
- **Border and soft shadow** from the documentation examples, 600 px wide. The blocks use 540 px and
  no border, which would lose the edge in dark mode.
- **Faster highlight:** no fade. Figma fades 250 ms, which trails behind a held arrow key.
- **Phones:** the menu moves to the top, and key hints and shortcuts hide.
- **No disabled items:** the menu lists what people can do. If untyped code passes `disabled`, the
  item is left out, so it can never run by accident.
- **Not included:** filter tags ("Searching for"), which can now be made with `Tag`, and the
  two-column, sidebar and quick action layouts, which the blocks draw without these components.

## DatePicker (Figma: Date & Range Picker, Day Cells, Day Labels, Date Selector and Period Range [1.1])

The agent answered the step 3 questions as product designer (27 Dec 2026).

- **Observed in Figma:** a picker for one date (368 px) and one for a range (936 px: two months and a
  list of periods), both with an optional footer. Blocks also use one month for a range, a date
  picker with a list of near dates, and round days.
- **Two components, `DatePicker` and `DateRangePicker`,** because their values are different. Figma has
  one with a Type property. `DateRangePreset` is Period Range.
- **Labels, days and the month bar are not exported.** The keyboard, the roles and the names only work
  when one component owns them all.
- **Dates are text, `YYYY-MM-DD`.** A JavaScript `Date` is a moment, so the same value can be the day
  before in another time zone. The package has `toDateValue`, `formatDate`, `formatDateRange`,
  `addDays` and `addMonths`, so products do not need `new Date(value)`. No dependency.
- **Opening is not in Figma.** The picker is a native modal `<dialog>`, as in CommandMenu, next to the
  `anchor`: 8 px below, or above when there is no room. Without an anchor, and on phones, it is in the
  middle with the gray overlay of the blocks. `examples/DueDate.tsx` has the button.
- **Cancel and Apply over the page; neither with `inline`.** A form has a button of its own. `instant`
  is Figma's Footer off.
- **Arrows:** Figma shows four in the range picker. The months always follow each other, so both pairs
  would do the same. The left month has Previous and the right one Next, which Date Selector allows.
- **Weeks start on Monday and texts are in English,** as in Figma. `weekStart` and `locale` change them.
  The picker does not read the browser's language, because its labels would stay in English.
- **Days of other months** only fill the week. Figma gives them the unavailable look, so they are not
  buttons. A month shows five weeks, as in Figma, and six when it needs them.
- **Unavailable days stay reachable with the arrow keys,** so people learn that they exist. A range can
  include them, but not start or end on one.
- **The dot needs words** (`markedDates`), because color and a 3 px dot say nothing to a screen reader.
- **Today** has no look in Figma. It gets `aria-current` and a 1 px ring (`stroke-sub-300`).
- **Text contrast:** day labels use `text-sub-600`, not `text-soft-400` (2.5:1). Days inside a range use
  the shades of ActivityFeed, because `primary-base` on its tint is 4.5:1 in light and 3.2:1 in dark.
- **Chosen day in orange and sky:** a white number on `primary-base` is 2.8:1 and 2.5:1, so it takes the
  darker fill that the owner chose for FancyButton (22 Dec 2026). Blue and purple follow Figma.
- **Range text:** `Intl` writes the range ("Jan 13 – 19, 2024"), so it is right in every language. Figma
  writes "Jan 07, 2024" with a zero.
- **The range line always shows,** with "–" when nothing is chosen, so the days do not move between two taps.
- **Less room:** below 968 px the periods move above the months, and below 768 px one month shows.
- **Not included:** time fields, the list of near dates ("Tomorrow", "Next week") and round days, which
  only appear in blocks, and choosing a month or a year from a list. Shift + Page Up or Page Down moves a year.

## Drawer (Figma: Drawer Header and Drawer Footer [1.1])

The agent answered the step 3 questions as product designer (27 Dec 2026).

- **Observed in Figma:** a header (2 types, 2 sizes) and a footer (6 types). Real uses: 12 drawers,
  all on the right and 400 px wide. Every footer instance is Stretch, and most drawers split their
  content with title bands.
- **Five parts:** the panel, the scrolling body and the sections are not Figma components, but every
  drawer has them, and closing, focus and scrolling only work when one component connects them.
- **Floating:** 8 px from the edges with a radius of 20, as in all 8 blocks. The 2 examples and the
  prototype touch the edge with square corners.
- **A 1 px line around the panel,** as in CommandMenu. The shadow alone loses the edge in dark mode.
- **A native modal `<dialog>`** with the gray overlay of the blocks. The prototype has no overlay.
- **`onOpenChange` only asks.** The drawer stays while `open` is `true`, so a product can ask about
  unsaved changes first (`examples/EditProfile.tsx`), even when the browser closes the dialog itself.
- **Focus starts on the panel,** not on the close button, so screen readers begin with the title.
  `autoFocus` on a field still works, because the content is added after the dialog opens.
- **The close button is always there.** Figma has a Dismiss Icon property and one block without it.
  Escape and a click outside do not exist for everybody.
- **No `divider` prop.** The header has a line, except when a title band comes right after it. All
  Figma drawers follow this rule. The line comes back when the content scrolls under the header.
- **No `type` or `size` props:** `leadingIcon` and `description` decide, as the guidelines say.
- **`badge` and `actions`** are Number and Button. Figma has Button only in the small size; code allows
  both.
- **Text is never cut.** Figma cuts a long title or description; code continues on the next line.
- **`leadingContent`** on the footer covers Checkbox, Toggle, Stepper and Link Button. Switch and
  Stepper Dot were not built yet (the dots now are: `StepperDots`), and any element works.
- **Section titles are `h3`,** below the `h2` of the header, and name their group. They use the look
  and the darker text of Divider `solid-text`.
- **Motion:** it slides in 300 ms and out 200 ms. The prototype takes 830 ms, too slow for something
  people open often. With reduced motion it does not slide. Browsers that cannot animate a closing
  dialog close it at once.
- **Low windows (400 px or less),** such as a phone on its side: everything scrolls together, because
  the header and the footer would leave no room for the content.
- **Not included:** a left side, other widths, and a drawer that leaves the page usable. Figma shows
  none of them. Tabs and text areas in the blocks are components of their own.

## Dropdown (Figma: Dropdown Items and Dropdown Misc Items [1.1])

The agent answered the step 3 questions as product designer (27 Dec 2026).

- **Observed in Figma:** items (6 types, 5 states, 2 sizes) and misc items (search, button, caption).
  Real uses on the page: 7 menus with 40 items, all 300 px wide. Most items have an icon and a label.
- **Four parts:** `Dropdown` and `DropdownGroup` are not Figma components, but every menu has a panel,
  and the keyboard only works when one component connects the items.
- **For actions, not for form values.** The guidelines also show the items under a select field.
  Select is a Figma component of its own.
- **`anchor`, `open` and `onOpenChange`,** as in DatePicker. The product renders the button, so any
  button works. A warning says when `aria-haspopup` or `aria-expanded` is missing on it.
- **A native popover** in the top layer, so nothing cuts it off, also inside a Drawer. The page stays
  usable, unlike under the modal DatePicker: a menu is a short stop, not a task.
- **ARIA menu:** real links and buttons with `role="menuitem"` or `menuitemcheckbox`. Only the items
  are in the menu. The search field and the footer are next to it, because a menu may only hold items.
- **Focus:** opened with a key, it starts on the first item. Opened with the mouse, it starts on the
  menu, so no item lights up. With a search field, it starts there. Tab goes on to the footer, or
  closes the menu when there is nothing more.
- **`checked`** covers Checkbox, Toggle and the Selected state, which looks like Default in Figma
  without one of them. These items keep the menu open. Other items close it.
- **`actionLabel`, not a button in the row.** The keyboard cannot reach a button inside a menu item.
  It looks like the Figma Link Button in low rows and like the Button in high rows.
- **`search` and `footer` are props,** because the guidelines give them a fixed place: search on top,
  button or caption at the bottom.
- **Groups:** a title or a line, never both, as in the Blocks. A group without items hides itself.
- **No `type` or `size` props:** `leadingIcon`, `media` and `description` decide, as in CommandMenu.
- **10 px from the button,** from the guidelines (DatePicker has 8). It opens above when there is more
  room there, and scrolls when it does not fit. A line then shows that there is more.
- **Disabled items can be focused,** so people find out that they exist. They do nothing.
- **Readable text:** sublabels, group titles, shortcuts and the caption use `text-sub-600`, not
  `text-soft-400` (about 2.5:1). `Dropdown.tokens.css` has the `actionLabel` shades: `primary-base`
  is 4.49:1 on its own tint.
- **Long text continues on the next line.** Figma cuts it.
- **The checkbox and switch are drawn here.** They are pictures, not controls, so Checkbox does not
  fit, and Switch is not built yet.
- **Not included:** a second menu that opens from an item. Figma has the arrow, which is `trailingIcon`,
  but does not draw the open menu. Also not the nested checkboxes of the last block.

## FileUpload (Figma: File Upload Area, Cards, File Format Icons and Image Upload [1.1])

The agent answered the step 3 questions as product designer (27 Dec 2026).

- **Observed in Figma:** four component sets without descriptions, 5 blocks and 1 prototype. The
  guidelines ask for a status on the cards, and say that Image Upload is for profile photos and logos.
- **Four parts in one folder:** `FileUpload`, `FileUploadCard`, `FileFormatIcon` and `ImageUpload`. A
  list of cards is a normal list, so it needs no part of its own.
- **The components do not upload.** Every product has its own server. They check the limits, give the
  files to the product and show the status that it sets.
- **One native file field covers the area,** so a click anywhere, the keyboard and screen readers work
  without extra code. "Browse file" is only a look: a real button would be a second stop for the same.
- **Checked in code too:** a dropped file skips `accept`, and people can switch it off in the browser's
  window. `onFilesReject` says `type`, `size` or `count`. A warning says when nobody listens to it.
- **The field keeps no files.** It is empty again after each choice, so the same file can be chosen
  after a failure. That is why `name` and `required` do nothing and give a warning.
- **Dragging, error and disabled** are not in Figma. Dragging uses the primary color, error the red line
  and text of TextInput, and disabled the gray of the other fields. The description stays readable.
- **Without `progress` there is no bar.** A bar that guesses is worse than the spinner.
- **The bin icon stays neutral after a failure.** In Figma it is red. The red border, icon and "Try
  again" already say it, and removing a failed file loses nothing.
- **Status text names the file** for screen readers, because several uploads run at the same time.
- **Format colors are darker,** the same shades as Badge: white text on the Figma colors is between 1.8:1
  and 4.2:1 for seven of the nine. Blue and purple keep the Figma color.
- **Figma "Teal" is `sky`,** as in Badge: it uses the verified color, which is sky in the tokens.
- **The color follows from the format:** PDF red, documents blue and spreadsheets green, as the
  guidelines suggest. The agent chose the rest.
- **`compact` for Alignment = Horizontal:** it is the same thing with less text and a 56 px image.
- **"Remove" is darker red:** the Button red is 3.65:1 on white. Only ImageUpload changes it.
- **"Try again" is 24 px high,** 20 in Figma, for the smallest target of WCAG 2.2. The card keeps its 100 px.
- **Long names continue on the next line.** Figma does not show one.
- **Not included:** the buttons for Dropbox and Google Drive (use `Button`s), the round 200 px drop area of
  one block, and a check on the size of a picture in pixels.

## FilterBar (Figma: Horizontal Filter [1.1])

The agent answered the step 3 questions as product designer (27 Dec 2026).

- **Observed in Figma:** 2 types and 4 switches to hide parts. All 4 real uses are the Calendar type,
  between the title and the tabs of a page.
- **Two components for "Filter",** `FilterBar` and `FilterPanel`. Each works without the other, and
  each has its own page.
- **No `type` prop:** the types only differ in the buttons at the start, which are `children`.
- **`search` and `actions` are props,** because they have a fixed place at the end.
- **`FilterSearch` is new.** The Figma field has no visible label, and `TextInput` always shows one.
  It has the look of the small `TextInput`, and becomes a plain row inside a `FilterSection`.
- **A clear button** takes the place of the keys while there is text. Figma does not show one.
- **The keys use `text-sub-600`,** as in CommandMenu: `text-soft-400` is about 2.5:1. They are hidden
  on touch screens.
- **A `search` landmark,** not a toolbar. A toolbar has one tab stop and arrow keys, which breaks
  typing in the search field.
- **Two lines below 860 px** of its own width. Figma shows only 1104 px.
- **Stand-ins:** `ButtonGroup` for Segmented Control and `Dropdown` for the "Sort by" Select. Both are
  components of their own in Figma, not built yet.

## FilterPanel (Figma: Vertical Filter Items, Header and Footer [1.1])

The agent answered the step 3 questions as product designer (27 Dec 2026).

- **Observed in Figma:** items (3 states), one header, one footer. Real uses: 7 panels with 35 items,
  7 headers and 7 footers. The second prototype opens the panel from the Filter button of the bar.
- **`FilterPanel` holds the parts.** The panel is not a Figma component, but every block has it, and
  the keyboard and the names only work when one component connects the parts.
- **Vertical tabs:** an item shows one section, so screen readers get tabs with their panel. Arrow
  keys show a section at once, because nothing has to load.
- **`section`, not `value`,** says which one shows. In a filter, "value" sounds like the choices.
- **The header is part of `FilterSection`,** and the footer is a prop with two normal `Button`s. They
  always come together in Figma.
- **`FilterGroup`** gives the space and the gray titles that the blocks draw with loose frames.
- **A form with `onApply`,** so Enter works in a field, and then it closes, like DatePicker. Enter in
  the search field does nothing. The draft lives in the product, which knows its filters.
- **Two ways to clear:** the link in the header is for one section, the footer is for all. Figma names
  both "Clear". The examples say "Clear all" in the footer.
- **One height for all sections:** the highest one, up to 536 px, the highest block. In Figma each
  block has its own height, so Clear and Apply would jump. Hidden sections keep what people typed.
- **`badge` on items:** Figma has no sign of a filter that is on while another one shows.
- **A modal dialog,** as in DatePicker: people finish or leave a draft. It lines up with the end of the
  button, 16 px below, as in the prototype. It opens above when only that fits.
- **Below 600 px** the list is a row that scrolls, above the choices. Figma has no phone version.
- **`inline`** shows the panel in the page or a Drawer, as the blocks do.
- **A thin line around the panel** next to the shadow, as in the prototype. Without it the edge is hard
  to see in dark mode.
- **Group titles use `text-sub-600`,** as in Divider and Drawer. Item icons keep `icon-soft-400`,
  because the text next to them says the same.
- **Stand-ins:** `Checkbox` for Radio, which was not built then, and `DateRangePicker` for the month picker, which
  is not built yet.
  A calendar in a section loses its own card.

## Label (Figma: Label [1.1])

The agent answered the step 3 questions as product designer (28 Dec 2026).

- **Observed in Figma:** more than 266 labels outside the documentation, all in the Normal state.
- **For fields this system does not have.** `TextInput` and the other form components keep their own
  `label`, `hint` and `error`, which connect themselves. A test compares the look of both, so they
  cannot drift apart.
- **`Label` is a `<label>` only with `htmlFor`.** Without a field it is a `<span>` for `aria-labelledby`.
- **`info` is a slot for a button, off by default.** Figma shows an information icon on every label,
  but an icon alone cannot be opened with the keyboard or on a phone. It is outside the `<label>`, or
  its name would become part of the name of the field. `actions` is the same for "Help?".
- **No disabled look:** Figma's is 1.5:1 and is never used. People must be able to read which field is off.

## HintText (Figma: Hint Text [1.1])

The agent answered the step 3 questions as product designer (28 Dec 2026).

- **For fields without their own `hint`**, for the same reason as `Label`. A test compares it with `TextInput`.
- **`disabled` only changes the icon**, because the text often says why the field is off.
- **Error text** is `red-700` / `red-300`, and the icon is `error-warning-fill`, both as in `TextInput`.
  Figma uses the same icon for a hint and an error, so only the color would tell them apart.

## PasswordStrength (Figma: Password Strength [1.1])

The agent answered the step 3 questions as product designer (28 Dec 2026).

- **Observed in Figma:** in the Password input and in the Change Password card.
- **No default rules.** Figma shows an uppercase letter, a number and 8
  characters. A default that the server does not check would mislead people. The docs recommend length
  over complicated rules, as NIST SP 800-63B does.
- **Strength from the rules:** all met is strong, more than half is moderate, the rest is weak. This
  gives Figma's four pictures with its three rules. `strength` replaces it for a better check.
- **"Must contain:"** replaces Figma's "Must contain at least;", because each rule already says "at least".
- **Hidden words:** "met" and "not met" after each rule, and "Password strength: strong" when it
  changes. In Figma only colors and icons say it.
- **Bars** use `radius-2`; Figma has 1.2 px, which has no token.

## KeyIcon and PaymentIcon (Figma: Key Icons [1.1], Payment Icons [1.1])

The agent answered the step 3 questions as product designer (28 Dec 2026).

- **Observed in Figma:** 58 key icons, 36 of them gray, Stroke and 40 px. So those are the defaults,
  where Figma starts with 64 px.
- **`size` in pixels**, as in `Avatar`, because the two stand next to each other in the same rows.
- **`sky`, not Teal:** Figma's "Teal" uses the sky tokens (`state/verified`). `Badge` and `ChartLegend`
  have a real teal, so the same name must not give two colors.
- **Decorative by default:** the text next to it says the same. `aria-label` makes it an image.
- **`PaymentIcon` is its own component**, so an agent or developer picks "water" and cannot pick a
  different color each time. `donation` replaces Donate, because the others are nouns too.
- **An unknown category** from untyped code is a gray document, with a warning.

## ContentLabel and ContentCard (Figma: Content Label [1.1], Content Card [1.1])

The agent answered the step 3 questions as product designer (28 Dec 2026).

- **Observed in Figma:** Content Label is the title of cards (Notification Preferences, Change
  Password) and a row for a person. Content Card is not used outside its documentation.
- **`headingLevel`** has no default. A title of a card must be a heading, but a person in a list must
  not, and the component cannot know which it is.
- **`leadingIcon` or `media`** replace Figma's types. Avatar, brand, company and card provider are all
  a picture that the title already names, so screen readers skip them.
- **`actions` replaces the Toggle:** Switch is not built yet, and rows also need buttons.
- **Two places for the badge**, as in Figma: at the end of a `ContentLabel`, after the title in a
  `ContentCard`, where the close button is at the end.
- **`onDismiss` shows the close button.** Figma always draws the icon. Its button is 24 px so it is
  easier to press, and the icon stays in the same place.
- **The card cannot be clicked.** `CheckboxCard` is there for choices, and a button inside a clickable
  card is hard to use with a keyboard.

## ChartLegend (Figma: Chart Legends [1.1], Chart Legend Dots [1.1])

The agent answered the step 3 questions as product designer (28 Dec 2026).

- **`ChartLegend` was added:** Figma has only the items, used in rows with 16 px between them. A list
  with a name tells screen readers what the colors are about.
- **`disabled` instead of a color:** in Figma, Disabled is a color, used while a chart has no data. In
  code the series keeps its color for later. The text stays `text-sub-600`; Figma's gray is 1.5:1.
- **Not a filter:** nobody presses a legend in Figma. A legend that hides series needs a real control.
- **Recommended order: blue, orange, sky, then pink.** Measured with a color blindness simulation
  (OKLab distance x 100, 8 or more is good): blue, orange and sky are 18 or more apart in light and
  dark for the usual kinds; blue and purple are 1; red and green are 5 to 6; green and orange 7. Figma
  often uses blue, sky and purple together, which many people cannot tell apart.
- **Low contrast on white:** sky, teal, yellow and green are about 2:1, and orange is 2.8:1. The colors stay as in Figma, and
  the docs ask for names or numbers next to the chart.
- **Dot shadow:** `regular-shadow-x-small` replaces Figma's raw `0 2px 4px` shadow, which has no token.
- **High contrast mode keeps the dot colors**, because the chart is also drawn with them.

## Modal (Figma: Modal Header, Modal Footer, Status Modals and Modal Overlay [1.1])

The agent answered the step 3 questions as product designer (28 Dec 2026).

- **Observed in Figma:** a header (6 types, 2 sizes), a footer (7 types), a status modal (4 types, 2
  alignments) and an overlay. Real uses: 7 blocks, 4 examples and a prototype. Of 11 footers there, 8
  are Stretch. Of 8 headers, 7 have an icon and a description.
- **Five parts:** `Modal` and `ModalBody` are not Figma components, but every block has them, and
  closing, focus and scrolling only work when one component connects the parts. The names and props
  are those of Drawer.
- **The overlay is built in,** as the backdrop of a native modal `<dialog>`. As a component, people could
  forget it, and the page behind it would stay usable. Its blur of 10 in Figma is `blur(5px)` in CSS.
  It is off when people ask for less transparency. Drawer has the same color without a blur.
- **`StatusModal` is a component of its own,** not a type of `Modal`. It has another layout, no close
  button and another role. For a status with more content, such as a list of errors, `ModalHeader` has
  `status`.
- **`alertdialog` for `error` and `warning`,** the same split as `Alert`. A click outside does not close
  these: a stray click is not an answer. Escape does, because it is a clear choice.
- **`status` is required.** It decides the role, so there is no safe default.
- **No `feature` status.** The overview text mentions it, but the component does not have it.
- **No `type` or `size` props on the header and footer:** `description`, `leadingIcon`, `status` and
  `leadingContent` decide, as in Drawer. Figma calls the header sizes 80 and 56, but they measure 72, and
  52 or 56. Code follows the measurements.
- **The footer stretches its buttons by default,** unlike Figma's Basic, because real uses do.
- **One width, 440 px,** as in the Figma components. The blocks are 400, 440 or 480 px, too close to be a
  choice. A product can set another width with `style`.
- **One look for the panel:** a 1 px line, as in Status Modals. The blocks have none, and lose their edge
  in dark mode. The shadows differ as in Figma.
- **Focus starts on the modal,** as in Drawer. The examples put it on the field, or on Cancel before
  something that cannot be undone.
- **Smallest header (52 px):** the close button is centered on the title. In Figma it is 2 px lower.
- **Text wraps and buttons go below each other** when they do not fit. Figma cuts long text.
- **The icons are hidden from screen readers.** "Error: Delete Atlas?" would be wrong: nothing went
  wrong yet. The title must say it.
- **"Close", not "Cancel", after a payment.** The Figma example has "Cancel", with nothing to cancel.
- **Motion:** a fade of 200 ms, as in the prototype. None with reduced motion.
- **Known limits:** a toast is under an open modal, so say it inside. The red filled `Button` is below
  4.5:1 (see "Button contrast"). Switch, Stepper Dot, Tag and Segmented Control in the blocks are not
  built yet.
- **Shared behavior:** opening, closing and focus are in `src/internal/ModalDialog.tsx`, a copy of what
  Drawer does. Drawer can move to it later; that was not changed here.

## NotificationFeed (Figma: Notifications Header, Tab Menu, Items and Footer [1.1])

The agent answered the step 3 questions as product designer (28 Dec 2026).

- **Observed in Figma:** a header, a tab menu (2 to 4 tabs), an item (4 types, 2 states) and a footer. Real
  uses: one example of 540 px and four blocks of 289 to 440 px.
- **The name is `NotificationFeed`.** `Notification` is already the message of `notify()`, and "feed" says
  that it stays. The parts are named as in `Drawer` and `Modal`.
- **Two parts that Figma does not have:** `NotificationFeed`, the panel, and `NotificationFeedList`. Closing,
  focus, scrolling and the arrow keys only work when one component connects the parts.
- **Next to a button it is a modal dialog,** like `FilterPanel`. It has tabs, links and buttons, so a menu or a
  tooltip would be wrong. With `inline` it is a region in the page.
- **No `type` prop on the item.** The `children` decide: buttons, `NotificationFeedFile` or
  `NotificationFeedMessage`. A type could disagree with its content.
- **`unread` with a red dot.** The items have no such property, but the example has a red avatar status on
  exactly the two new rows. The blocks use a blue dot. The dot has the size and place of the `Avatar` one, and
  works on any picture. Screen readers hear "Unread".
- **The row is one link, and its buttons sit above it.** Figma does not say where a row goes. A link around the
  buttons would be invalid.
- **The arrow keys work,** because the footer promises it. They do not wrap, so people notice the end. Tab still
  goes everywhere. The hint is hidden on touch screens.
- **The space for the row button is always there.** In Figma the button only exists on hover, and the text would
  wrap again when it appears. On touch screens it always shows, because there is no hover.
- **A string as title is bold, and other titles are gray with `<strong>` names,** as in the blocks and the items.
- **The tabs live here** until there is a general Tab Menu component. They can use it later without changing props.
- **Small differences from Figma:** the gap next to the picture is 16 px, not 15, which has no token. The size of
  a file is `text-sub-600`, not `text-soft-400`, which is below 4.5:1. The large corners of a message are 8 px,
  not 10, as on a file. The red of the count is the darker one of `Badge`.
- **A 1 px line around the panel.** Figma has only a shadow, and the panel loses its edge in dark mode.
- **At most 604 px high,** the height of the example. Then the rows scroll. Below a button it takes the room that
  is left; with less than 320 px left it covers the button.
- **`fullWidth` on the footer** for "See all notifications" and "Archive all" in the blocks.
- **When a row with focus goes away,** focus moves to the row that takes its place, so people can go on.
- **Shared behavior:** `src/internal/placeNextTo.ts` places the panel. `FilterPanel` and `Dropdown` can move to it
  later; that was not changed here.
- **Not in the component:** loading more rows, groups by day, and announcing new rows. `notify()` announces.

## Pagination (Figma: Pagination Group and Pagination Cells [1.1])

The agent answered the step 3 questions as product designer (28 Dec 2026).

- **Observed in Figma:** a group (3 types, 3 on/off options) and a cell (4 states, 2 shapes). The only real
  use is under a table of members, with everything on.
- **One component.** The cells follow from `page` and `pageCount`. As a component of their own, people could
  forget the current page, or leave a gap in the numbers.
- **Links or buttons.** `getHref` makes links, which work with Back, sharing and a new tab. `onPageChange`
  makes buttons, for a list without its own address.
- **The current page is gray with dark text.** The cells have a Selected state (white, with dark text), but
  every group in Figma uses Hover (gray) for the current page. White with a border looks almost like the other
  cells. The mix is the same as in `ButtonGroup`.
- **The "…" has no border** in the separate looks. In Figma it looks like a button, but it does nothing.
- **Always seven cells from eight pages on,** as in Figma ("1 2 3 4 5 … 16"). Next stays under the pointer.
- **`fullRadius` and `joined`, not a `type`:** `fullRadius` has the same name on `CompactButton`. Joined cells
  share one border, so `fullRadius` does nothing there, and a warning says so.
- **The arrows are round too with `fullRadius`.** In Figma their corners are 8 px, so on hover a square would
  show next to circles.
- **Advanced is two props.** "Page 2 of 16" is built in. The page size is `trailingContent`, because it is a
  Compact Select, which is not built yet. The example uses `Button` with `Dropdown`.
- **The Disabled state is for the arrows** on the first and last page. A number is never disabled: all pages exist.
- **They stay in the row, and buttons keep the focus.** A link on the last page stops being one, so the focus goes
  to the number of that page.
- **Phones:** 11 cells need 432 px. Below 480 px "Page 2 of 16" takes the place of the numbers, and the arrows to
  the previous and next page always show. From 1000 pages on this happens below 680 px.
- **The new page is announced,** because the focus stays on the arrow and nothing else would say it.
- **Focus outline added:** Figma has no focus state. It is the one of `ButtonGroup`.
- **Not in the component:** a field to type a page, and scrolling to the top of the list.

## ProgressBar and CircularProgressBar (Figma: Progress Bar, Progress Bar Label, Progress Bar Line, Circular Progress Bar [1.1])

The agent answered the step 3 questions as product designer (28 Dec 2026).

- **Observed in Figma:** a bar (11 percentages), its line (5 colors), a label around it (2 types) and a circle
  (5 sizes, 5 percentages). The examples are two uploads and two limits of a plan. The circle is not used.
- **Two components, not four.** The line is never alone, and the label is a bar with text. "On Right" is the
  bar without `children`, because the title disappears there.
- **`value` and `max`, not a percentage.** The "9 of 10" example in Figma is drawn at 60%, which is what happens
  when people set the bar and the text apart. Here the bar follows the numbers.
- **`status`, not `color`:** the Figma guidelines use the colors for "error, success, and more". The names are
  the ones of `Alert`. "Empty" is `value={0}`.
- **One blue.** In Figma the bar uses the information color and the circle the brand color. They look the same
  only while the brand is blue. With an orange brand the circle would look like a warning. Both use information,
  as `FileUploadCard` does.
- **The circle has `status` too.** Figma gives it no colors, but a limit can be almost full there as well.
- **`role="meter"` for an amount.** Two of the four Figma examples are limits, not progress: nothing gets done.
  It is a choice, because the numbers cannot tell.
- **The percentage is rounded down.** 99.6% is 99%, because people read 100% as done.
- **A dot at the start.** The line is at least 6 px wide above 0, so people see that it started.
- **No bar without a value.** Figma has none, and `loading` on buttons covers short waits.
- **Color contrast:** green and orange are below 3:1 on the track, so the value shows as text by default, and
  `warning` and `error` without words give a warning.
- **`FileUploadCard` keeps its own bar** for now. It looks the same, and it was there first.

## Popover (Figma: Popover and Popover Footer [1.1])

The agent answered the step 3 questions as product designer (28 Dec 2026).

- **Observed in Figma:** 12 types, which only differ in where the tail is, and a footer with 3 types. Real
  uses: two examples, both a step of a product tour ("Step 2 of 4", Back, Next).
- **`side` and `align` instead of 12 types.** Figma names where the tail is. In code, people know where they
  want the popover, so "Top Left" is `side="bottom"` and `align="start"`. `align` is the word Dropdown uses.
  The guidelines count 8 places. Code follows the component.
- **`start` and `end`, not left and right,** so they turn around in right-to-left languages.
- **The tail points at the middle of the button.** In Figma it is 40 px from the corner. Next to a narrow
  button the popover moves a little to keep that. Next to a wide one the edges line up and the tail moves. It
  disappears when the button is scrolled away.
- **It finds another side by itself** when there is no room, then scrolls. The rules are in
  `src/internal/placeOnSide.ts`, so Tooltip can use them. `placeNextTo.ts` has no sides and no tail.
- **12 px from the button,** so the tail does not touch its focus ring. Without a tail 10 px, as in Dropdown.
  Figma does not say.
- **320 px wide on every side.** Figma has 312 px plus the tail for left and right, only because its frame
  is 320 px.
- **Not modal:** a native popover in the top layer, with `role="dialog"`. The page stays usable, because people often
  need what is next to it.
- **It opens on click, not on hover.** The overview text mentions both. A phone has no hover, and the buttons
  inside would be hard to reach. Hover is for Tooltip, a component of its own in Figma.
- **`dismissOnOutsideClick={false}` for tours.** Otherwise a stray click ends the tour. A click outside and
  moving on with Tab are one prop, because both mean that people went on with the page.
- **Focus starts on the popover** and goes back to the button. A new `anchor` counts as opening it again, so
  screen readers say the new title and `autoFocus` works at every step of a tour.
- **`title`, `description` and `leadingIcon` are props** and not parts, unlike Modal: Figma has them in one
  component, always in the same place. Other content is `children`.
- **`dismissButton` can hide the close button,** as in Figma. A warning says when nothing else closes it.
- **The footer has the names of `ModalFooter`.** Its buttons are at least 80 px wide, as in Figma, so "Back" and
  "Next" are equal.
- **The dots of the Stepper footer are not included.** Stepper Dot is a Figma component of its own (479:14398)
  and now `StepperDots`, which fits in `leadingContent`. Both Figma examples have "Step 2 of 4" as text,
  which says more.
- **Without an icon,** the close button is in line with the title. In Figma it would be 4 px higher.
- **Long text wraps and buttons go below each other** when they do not fit.

## Radio (Figma: Radio [1.1], Radio Label [1.1], Radio Card [1.1])

The agent answered the step 3 questions as product designer (28 Dec 2026).

- **Observed in Figma:** 14 blocks have radios, always 2 to 9 options under a question or a title. They use
  sublabels, descriptions, badges and cards; the link and Flip are only in the documentation.
- **`RadioGroup` is only in code.** Radios only work together: they need one name, one question and one
  answer. Figma draws the title as loose text. It is a `radiogroup`, not a `<fieldset>`, because only that
  role can be required or invalid for screen readers.
- **The answer is on the group,** `value` and `onValueChange`, not `checked` on each radio. With `defaultValue`
  the browser keeps the answer, so a plain form and its reset work.
- **Same props as Checkbox and CheckboxCard,** so knowing one is knowing both. `value` is added, and
  `indeterminate` does not exist. The CSS is a copy; the story "Look the same as Checkbox" fails when text or
  cards become different.
- **Description and name:** the description is not part of the accessible name, so it is read once. On `Checkbox`
  it still is, which is an open question there.
- **No answer at the start is possible.** Figma always shows one chosen. A reason or a consent must be theirs.
- **Error:** Figma has none. `HintText` shows it below the options, and the circles keep their color, because
  no single option is wrong.
- **Spacing:** 12 px between options and cards, 16 px with descriptions. Figma has 12, 16 and 20.
- **The question description is 14 px,** as in the block "What design role are you looking to fill?".
- **Drawing:** with tokens, as in Checkbox. The dot is `bg-white-0`, so it is dark in dark mode, as in the Figma
  example. The inner shadow is `alpha-black-alpha-10` for `#1B1C1D1F`, which has no token.
- **The ring of an option that is not chosen is light** (`bg-soft-200`, about 1.2:1), as in Figma and Checkbox. The
  label next to it says what it is. A darker ring should change both components, so that is the owner's call.
- **Focus and disabled cards:** an outline around the card, and disabled does not imply chosen, as in
  `CheckboxCard`. Figma's disabled Company card has an active circle, which we read as a mistake.
- **Not built:** the small tiles in a row and the gray rows of two blocks. They are not components in Figma.

## Rating (Figma: Rating & Review [1.0], Rating Items [1.0], Rating Cell [1.1], Rating Bar Area [1.1], Rating Bar [1.1], Rating Bar Items [1.1])

The agent answered the step 3 questions as product designer (28 Dec 2026).

- **Six Figma components become three:** `Rating` shows a rating, `RatingInput` and `RatingBar` ask for one. Rating
  Items and Rating Bar Items are parts, and Rating Bar Area is `RatingBar` with `comment`.
- **`symbol`, not `type` or `icon`:** `type` is the HTML attribute of buttons and inputs, and `icon` is an `<Icon />`.
- **Always five,** as in every Figma example. A `max` would need other layouts, and 0 to 10 is another question.
- **Native radio buttons** in a `radiogroup`, so the keyboard, forms and resets work. `null` means no answer yet.
- **Halves only in `Rating`.** An average has decimals; an answer is a whole number. 4.3 is drawn as 4.5, and
  screen readers hear 4.3.
- **Empty stars are the outline** (Rating Items: Empty Line), because the half star has the same outline. The
  cells use the filled gray one, as in Figma.
- **Half shapes are the filled icon, cut in the middle,** over the outline. The icon set has no half heart. In
  right-to-left languages the other half is filled.
- **Colors are `yellow-500` and `red-500`,** as in Figma, also in dark mode. The gray of empty symbols
  (`stroke-sub-300`) is about 1.5:1 on white, and yellow about 1.8:1. The number next to a `Rating` says the same.
- **The pointer shows what a click chooses:** symbols fill up to it, and the ones after it look empty. Figma only
  draws the hover of one cell. In the bar the preview is gray, as in Figma. Touch screens have no preview.
- **A chosen emoji:** Figma only adds `bg-weak-50`, which is about 1.07:1. The other emojis also fade to 40%.
- **Emojis are characters, not pictures.** Figma has Apple's pictures, which a product may not ship. They look
  different on each device. Pick Emoji is not built: the order from worst to best has the meaning.
- **Names of the options** are "1 out of 5", or "Very bad" to "Very good" for emojis. `optionLabels` replaces them.
- **Numbers need a `description`** that says which end is good. Without it there is a warning in development.
- **Round corners:** Rating Bar alone has none in Figma, because it sits in Rating Bar Area. In code both have 12 px.
- **Added:** `label`, `description` and `error`, as in `RadioGroup`; a focus outline; and a disabled look, with
  the grays of the other fields. Spacing below the question is 10 px, as in the Blocks.
- **Sizes:** the cells share the width up to 360 px, as in the Blocks; a single Figma cell is 56 px. The bar fills its container.
- **Not built:** the bars per star, the stars with words, and the numbers in circles from the Blocks. They are not
  components in Figma. `ProgressBar` has no yellow.

## ScrollArea (Figma: Scroll [1.1])

The agent answered the step 3 questions as product designer (30 Dec 2026).

- **The box, not the scrollbar:** Figma draws only the bar. In code a bar alone does nothing, so the component holds
  the content. The name is the usual one for this, and says that something goes inside.
- **The browser scrolls.** We only change how its scrollbar looks. A bar made with JavaScript would look the same
  everywhere, but must copy the wheel, touch, keyboard, dragging and right-to-left behavior.
- **Firefox and phones** keep their own scrollbar. Firefox gets a thin one in our colors.
- **`visualStyle`:** Figma's Default is `stroke`, because it is white with a line. Lighter is `lighter`, the gray
  look of the other components. The guidelines call Lighter more minimal, but it is drawn stronger. We follow the drawing.
- **No `orientation`:** the content decides. Figma has only the vertical bar; the horizontal one is the same, turned.
- **Colors are Figma's while nobody uses it:** about 1.2:1 for `stroke` and 1.4:1 for `lighter`, which is hard to
  see. Under the pointer, with keyboard focus or with `prefers-contrast: more`, the thumb is `icon-sub-600` (about 6:1 or more).
- **A `region` and a Tab stop only while it scrolls,** as in `ModalBody`. Safari does not give one by itself.
- **`maxHeight` is a prop,** because a box without a height limit never scrolls, which is the usual mistake.
- **`className` and `style` go to the box, `ref` and events to the part that scrolls,** as in the form fields. The
  box is needed: browsers draw scrollbars over round corners.
- **The shortest thumb is 32 px,** so it can still be grabbed in a very long list. Figma has 80 px in one example.
- **Its visual tests have their own browser** (`src/visual/scrollbars.visual.test.tsx`). Playwright hides scrollbars.
  Showing them in every test changes 12 pictures of other components, which are fine as they are.
- **Other components keep their own scrolling.** Using this look in `Modal`, `Dropdown` and the others is the owner's call.

## Select (Figma: Select [1.1], Compact Select [1.1], Compact Select for Input [1.1], Inline Select [1.1])

The agent answered the step 3 questions as product designer (30 Dec 2026).

- **Three components for four Figma sets.** "Compact Select for Input" only works inside a Text Input, so it is
  `CompactSelect` in `leadingSelect` or `trailingSelect` of `TextInput`. It takes size and `disabled` from the field.
- **`TextInput` got two optional props** for that, `leadingSelect` and `trailingSelect`. Fields without them do not
  change. This builds the Phone, Dropdown and most of the Amount type. A "€" before the number is still not built.
- **Options are children,** `SelectOption` in `SelectGroup`, with `value` and `onValueChange` as on `RadioGroup`. The
  Figma types only change the picture, so they are `media` or `leadingIcon` on the option.
- **Our own list, not the native one.** Figma shows pictures, muted text and a check in the list, and no browser but
  Chrome can style a native one like that. A phone also shows our list, not its wheel. A hidden native
  `<select>` sends the answer, takes autofill and checks `required`.
- **The list is not a component in Figma,** only in the examples and the prototype: rows of Dropdown Items, 10 px below
  the field and as wide. It is at least as wide as the field and at most 300 px or the field, and shows 8.5 rows, so
  people see that there is more.
- **Missing answer:** the browser's message would be lost when the focus moves to our button, so it shows as the
  error of the field, in the language of the browser.
- **`shortLabel` is new.** Figma writes "USD" and "+1" in the small field, which is not enough in a list. Screen readers
  always get the whole text.
- **Compact shows only the picture** when the option has one and no `shortLabel`, as in Figma.
- **No answer can be taken back by itself.** An option with an empty value ("Nobody") does it.
- **`badge` is on the option,** not on the field, so it can only say something about the answer. The field shows it too.
- **`CompactSelect` has no `error`.** Figma only draws the red line, and there is no room for a message. `aria-invalid` draws it.
- **Tab chooses the current option,** as in the ARIA pattern for a select. Unavailable options can be reached, as in `Dropdown`.
- **Card logos are 20 px high** in the field, as in the list. Figma has 24 there and 20 in the list.
- **Colors:** muted text is `text-sub-600` for `text-soft-400`, and error text is `red-700` / `red-300`, both as in
  other components. The hint of a disabled field stays readable, as in `TextInput`.
- **Focus:** the field has the ring of Figma. `InlineSelect`, a select inside a `TextInput` and the current row get an
  outline, because Figma shows no difference there.
- **Not built:** several answers and a search in the list. Figma has neither.
- **Other components keep their stand-ins:** `FilterBar` ("Sort by") and the `Pagination` example still use `Dropdown`.
  Changing them is the owner's call.

## Slider (Figma: Slider [1.1], Range Slider [1.1])

The agent answered the step 3 questions as product designer (30 Dec 2026).

- **Two components,** `Slider` and `RangeSlider`, as in Figma. One number and two numbers have other props, and a range
  is a group with two controls for screen readers.
- **Native range inputs,** invisible over our own track. They bring the keyboard, touch, right-to-left and plain forms.
  In a range, each input takes the presses up to the middle between the thumbs, so no pointer code is needed.
- **A range is `{ start, end }`,** as on `DateRangePicker`. `min` and `max` are already the ends of the track.
- **`onValueCommit` is new.** `onValueChange` runs many times while people move, too often for a search or a save.
- **The thumb stays inside the track.** In Figma it sticks out up to 8 px at the ends, where a card would cut it off or
  a page would scroll sideways.
- **A gray thumb only means `disabled`.** Figma has it at 0% too, and says so for the range ("Selecting 0% for both
  ranges puts it into a disabled state"). But 0 is a normal answer that people can change.
- **`valueDisplay` replaces two Figma switches.** The number shows as text or as a tooltip. Both at once say it twice.
- **The number is the value,** as in the blocks. In the component, Figma has the same "500" for every percentage.
- **Tooltips get their own room** above the track. In Figma they lie over the line of the label, and cover it at a low
  number. They stay inside the slider and next to each other, and equal numbers share one.
- **The tooltip is part of the slider.** The system has no Tooltip yet. It would not fit anyway: this one always shows.
- **`marks` come from a block,** "Upgrade to enterprise". They sit at their real place, not at equal gaps.
- **No `required` and no `error`:** a slider always has a number, and `min` and `max` keep it right.
- **Colors:** muted text is `text-sub-600` for `text-soft-400`, as in other components. The disabled fill and dot are
  `stroke-sub-300`. The focus outline is the one of other small controls.
- **Not built:** a vertical slider and more than two thumbs. Figma has neither.

## StepIndicator (Figma: Step Indicator Horizontal, Vertical and Sidebar, Stepper Dot [1.1])

The agent answered the step 3 questions as product designer (31 Dec 2026).

- **One component for horizontal and vertical,** with `orientation`. Figma needs two, but the steps and states are the
  same, and a product can change it on a small screen.
- **`step` on the parent sets every state.** In all eight product screens that were read, the steps before the
  current one are completed and the rest wait. A state on each item, as in Figma, can contradict itself.
- **`step` and `stepCount`** match `page` and `pageCount` on `Pagination`, and start at 1.
- **`step` can be one more than the last step.** Figma has no look for "everything is done", but its pieces show it: a check on each.
- **`completed` on an item is for exceptions:** someone goes back to step 1 after step 3, or skips a step.
- **Any number of steps.** Figma stops at five. The docs advise three to five, and nothing breaks with more.
- **Steps can be links or buttons.** Figma shows no way to go back, but people expect to press a completed step. Only
  `href` or `onClick` makes one pressable, because the next steps often need the answers before them. Hover and focus are new.
- **An ordered list, not a `nav`.** Most steps are not links, and a landmark for them would be noise.
- **The panel** is `StepIndicatorSidebar`. The contact button and the copyright line are `footer`, because products need other things there.
- **`StepperDots` in the plural,** because one component draws all dots. They cannot be pressed: 8 px is far below the 24 px target size.
- **Colors:** muted text is `text-sub-600` for `text-soft-400`, as in other components. A white number on `primary-base`
  is 2.8:1 in orange and 2.5:1 in sky, so the current circle takes the darker fill, as on `DatePicker`.
- **Low contrast, kept from Figma:** the white check on green is 2.4:1 (2.9:1 in dark), and the gray dots are 1.2:1. A completed
  step also loses its number and says "completed" to screen readers, and the dots have a name with both numbers.

## TabMenu (Figma: Tab Menu Horizontal and Vertical [1.1])

The agent answered the step 3 questions as product designer (31 Dec 2026).

- **Observed in Figma:** 48 menus on the HR and Finance pages, and seven in the examples and the prototype. Rows go
  between the settings pages, and one is on the calendar. Columns go between the parts of one settings page.
- **Links and tabs look the same and work differently.** Pages need links: a new window, the back button, one Tab
  stop each. Content on the same page needs the tabs pattern, with panels and arrow keys. One role for both would tell
  screen readers something wrong, so being inside `Tabs` decides, and not a prop that can contradict the `href`.
- **`Tabs` adds no element,** because a column and its content are often in different places of the layout.
- **`aria-current="page"` marks a link,** as `aria-pressed` does on a button. The look follows it, so the `NavLink`
  of a router works without more code.
- **One component for both directions,** as `StepIndicator`. `title` and `visualStyle` belong to a column. In a row, the title is only the name.
- **`visualStyle`: `stroke` for Card and `ghost` for List,** the names the system has for "with a box" and "without".
- **`title`, not `divider`.** Figma has a Text Divider there, but it is the title of the list, and it gives the menu its name.
- **The arrow is automatic.** Every column on the product pages has it on the active tab and only there, and no row
  has it. A prop for an icon at the end would invite an arrow on each tab.
- **`actions` only in a row,** as in Figma, which uses it for the button that opens the calendar.
- **Hidden panels stay on the page,** so a form in parts keeps what people typed. Whoever wants to load one at a time
  uses one `TabPanel` with the value of `Tabs`.
- **The arrow keys show a tab at once,** as in `FilterPanel`, because the content is usually there already.
- **A panel is a Tab stop,** so people can scroll and read content that has no links or fields.
- **On a small screen the row scrolls,** and starts at the tab that is on. Figma has no phone version.
- **Differences from Figma:** the title is `text-sub-600` for `text-soft-400`, as in other components. The blue line ends
  with the gray one, not 1 px below, or the row that scrolls would cut it off.
- **`NotificationFeedTabs` and `FilterPanel` keep their own tabs.** They can use this one later without changing props.
- **Not in the component:** disabled tabs (leave the tab out, or explain in its panel), and tabs that people close or move.

## Table (Figma: Table Row Cell, Table Header Cell and Sorting Icons [1.1])

The agent answered the step 3 questions as product designer (31 Dec 2026).

- **Observed in Figma:** 238 cells and 39 headers on the HR and Finance pages, and six tables in the blocks. HR uses rows
  of 64 px and Finance 48 px. The first cell of every row has the name, in bold, and nearly every column can be sorted.
- **A real HTML table.** Figma builds rows from cells of a fixed width. In code the browser keeps the columns in line,
  and screen readers need `table`, `th` and `scope` to say which column a cell is in.
- **Parts, not `columns` and `data`.** Every table of the file has other things in its cells, and parts let products
  use the components they know. A data grid with sorting, filters and paging inside is a different component.
- **The table does not sort.** Products often sort on a server. `sort` shows the order and `onSortChange` asks for another one.
- **`media` and `children` instead of 6 booleans and 8 kinds of Misc.** The pictures and controls are components already.
  Components in a cell get 8 px between them, and text stays a sentence.
- **`rowHeader` is not `priority="leading"`.** The HR page also has a bold project name in the same row. Only one cell names the row.
- **`selectedRows` on the table,** as `value` on `RadioGroup`. One place knows what is selected, so "select all" and its
  mixed state cannot be wrong. It changes only the rows on the page, because people cannot see the others.
- **The checkbox has a column of its own.** In Figma it is inside the first cell. This way the header is in line with
  the text of the rows: Figma has 10 px after the box there, and 12 px in the rows. The whole cell is the click target.
- **A selected row only has the checked box,** as in Figma, which gives it no other color.
- **`labelHidden` for Empty.** A column without a name leaves screen reader users guessing.
- **`disabled` on the whole header,** as Figma shows it: with no rows, nothing can be sorted or selected. The buttons keep
  the focus, because sorting often loads the rows again.
- **`minWidth`** is new. Figma has no phone version, and a table that only gets narrower breaks names into pieces. It
  uses `ScrollArea` inside, so the scrollbar is the same everywhere.
- **`align="end"`** is new. Figma puts amounts at the start, where digits do not line up and are hard to compare.
- **Differences from Figma:** the column in use has a darker name and arrow, because all arrows are `icon-soft-400` there
  (2.4:1). Long text wraps, and Figma cuts it off with "…", which hides it from people who zoom. All cells have 12 px at
  the end, for 12 or 20 px.
- **Low contrast, kept from Figma:** the arrows of the other columns. The button also has a name, and they get darker on hover.
- **Not in the component:** the Toggle cell (there is no switch yet), rows that open, a header or column that stays in
  place while scrolling, and a message for no rows, because its text and place depend on the product.

## Tag (Figma: Tag [1.1])

The agent answered the step 3 questions as product designer (31 Dec 2026).

- **Observed in Figma:** 96 variants (6 types, 4 states, 2 styles, with and without an "x"). Real uses are 25 search
  filters in the command menu, 18 words in the Tag Input field and one country in a chart. All but the last have the "x".
- **What it does decides the element.** `onDismiss`, `onClick` or `href`, one at a time. Figma draws all tags the same,
  but a button inside a button or a link does not work with a keyboard.
- **`onDismiss`, not `onRemove`:** it is the name Alert, Banner and ContentCard use for an "x".
- **`TagGroup` is new.** Tags always come in groups with 8 px between them. A list also says how many there are.
- **The group moves the focus.** The "x" goes away with its tag, and the keyboard would start again at the top of the
  page. The next tag takes the focus, or the one before. If something else has it already, such as a dialog, nothing moves.
- **`leadingIcon` and `media`** for the 5 types with a picture, as in CheckboxCard and DropdownItem.
- **Gray is `lighter`,** as in the other components. `stroke` is the default, as in Figma.
- **No `active` prop:** the look follows `aria-pressed`, `aria-expanded` or `aria-current`, as in CompactButton. Figma
  also draws it with an "x": code shows it while the "x" has the keyboard focus.
- **The "x" is `icon-sub-600`,** because `icon-soft-400` is about 2.5:1 and a control needs 3:1. The icon before the
  label keeps the Figma color, because it is decoration.
- **The sublabel is `text-sub-600`** for `text-soft-400`, as in ContentLabel. Its lighter weight still sets it apart.
- **No hover on a tag that does nothing.** With an "x", the hover starts on the "x", because the text cannot be pressed.
- **Focus ring around the whole tag,** also for the "x". Figma has no focus state.
- **Long labels wrap.** Figma does not show any. Cutting them off would hide them.
- **Disabled is 1.4:1,** as in Figma. The tag is then an `aria-disabled` group, so screen readers hear it. The docs
  advise to leave `onDismiss` out for a tag that nobody may remove.
- **Not in the component:** the Tag Input field, which has its own Figma set on the Text Input page. The first example
  does the same with `TextInput`.

## TextArea (Figma: Text Area [1.1], Character Counter [1.1])

The agent answered the step 3 questions as product designer (31 Dec 2026).

- **Its own component,** not a type of `TextInput`: it has a counter and a handle, other corners (12 px) and no sizes,
  icons or selects. The props they share have the same names.
- **`characterLimit` stops nobody.** Figma has a counter and a red state for it. With `maxLength` the red state could
  never happen, and browsers cut off a pasted text without telling people. They can now paste, see "205/200" and make
  it shorter. The form must check the length, as the example does.
- **The counter is red only when the text is too long.** In Figma the Error state of the field keeps the gray counter
  too. A text that is too long also gives the field the red border and `aria-invalid`.
- **Counter color:** Figma uses `text-soft-400` (about 2.3:1) for 11 px text. Code uses `text-sub-600`, and the same
  darker red as `HintText`. The handle is `icon-sub-600`, because it is something people must find.
- **Counter for screen readers:** they get words ("188 characters left"), with the field. A live text speaks one second
  after the last key, and only when less than a tenth is left. On every key it would talk over people.
- **`CharacterCounter` is exported,** because it is a component in Figma and one-line fields have limits too.
- **The handle is the browser's own,** on the box around the text and the counter, so the text never goes behind the
  counter. The drawing of Figma is on top of it in Chrome, Edge and Safari. Firefox shows its own drawing. Touch
  screens have none: iPhones cannot resize, and 12 px is too small for a finger.
- **Clicks on the line of the counter** start writing. This uses `click`, because `preventDefault` on `mousedown`
  turns off the handle.
- **Height:** 112 px as in the component. The examples in Figma use 88 to 108 px, so `rows` sets others.
- **The label is always there.** Figma can hide it inside other components, such as a rating. `RatingBar` has `comment`
  for that. The info icon after the label is not built, as in `TextInput`.
- **Disabled:** the text and the counter are pale as in Figma. The hint stays `text-sub-600`, because it often says why.
- **Placeholder:** `text-soft-400`, and `text-sub-600` on hover, as in Figma.
