# Decisions and known issues

Review history and rationale live here so component docs can stay focused on
rules. Agents: you do not need this file to use the components.

## Known issues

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
