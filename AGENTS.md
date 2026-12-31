# AGENTS.md

Instructions for coding agents working in this repository. People are welcome to read it too.

## What this is

A React 19 design system (`@joseebasanta/agentic-design-system`) built from the Figma
file *Agentic Design System 1.1* (`jc3iyvFl45ESgrCMzprckl`). Storybook is the
documentation: https://joseebasanta.github.io/agentic-design-system/

For agents **using** the library in another product, the published docs are:

- `llms.txt`: an index of components and guides
- `llms-full.txt`: every component page with complete props and example code
- `manifests/components.full.json`: props, descriptions and story snippets per component
  (Storybook's own `manifests/components.json` holds the same data as `$ref` links)
- `tokens.md`: every token with light and dark values

All four are served at the Storybook URL above and rebuilt by `npm run build-storybook`.

## Commands

| Task | Command |
| --- | --- |
| Everything CI runs | `npm run verify` |
| Browser tests (stories, play functions, axe) | `npm test`, or `npm test -- src/components/<Name>` |
| Type check | `npm run typecheck` |
| Lint (oxlint + Stylelint token rules) | `npm run lint` |
| Component folder conventions | `npm run check:components` |
| New component | `npm run new:component -- <Name> --category <actions\|forms\|layout\|feedback> --figma <node-id>` |
| Regenerate tokens and `docs/tokens.md` | `npm run tokens:build` (CI runs `tokens:check`) |
| Storybook | `npm run storybook` (dev), `npm run build-storybook` (static + agent docs) |
| Library build and consumer smoke test | `npm run build:lib && npm run test:package` |
| Compare Figma component properties with `figma/components.snapshot.json` | `FIGMA_TOKEN=… npm run figma:drift` (add `-- --update` to accept) |
| Screenshot comparison of the Figma matrices | `npm run test:visual`, in the CI Playwright image (see the test file header); `test:visual:update` rewrites baselines |

Run `npm run verify` before you commit. It must exit 0. If you changed how a
component looks, also run `npm run test:visual`; update the baselines only for an
intended change and say so in the commit message.

## Rules

1. **API conventions** are in `docs/api-conventions.md`. The label is `children`
   (form controls take `label`), actions are `onClick`, navigation is `href`, and
   `href` decides `<a>` versus `<button>`. Do not add `as`, `behavior`, `variant`
   (except Divider) or `onAction`.
2. **Tokens only.** CSS uses `var(--ads-*)` for color, spacing, radius and shadow.
   Stylelint rejects raw values. Text styles are `ads-type-*` classes. See
   `docs/tokens.md`.
3. **Accessibility is a test.** Every story runs axe with `test: 'error'`. Never
   disable a rule globally. A tracked exception is scoped to one story, names the
   issue in a comment and is recorded in `DECISIONS.md`.
4. **Usage mistakes warn, never throw.** Put checks TypeScript cannot express in
   `<Name>.contract.ts` and report them with `devWarn`.
5. **Stories import from the package name** (`@joseebasanta/agentic-design-system`),
   which is aliased to `src/index.ts`. So do examples.
6. **Differences from Figma are documented.** Each one gets a line in the
   component MDX "Figma" section and a reason in `DECISIONS.md`.
7. **Do not publish** to npm or write to Figma (Code Connect, variables) unless the
   owner asks.

## Building a component

Follow `.claude/skills/build-component/SKILL.md` (in Claude Code: `/build-component`).
Answer the design questions yourself, as a product designer, and show the definition before
writing code. Then build, document and review it. The token audit runs only when the
component needs a token that is missing or different in code.

## Component folder

Start with `npm run new:component -- <Name> --category forms --figma 266:5251`. It
writes the folder below, registers the component in `src/index.ts`, the README
table, `componentPages` and `DECISIONS.md`, and leaves a TODO wherever Figma
decides the answer. `npm run check:components` (part of `verify`) fails while a
folder breaks these conventions. `src/components/TextInput` is the most complete
example.

```
src/components/<Name>/
  <Name>.tsx            component; JSDoc on every prop, @default on its own line, an @example
  <Name>.defaults.ts    runtime defaults; Storybook's Default column reads them
  <Name>.contract.ts    get<Name>Issues(props): string[] for devWarn
  <Name>.css            tokens only; prefix classes with ads-<name>
  <Name>.stories.tsx    title 'Components/<Name>' (see Sidebar), tags [status, category], play tests;
                        up to 5 visible stories, the rest 'test-only' (see Stories)
  <Name>.stories.css    story layout only (not linted)
  <Name>.mdx            Purpose, Import, Use when, Don't use when, Do / Don't, Props,
                        Examples, Accessibility, Figma
  examples/             real components a product can copy, importing only the package
  index.ts              public exports
```

### Stories

A component page shows a few real examples. Everything else is a test and stays hidden.

- **At most 5 visible stories:** Playground first, then real uses, best one first. Agents
  get full code for only the first three; `'!manifest'` on Playground keeps it out of that count.
- **Tag tests** (Figma matrices, sizes, themes, long labels, edge cases) with
  `tags: ['test-only', '!manifest']` and put them last in the file. They still run in
  `npm test` and the visual tests. To see them, turn on `test-only` in the sidebar's tag filter.
- **Explain with JSDoc above the story:** when and why, in plain words, key point first.
  Both the page and the agent manifest read it. Agents never receive
  `parameters.docs.description.story`.
- **Name the example file** in that JSDoc (`` `examples/SaveSettingsForm.tsx` ``) when a story
  renders one. `build-agent-docs` then gives agents its source instead of a bare tag.
- **At most 4 previews and one props table** in the MDX: `<Controls of={…Playground} />`.
  Put `<Description of={…} />` above each example's `<Canvas>`.

`npm run check:components` enforces these limits.

### Sidebar

- **One page:** `title: 'Components/Divider'`.
- **Several pages** (`Dropdown`, `DropdownItem`, …): a folder with the name of the component folder.
  Every stories file in it, the main one too, has `title: 'Components/Dropdown/DropdownItem'` and
  `id: 'components-dropdownitem'`. The `id` keeps links the same: `?path=/docs/components-dropdownitem--docs`.
- When a component gets its second page, change the title of the first one too and add its `id`.

Fill in every TODO, add the component to `src/visual/components.visual.test.tsx`
once it matches Figma, then run `npm run test:visual:update` and `npm run verify`.

Tags on the stories file: status `stable` or `beta`, and a category (`actions`, `forms`,
`layout`, `feedback`). Foundation pages carry `!manifest` so only components appear
in the components manifest.

## Figma

Read with the Figma MCP tools (`get_design_context`, `get_variable_defs`,
`get_screenshot`). Component sets used so far:

| Component | Figma node |
| --- | --- |
| Button / IconButton | Buttons [1.1] |
| CompactButton | 189:3646 |
| FancyButton | 181:5291 |
| LinkButton | 168:4889 |
| ProviderAuthButton | Social Buttons [1.1] |
| TextInput | 266:5251 |
| Checkbox / CheckboxCard | 227:2002 (Checkbox Label 231:4897) / 261:3896 |
| Radio / RadioCard | 515:4242 (Radio Label 515:4282) / 515:4347 (RadioGroup is only in code; Blocks 166999:140064, 140099, 140101) |
| Rating / RatingInput / RatingBar | 532:4340 (Rating Items 532:4137) / 532:4160 / 535:4658 (Rating Bar Items 535:4535, Rating Bar Area 535:4994; Examples 3421:22835, Prototype 3496:3444, Blocks 166999:139176, 139446, 139448) |
| ScrollArea | 166941:61889 (Scroll [1.1]; Guidelines 166936:60950) |
| Select / CompactSelect / InlineSelect | 270:1085 / 377:5083 / 332:4537 (Compact Select for Input 307:16883; Examples 3211:6651, Prototype 3248:20555) |
| Slider / RangeSlider | 2617:1169 / 2617:1588 (Guidelines 3501:1785, Blocks 167386:65989, 66032, 66114, 66124) |
| Divider | 414:4401 |
| Alert / Toaster | 169:2399 (Notification prototype 3245:12657, Toast prototype 3245:12765) |
| Accordion | 210:4022 |
| ActivityFeed / ActivityFeedItem | 166035:46833 (File 165967:4028, Comment 166017:612, Status 166035:47290, Filter 165967:3881) |
| Avatar / AvatarGroup / CompactAvatarGroup | 245:18786 / 581:6198 / 2906:14962 (Top Status 245:18697, Bottom Status 245:18721) |
| Badge / StatusBadge | 118:2324 / 171:5100 |
| Banner | 224:2249 |
| Breadcrumbs / BreadcrumbItem | 447:8832 / 447:8767 |
| ButtonGroup / ButtonGroupItem | 493:8644 / 226:4669 |
| Pagination | 513:3892 (Pagination Cells 513:3681, Examples 3347:21640) |
| Popover / PopoverFooter | 4431:81573 / 4456:83048 (Examples 4456:86967) |
| StepIndicator / StepIndicatorItem / StepIndicatorSidebar / StepperDots | 3507:28, 3507:227 / 3505:3498, 3507:190 / 3507:560 / 479:14398 (Guidelines 3508:6405, Examples 3508:6485) |
| TableCell / TableHeaderCell | 553:22175 / 587:5793 (Sorting Icons 581:2327; Table, TableHeader, TableBody and TableRow are only in code; Guidelines 3525:7813, Examples 3539:8015, Blocks 167144:147461, 147536, 147538, 147540, 147542, 147544) |
| Tag | 431:16147 (TagGroup is only in code; Guidelines 3591:15396, Prototype 3614:26659, 3614:26752) |
| TextArea / CharacterCounter | 435:5725 / 435:5712 (Guidelines 3631:1553, Examples 3631:1654, Prototype 3639:40088) |
| TabMenu / TabMenuItem | 3511:9958, 3516:10411 / 3511:9832, 3515:10326 (Tabs and TabPanel are only in code; Guidelines 3516:12264, Examples 3516:12341, Prototype 3525:6312) |
| ProgressBar / CircularProgressBar | 450:17821 / 466:4652 (Progress Bar Label 515:3758, Progress Bar Line 450:17810, Examples 3381:2908) |
| DrawerHeader / DrawerFooter | 3187:2897 / 4096:21416 (Drawer, DrawerBody and DrawerSection: Blocks 167124:24738, Prototype 4108:53206) |
| DropdownItem / DropdownSearch | 379:6629 / 414:8031 (Dropdown and DropdownGroup: Blocks 166999:147248, Examples 166999:149192) |
| DatePicker / DateRangePicker / DateRangePreset | 446:7414 / 446:7414 / 443:336 (Day Cells 437:175, Date Selector 442:192, Day Labels 3118:24556) |
| CommandMenuInput / CommandMenuItem / CommandMenuFooter | 4187:559 / 4171:15653 / 4172:16590 (CommandMenu and CommandMenuGroup: Examples 4222:43173) |
| FileUpload / FileUploadCard / FileFormatIcon / ImageUpload | 450:9413 / 451:409 / 450:17234 / 452:653 (Blocks 167138:24943, 167138:24953, 167138:25001) |
| FilterBar | 4370:6018 (Prototype 4415:26821, Examples 4415:24367; FilterSearch is the Text Input inside it) |
| FilterItem / FilterSection / FilterPanel `footer` | 4379:1183 / 4379:2209 / 4415:863 (FilterPanel and FilterGroup: Blocks 166999:140296, 140380, 140418, 140444, 140469) |
| Label / HintText / PasswordStrength | 266:2814 / 266:5284 / 327:8202 (Guidelines 3313:9989, Change Password card 167413:49734) |
| KeyIcon / PaymentIcon | 263:1850 / 2942:9995 |
| ContentLabel / ContentCard | 2945:5539 / 2942:9503 |
| ModalHeader / ModalFooter / StatusModal | 466:4778 / 472:566 / 480:1372 (overlay: Modal Overlay 480:2474; Modal and ModalBody: Blocks 167140:29924 to 167141:147250, Prototype 3325:9913) |
| NotificationFeedHeader / NotificationFeedTabs / NotificationFeedItem / NotificationFeedFooter | 4308:1004 / 4349:46656 / 4308:731 / 4308:5526 (NotificationFeed and NotificationFeedList: Example 4316:44106, Blocks 166926:7049, 7091, 7116, 7140) |
| ChartLegendItem / ChartLegendDot | 2942:9934 / 2942:9880 (ChartLegend is the row around them) |

`.github/workflows/figma-drift.yml` runs the drift check weekly. When Figma adds,
removes or renames a property or variant option, update the component, its MDX
Figma table and `DECISIONS.md`, then refresh the snapshot. `new:component --figma`
adds the new component's node to the snapshot with no properties; run
`npm run figma:drift -- --update` once to record them.

Figma strokes sit inside the frame; subtract 1 px from CSS padding when you add a
border, or draw it as an inset shadow. Check text contrast: several Figma pairs are
below 4.5:1 (see `DECISIONS.md`).

## Environment notes

- Storybook tests run in Chromium through Vitest browser mode with Playwright.
- TypeScript is installed twice: `tsc` is TypeScript 7 (`@typescript/native`), and the
  `typescript` package is TypeScript 6, because Storybook 11 reads component types through
  the compiler API that TypeScript 7 does not ship. Upgrade both together.
- With `npm run storybook` running, the Storybook MCP server is at
  http://localhost:6006/mcp (`@storybook/addon-mcp`): it lists components and returns
  their docs, props and story URLs. `.mcp.json` registers it for MCP clients that
  read project config.
- `tsconfig.json` repeats the package path aliases so the Storybook manifest resolves
  source files instead of `dist/`.
