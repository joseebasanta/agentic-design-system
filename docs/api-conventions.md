# API conventions

Every component in this system follows these rules. They exist so a person or a
coding agent that knows one component can predict the others.

## Names

| Concept | Prop | Never |
| --- | --- | --- |
| Visible label | `children` (a string for buttons and links) | `label`, `text`, `title` (exceptions below) |
| Form control label | `label` on `TextInput`, `TextArea`, `Checkbox`, `CheckboxCard`, `Radio`, `RadioCard`, `RadioGroup`, `RatingInput`, `RatingBar`, `CommandMenuInput`, `DropdownSearch`, `FilterSearch`, `FileUpload`, `ImageUpload`, `Slider`, `RangeSlider`, `Select`, `CompactSelect` and `InlineSelect` (the last two only for screen readers), because an input has no content | `children`, `placeholder` as the only label |
| Message | `children` on `Alert` and `Banner`, with an optional `title` | `message`, `text` |
| Floating message | `toast(message, options)` and `notify(title, options)`, with `Toaster` once at the app root. Options use the `Alert` names, plus `description`, `duration` and `id` | `showToast`, `toast.success`, `<Toast>` |
| Section that opens | `title` and `children` on `AccordionItem` | `heading`, `summary`, `content` |
| Level in a path | `children` and `href` on `BreadcrumbItem`; the last one without `href` is the current page | `active`, `current`, `items` |
| Pages of a list | `page` and `pageCount` on `Pagination`, with `getHref(page)` for links or `onPageChange(page)` for buttons | `currentPage`, `total`, `onChange`, `count` |
| Steps of a task | `step` on `StepIndicator` and `StepIndicatorSidebar`, which sets the state of each `StepIndicatorItem`; `step` and `stepCount` on `StepperDots`. All start at 1. `completed` on an item is for exceptions | `currentStep`, `activeStep`, `status`, `active`, `steps` |
| Views of one subject | `TabMenuItem`s in a `TabMenu`: `href` and `aria-current="page"` for pages. Inside `Tabs`, `value` on the item and on its `TabPanel` | `active`, `selected`, `tabs`, `index` |
| Rows people compare | `Table` with `TableHeader`, `TableHeaderCell`, `TableBody`, `TableRow` and `TableCell`. `rowHeader` is the cell that names the row, `description` its second line, and `priority` how much a text stands out | `columns`, `data`, `render`, `type` |
| Rows people select | `value` on each `TableRow`; the answer is `selectedRows` + `onSelectedRowsChange(values)` on `Table`, with `selectionMode` for one or several | `selected`, `checked`, `onSelect`, `rowSelection` |
| Order of the rows | `sort` (`ascending`, `descending`) + `onSortChange(sort)` on `TableHeaderCell` | `sortDirection`, `sorted`, `order`, `onSort` |
| Panel at the side | `title`, `description` and `badge` on `DrawerHeader`; `title` and `children` on `DrawerSection`; the buttons are `children` of `DrawerFooter`, with `leadingContent` next to them | `heading`, `subtitle`, `count`, `primaryAction` |
| Window over the page | `title`, `description`, `leadingIcon` and `status` on `ModalHeader`; the buttons are `children` of `ModalFooter`, with `leadingContent` next to them. `StatusModal` takes `status`, `title` and `description` itself | `heading`, `type`, `onConfirm`, `confirmText` |
| Buttons joined together | `ButtonGroupItem`s in a `ButtonGroup`, which has the `size` and the name | `buttons`, `options`, `value` |
| Only the icon shows | `iconOnly`, with the label still in `children` | `hideLabel`, `text={false}` |
| Mark between levels | `divider` on `Breadcrumbs`: `arrow`, `slash`, `dot` | `separator` |
| Row in a feed | `title` (a sentence with `<strong>` names), `time` and `dateTime` on `ActivityFeedItem`; details are `children` | `actor`, `verb`, `timestamp`, `description` |
| Notification | `title` (names in `<strong>`), `time`, `media`, `description` and `unread` on `NotificationFeedItem`; buttons to answer, a file or a message are `children` | `type`, `read`, `company`, `onApprove` |
| A person | `name`, `src` and `fallback` on `Avatar`. `color` is allowed there because it has no meaning; `topStatus`, `bottomStatus` and `company` are the corners | `alt`, `initials`, `image`, `status` |
| Label or count next to something | `children` on `Badge`: a word, or a number (round shape). `color` is allowed there because it has no meaning; `aria-label` says a number in words | `count`, `label`, `tag`, `appearance` |
| Topic, person or filter | `children` on `Tag`, which does one thing: `onDismiss` for an "x", `onClick` (with `aria-pressed` for a filter) or `href`. `TagGroup` is the named list around them | `label`, `closable`, `removable`, `active`, `onRemove` |
| State of something | `status` and `children` on `StatusBadge` | `state`, `color`, `completed`, `failed` |
| Name of a field without its own `label` | `children` and `htmlFor` on `Label`; `info` is a button after the text, `actions` a link at the end | `label`, `for`, `tooltip` |
| Title with a sentence | `children`, `sublabel` and `description` on `ContentLabel` and `ContentCard`; `headingLevel` makes it a heading | `title`, `heading`, `as` |
| Icon in a circle | `icon` on `KeyIcon`, and `category` on `PaymentIcon`. `color` is allowed there because it has no meaning | `name`, `type`, `status` |
| Series of a chart | `color` and `children` on `ChartLegendItem`; the color is the information | `name`, `fill`, `appearance` |
| Rules of a password | `requirements`: `{ label, test }` for each rule on `PasswordStrength` | `rules`, `validators`, `score` |
| How far something is | `value` and `max` on `ProgressBar` and `CircularProgressBar`, with `valueLabel` for other words and `role="meter"` for an amount. The label is `children` | `percent`, `progress`, `total`, `color` |
| Several people | `Avatar` children, with `max` and `total`, on `AvatarGroup` and `CompactAvatarGroup` | `count`, `surplus`, `users` |
| Result in a search menu | `children` with `href` or `onClick` on `CommandMenuItem`; `description` makes the row taller | `value`, `onSelect`, `size` |
| Row in a menu | `children` with `href`, `onClick`, or `checked` and `onCheckedChange` on `DropdownItem`; `control` says if it looks like a `checkbox` or a `switch` | `selected`, `onSelect`, `type` |
| Looks like a button at the end of a row | `actionLabel` on `DropdownItem`: the whole row does it | a `Button` in the row |
| Row of filters | `children` at the start, `search` and `actions` at the end of `FilterBar` | `filters`, `type`, `left`, `right` |
| One of several filters | `section` + `onSectionChange` on `FilterPanel`, and the same `value` on a `FilterItem` and its `FilterSection`. `onApply` uses the choices | `activeTab`, `selected`, `onSubmit` |
| Picture at the start of a row | `media` on `CheckboxCard`, `RadioCard`, `CommandMenuItem`, `ContentLabel`, `DropdownItem`, `SelectOption`, `TableCell` and `Tag` (an `Avatar`, logo or flag); an icon is `leadingIcon` | `avatar`, `logo`, `image` |
| A file | The name as `children` of `FileUploadCard`, with `status` (`uploading`, `success`, `error`), `progress` (0 to 100), `onRemove` and `onRetry`. `media` replaces the picture | `fileName`, `state`, `percent`, `onCancel` |
| Files that people add | `onFilesAdd(files)` and `onFilesReject(rejections)` on `FileUpload`; `onFileAdd` and `onFileReject` on `ImageUpload`. Limits are `accept` and `maxSize` in bytes | `onChange`, `onDrop`, `onUpload`, `maxFileSize` |
| Keys that do the same | `shortcut` on `CommandMenuInput`, `CommandMenuItem`, `DropdownItem` and `FilterSearch`: the text people see, "⌘K" | `kbd`, `hotkey`, `keys` |
| A date | Text, `YYYY-MM-DD`: `value`, `min`, `max`, `today`. A range is `{ start, end }`, both included. Show it with `formatDate` or `formatDateRange` | a `Date`, a timestamp, `from`, `to` |
| Value of a control that is not a native input | `value` + `onValueChange(value)` on `DatePicker`, `DateRangePicker`, `NotificationFeedTabs` and `Tabs`, which also takes `defaultValue` | `onChange`, `onSelect`, `selected` |
| One of several options | `value` on each `Radio` or `RadioCard`; the answer is `value` + `onValueChange(value)`, or `name` + `defaultValue`, on `RadioGroup` | `checked` on a radio, `options`, `selected` |
| One option from a list that opens | `value` and `children` on each `SelectOption`; the answer is `value` + `onValueChange(value)`, or `name` + `defaultValue`, on `Select`, `CompactSelect` and `InlineSelect`. `shortLabel` is what a small field shows | `options`, `onChange`, `selected`, `multiple` |
| A select inside a field | `leadingSelect` and `trailingSelect` on `TextInput` | `prefix`, `suffix`, `addon` |
| A rating from 1 to 5 | `value` on `Rating` (halves too); `value` + `onValueChange(value)`, or `name` + `defaultValue`, on `RatingInput` and `RatingBar`, with `null` for no answer yet. `symbol` is `star`, `heart`, `emoji` or `number` | `rating`, `score`, `icon`, `type`, `count`, `readOnly` |
| A number on a track | `value` + `onValueChange(value)`, or `name` + `defaultValue`, on `Slider`, and `{ start, end }` on `RangeSlider`. `onValueCommit(value)` runs once, when people let go. `formatValue` writes the number, `valueDisplay` says where, and `marks` are stops with a text | `onChange`, `onChangeEnd`, `range`, `ticks`, `tooltip` |
| Period in a list | `children` with `start` and `end` on `DateRangePreset` | `presets`, `label`, `range` |
| Controls placed inside a message or row | `actions` | `action`, `buttons`, `menu` |
| Open state | `open` + `onOpenChange`, or `defaultOpen` on a section. `CommandMenu`, `DatePicker`, `DateRangePicker`, `Drawer`, `Dropdown`, `FilterPanel`, `Modal`, `NotificationFeed`, `Popover` and `StatusModal` always take both `open` and `onOpenChange` | `isOpen`, `expanded`, `onToggle` |
| Field error | `error` (a string that says how to fix the value; sets `aria-invalid`) | `invalid`, `errorMessage`, `status` |
| Longest text | `characterLimit` on `TextArea`, which shows a counter and stops nobody; `count` and `limit` on `CharacterCounter` for other fields | `maxLength`, `showCount`, `max` |
| Helper text | `hint` (fields), `HintText` under a native field, `description` (Checkbox, CheckboxCard, Radio, RadioCard, RadioGroup, RatingInput, RatingBar, ContentLabel, FileUpload, ImageUpload), `sublabel` (short muted text after a label) | `helperText`, `caption` |
| Dismiss | `onDismiss` + `dismissLabel`, also for the "x" of a `Tag`. `Popover` can leave the close button out with `dismissButton={false}` | `onClose`, `closable` |
| Whether a click outside closes it | `dismissOnOutsideClick` on `Popover` | `modal`, `persistent`, `closeOnBlur` |
| Action | `onClick` | `onAction`, `onPress`, `onSelect` |
| Navigation | `href` | `to`, `url`, `behavior="navigation"` |
| Meaning | `appearance`: `primary`, `neutral`, `error` (+ component-specific `strong`, `inverse`, `basic`); `status` for messages (`error`, `warning`, `success`, `information`, `feature`); `StatusBadge` and `ActivityFeedStatus` add `pending` (waiting or running), `StatusBadge` adds `disabled` (off, canceled, expired) and has no `feature`, and an `ActivityFeedItem` icon adds `neutral` | `variant`, `color`, `gray`, `black` |
| Shape of a non-interactive element | `variant` (only Divider: `line`, `line-spacing`, `text-line`, `text`, `solid-text`) | `type` |
| Emphasis | `visualStyle`: `filled`, `stroke`, `lighter`, `ghost` (Alert, Badge and Banner add `light`; CompactButton adds `raised` for a surface with a soft shadow) | `kind`, `fill` |
| Size | `size`: `medium`, `small`, `x-small`, `2x-small` (Alert and ContentLabel add `large`). ButtonGroup starts at `small`, and its `2x-small` is 24 px. CompactButton is its own scale: `large` 24 px, `medium` 20 px. `Avatar`, `KeyIcon`, `ChartLegendDot` and `Icon` take pixels: `size={40}` | `sm`, `md`, `lg` |
| Shown in the page, not over it | `inline` on `CommandMenu`, `DatePicker`, `DateRangePicker` and `FilterPanel` | `modal={false}`, `embedded` |
| What it opens next to | `anchor`, a ref to the button or field, or on `Popover` to anything it points at | `trigger`, `target`, `position` |
| Fill the container | `fullWidth` (on `DrawerFooter`, `ModalFooter` and `PopoverFooter`, the buttons share the width; on `NotificationFeedFooter`, one button takes it) | `block`, `stretch` |
| Pending work | `loading` + `loadingMessage` | `busy`, `pending` |
| On or open, for a button | `aria-pressed` or `aria-expanded`; the active look follows | `active`, `selected`, `isOpen` |
| Round corners | `fullRadius` | `rounded`, `pill`, `circle` |
| Space around a full-width strip | `inset` on `Banner`: rounds the corners | `rounded`, `floating`, `contained` |
| Content that scrolls in its own box | `children`, a name and `maxHeight` on `ScrollArea`. The content decides the direction | `height`, `orientation`, `scrollbar`, `type` |
| Side it lines up with | `align`: `start`, `end` on `CompactSelect`, `Dropdown`, `InlineSelect`, `FilterPanel`, `NotificationFeed`, `TableCell` and `TableHeaderCell`. `Popover` adds `center` | `placement` |
| Side it opens on | `side`: `bottom`, `top`, `start`, `end` on `Popover`. The others open below | `placement`, `position`, `left`, `right` |
| Where content sits in a strip | `align`: `center`, `start` on `Banner` and `StatusModal` | `left`, `justify`, `position` |
| Unavailable | `disabled` (+ `aria-describedby` pointing to a reason) | `inactive` |
| Icons | `leadingIcon`, `trailingIcon`, or `icon` on icon-only controls, as `<Icon name size />` | raw `<svg>`, image URLs |

