export interface FileRejection {
  /** The file that was not added. */
  file: File
  /** `type`: not in `accept`, or a folder. `size`: above `maxSize`. `count`: more than one file. */
  reason: 'type' | 'size' | 'count'
}

interface Limits { accept?: string; maxSize?: number; multiple?: boolean }

/** The browser only applies `accept` in its own window, and people can switch it off there. */
function matches(file: File, accept: string) {
  const rules = accept.split(',').map((rule) => rule.trim().toLowerCase()).filter(Boolean)
  const name = file.name.toLowerCase()
  const type = file.type.toLowerCase()
  return rules.length === 0 || rules.some((rule) => (
    rule.startsWith('.') ? name.endsWith(rule) : rule.endsWith('/*') ? type.startsWith(rule.slice(0, -1)) : rule === '*' || type === rule
  ))
}

/** Splits files into the ones to add and the ones to explain. */
export function checkFiles(files: File[], { accept = '', maxSize = Infinity, multiple = false }: Limits, folders: Set<File> = new Set()) {
  const added: File[] = []
  const rejected: FileRejection[] = []
  for (const file of files) {
    const reason = folders.has(file) || !matches(file, accept) ? 'type' : file.size > maxSize ? 'size' : !multiple && added.length > 0 ? 'count' : undefined
    if (reason) rejected.push({ file, reason })
    else added.push(file)
  }
  return { added, rejected }
}

/** The files of a drop. A folder looks like a file, so it is marked. */
export function readDrop(data: DataTransfer) {
  const files = [...data.files]
  const folders = new Set<File>()
  for (const item of data.items) {
    const file = item.kind === 'file' && item.webkitGetAsEntry?.()?.isDirectory ? item.getAsFile() : null
    const same = file && files.find(({ name, size }) => name === file.name && size === file.size)
    if (same) folders.add(same)
  }
  return { files, folders }
}
