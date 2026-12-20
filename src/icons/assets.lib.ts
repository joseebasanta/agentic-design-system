// Library resolver: all icon data lives in one lazily loaded chunk, so apps that
// render no icons download nothing and every bundler can follow the import.
let data: Promise<Record<string, string>> | undefined
const resolved = new Map<string, string>()
const pending = new Map<string, Promise<string | undefined>>()

function load() {
  data ??= import('virtual:ads-icon-data').then((module) => {
    for (const [name, svg] of Object.entries(module.default)) resolved.set(name, `data:image/svg+xml,${encodeURIComponent(svg)}`)
    return module.default
  })
  return data
}

/** A data URL once icon data has loaded; until then one stable Promise per name. */
export function resolveIconUrl(name: string): string | Promise<string | undefined> | undefined {
  const url = resolved.get(name)
  if (url) return url
  let promise = pending.get(name)
  if (!promise) {
    promise = load().then(() => resolved.get(name))
    pending.set(name, promise)
  }
  return promise
}
