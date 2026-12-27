const blank = (value: unknown) => typeof value !== 'string' || !value.trim()

export const fileUploadCardStatuses = ['uploading', 'success', 'error'] as const
export const fileFormatIconColors = ['red', 'orange', 'yellow', 'green', 'sky', 'blue', 'purple', 'pink', 'gray'] as const
export const fileFormatIconSizes = [40, 32] as const

interface Picker { accept?: unknown; maxSize?: unknown }

function getLimitIssues({ accept, maxSize }: Picker) {
  const issues: string[] = []
  const wrong = typeof accept === 'string' ? accept.split(',').map((rule) => rule.trim()).filter((rule) => rule && !/^\.|\/|^\*$/.test(rule)) : []
  if (wrong.length > 0) issues.push(`accept has "${wrong[0]}", which matches no file. Write ".${wrong[0]}".`)
  if (maxSize !== undefined && !(typeof maxSize === 'number' && maxSize > 0)) issues.push('maxSize must be a number of bytes, such as 50 * 1024 * 1024.')
  return issues
}

/** Usage problems TypeScript cannot catch, or that untyped code hits. Reported with devWarn; never thrown. */
export function getFileUploadIssues(props: Picker & {
  label?: unknown; multiple?: unknown; onFilesAdd?: unknown; onFilesReject?: unknown; onChange?: unknown; name?: unknown; required?: unknown
}) {
  const issues = getLimitIssues(props)
  if (blank(props.label)) issues.push('needs a label that says what to do, such as label="Choose a file or drag & drop it here."')
  if (typeof props.onFilesAdd !== 'function') issues.push('needs onFilesAdd. It gives the files to your code, which uploads them.')
  if ((props.accept !== undefined || props.maxSize !== undefined || !props.multiple) && typeof props.onFilesReject !== 'function') {
    issues.push('needs onFilesReject. Without it, nobody learns why a file was not added. Set error there.')
  }
  if (props.onChange !== undefined) issues.push('onChange is ignored. Use onFilesAdd: it also runs for dropped files.')
  if (props.name !== undefined || props.required !== undefined) issues.push('name and required are ignored, because the field keeps no files. Keep them in state, and set error when one is missing.')
  return issues
}

export function getFileUploadCardIssues(props: { children?: unknown; status?: unknown; progress?: unknown; onRetry?: unknown; onRemove?: unknown }) {
  const issues: string[] = []
  if (blank(props.children)) issues.push('needs the file name as children, such as <FileUploadCard>report.pdf</FileUploadCard>.')
  if (props.status !== undefined && !fileUploadCardStatuses.some((status) => status === props.status)) issues.push(`status must be ${fileUploadCardStatuses.join(', ')}. Leave it out for a file that is already there.`)
  if (props.progress !== undefined) {
    if (props.status !== 'uploading') issues.push('progress only shows with status="uploading".')
    if (typeof props.progress !== 'number' || !(props.progress >= 0 && props.progress <= 100)) issues.push('progress must be a number from 0 to 100.')
  }
  if (props.status === 'error' && typeof props.onRetry !== 'function' && typeof props.onRemove !== 'function') issues.push('needs onRetry or onRemove when the upload failed, so people can go on.')
  return issues
}

export function getFileFormatIconIssues(props: { format?: unknown; color?: unknown; size?: unknown }) {
  const issues: string[] = []
  if (blank(props.format)) issues.push('needs a format, such as "pdf".')
  else if (String(props.format).trim().replace(/^\./, '').length > 4) issues.push('format fits 4 letters. Longer ones show FILE.')
  if (props.color !== undefined && !fileFormatIconColors.some((color) => color === props.color)) issues.push(`color must be one of ${fileFormatIconColors.join(', ')}.`)
  if (props.size !== undefined && !fileFormatIconSizes.some((size) => size === props.size)) issues.push('size must be 40 or 32.')
  return issues
}

export function getImageUploadIssues(props: Picker & {
  label?: unknown; description?: unknown; compact?: unknown; src?: unknown; onFileAdd?: unknown; onFileReject?: unknown
}) {
  const issues = getLimitIssues(props)
  if (blank(props.label)) issues.push('needs a label that says which image, such as label="Profile photo". With compact, only screen readers say it.')
  if (typeof props.onFileAdd !== 'function') issues.push('needs onFileAdd. It gives the image to your code. Show it with src.')
  if (typeof props.onFileReject !== 'function') issues.push('needs onFileReject. Without it, nobody learns why an image was not added. Set error there.')
  if (props.compact && props.description !== undefined) issues.push('description does not show with compact. Write the limits next to it.')
  return issues
}
