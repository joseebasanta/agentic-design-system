export const selectSizes = ['medium', 'small', 'x-small'] as const
export const selectAligns = ['start', 'end'] as const

const isText = (value: unknown) => typeof value === 'string' && value.trim() !== ''

interface SharedProps {
  label?: unknown
  size?: unknown
  value?: unknown
  defaultValue?: unknown
  onValueChange?: unknown
  onChange?: unknown
  options?: unknown
}

function getSharedIssues(props: SharedProps) {
  const issues: string[] = []
  if (props.value !== undefined && typeof props.onValueChange !== 'function') {
    issues.push('value without onValueChange cannot change. Pass onValueChange, or use defaultValue.')
  }
  if (props.value !== undefined && props.defaultValue !== undefined) {
    issues.push('has value and defaultValue. value is used; remove defaultValue.')
  }
  if (props.onChange !== undefined) issues.push('has no onChange. Use onValueChange, which gets the value.')
  if (props.options !== undefined) issues.push('has no options. Put a SelectOption for each one inside.')
  if (props.size !== undefined && !(selectSizes as readonly unknown[]).includes(props.size)) {
    issues.push(`size="${String(props.size)}" is not supported and renders as medium. Use ${selectSizes.join(', ')}.`)
  }
  return issues
}

/** Usage problems TypeScript cannot catch. Reported with devWarn; never thrown. */
export function getSelectIssues(props: SharedProps & {
  placeholder?: unknown
  error?: unknown
  required?: unknown
  sublabel?: unknown
}) {
  const issues = getSharedIssues(props)
  if (!isText(props.label)) issues.push('needs a visible label, such as <Select label="Country">. A placeholder is not a label.')
  if (isText(props.placeholder) && props.placeholder === props.label) {
    issues.push('placeholder repeats the label. Leave it out, or say what to do, such as "Select a country".')
  }
  if (props.error !== undefined && !isText(props.error)) {
    issues.push('error must be a message that says what to do, such as "Select a country". Omit it when the answer is valid.')
  }
  if (props.required && typeof props.sublabel === 'string' && /optional/i.test(props.sublabel)) {
    issues.push('is required but its sublabel says "optional".')
  }
  return issues
}

/** Same as above, for the select that shows only a picture or a short text. */
export function getCompactSelectIssues(props: SharedProps & { error?: unknown; required?: unknown }, inInput = false) {
  const issues = getSharedIssues(props)
  if (!isText(props.label)) issues.push('needs a label for screen readers, such as <CompactSelect label="Rows per page">.')
  if (props.error !== undefined) {
    issues.push('has no room for error. Set aria-invalid, and point aria-describedby to a HintText that says what to do.')
  }
  if (props.required !== undefined) issues.push('required is ignored. Start with an answer, or use Select.')
  if (inInput && props.size !== undefined) issues.push('size is ignored inside a TextInput, which gives its own.')
  return issues
}

/** Same as above, for the select in a line of text. */
export function getInlineSelectIssues(props: SharedProps & { error?: unknown; required?: unknown }) {
  const issues = getSharedIssues({ ...props, size: undefined })
  if (!isText(props.label)) issues.push('needs a label for screen readers, such as <InlineSelect label="Currency">.')
  if (props.size !== undefined) issues.push('size is ignored. It is always 20 px high, like a line of text.')
  if (props.error !== undefined || props.required !== undefined) {
    issues.push('error and required are ignored. Start with an answer, or use Select.')
  }
  return issues
}

/** Same as above, for one row. */
export function getSelectOptionIssues(props: {
  children?: unknown
  value?: unknown
  leadingIcon?: unknown
  media?: unknown
  onClick?: unknown
}, inSelect = true) {
  const issues: string[] = []
  if (!inSelect) issues.push('only works inside Select, CompactSelect or InlineSelect.')
  if (!isText(props.children)) issues.push('needs a text, such as <SelectOption value="fr">France</SelectOption>. Pictures go in media or leadingIcon.')
  if (typeof props.value !== 'string') issues.push('needs a value, such as <SelectOption value="fr">France</SelectOption>. The form and onValueChange use it.')
  if (props.leadingIcon && props.media) issues.push('shows one picture. media is used and leadingIcon is ignored.')
  if (props.onClick !== undefined) issues.push('has no onClick. Use onValueChange on the select, or a Dropdown for actions.')
  return issues
}

/** What is wrong with all the options together. Checked when the list opens. */
export function getOptionListIssues(values: string[], value: string) {
  const issues: string[] = []
  if (values.length === 0) issues.push('has no options. Put SelectOptions inside, or set disabled until there are some.')
  const twice = values.find((entry, index) => values.indexOf(entry) !== index)
  if (twice !== undefined) issues.push(`has two options with the value "${twice}". Every value must be different.`)
  if (values.length > 0 && value !== '' && !values.includes(value)) issues.push(`has the value "${value}", but no option with it, so nothing shows as chosen.`)
  return issues
}
