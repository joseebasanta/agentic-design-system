// Declared locally so the library's types do not depend on @types/node.
declare const process: { env: Record<string, string | undefined> }

const warned = new Set<string>()

function isProduction() {
  try {
    // Bundlers replace process.env.NODE_ENV in consumer builds.
    return process.env.NODE_ENV === 'production'
  } catch {
    return false
  }
}

/**
 * Report a contract problem once per message during development.
 * Components never throw for a usage mistake: they warn and render the closest
 * safe result, so a typo cannot take down a production page.
 */
export function devWarn(component: string, issues: readonly string[]) {
  if (isProduction()) return
  for (const issue of issues) {
    const message = `[agentic-design-system] ${component}: ${issue}`
    if (warned.has(message)) continue
    warned.add(message)
    console.warn(message)
  }
}

/** Join class names, ignoring empty values. */
export function cx(...names: Array<string | false | null | undefined>) {
  return names.filter(Boolean).join(' ')
}
