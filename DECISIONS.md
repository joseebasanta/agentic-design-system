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