## Element follows from props

A component that can navigate or act infers its element:

- `href` present → `<a>` (or the `linkComponent` from `AdsProvider`, e.g. a router link).
- `href` absent → `<button type="button">` that requires `onClick`. `BreadcrumbItem` and `StepIndicatorItem` can have
  neither: then they are text.

Form controls (`TextInput`, `TextArea`, `Checkbox`, `CheckboxCard`, `Radio`, `RadioCard`, `Slider`) always render their native input.
Native attributes, events and `ref` go to that input; `className` and `style`
go to the root wrapper, which holds the label and messages.

There is no `behavior` or `as` prop. TypeScript rejects action-only props
(`loading`, `type`) on links.

## Pass-through

- `className` and `style` are merged onto the root element.
- Refs point at the rendered native element.
- Native attributes and events pass through unless the component owns them
  (for example `role`, `aria-busy`, `type` on ProviderAuthButton). Owned props
  are ignored with a development warning.

## Errors

Components never throw for usage mistakes. In development they call
`console.warn` once per message, prefixed `[agentic-design-system] <Component>:`,
and name the fix. Production builds (`NODE_ENV=production`) skip the checks.

## Defaults

Runtime defaults live in `<Component>.defaults.ts`. Docs tables read the same
object, so the documented default and the runtime default cannot drift.

## Styling

- Components ship self-contained CSS that uses only `--ads-*` tokens. Consumers
  do not need Tailwind.
- Product code should also use tokens: `var(--ads-spacing-12)`,
  `var(--ads-color-text-strong-950)`, `ads-type-label-sm`. The shared stylelint
  config (`@joseebasanta/agentic-design-system/stylelint`) rejects raw hex,
  rgb/hsl and raw spacing values.

## Adding a component

Copy the structure of `src/components/LinkButton/`:

```
Name/
  Name.tsx            component + JSDoc (purpose, when to use, @example with package import)
  Name.defaults.ts    runtime defaults, read by docs
  Name.contract.ts    getNameIssues(props): string[] for devWarn
  Name.css            token-only styles
  Name.stories.tsx    title 'Components/Name', or 'Components/Name/Part' with an id when there are
                      several pages (AGENTS.md, Sidebar); imports from the package name; up to 5
                      visible stories, the rest tagged 'test-only' (AGENTS.md, Stories)
  Name.mdx            purpose, import, use when / don't, do / don't, props, examples, a11y, Figma
  examples/           stateful flows as real components
  index.ts            public exports
```

Then export it from `src/index.ts`.
