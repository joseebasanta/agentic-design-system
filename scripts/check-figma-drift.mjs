#!/usr/bin/env node
// Compares the Figma component sets the code implements with figma/components.snapshot.json.
// Reports added, removed and changed component properties (variants and their
// options, text, boolean and instance-swap properties) so code can follow.
//
//   FIGMA_TOKEN=... node scripts/check-figma-drift.mjs           # exit 1 on drift
//   FIGMA_TOKEN=... node scripts/check-figma-drift.mjs --update  # accept Figma as the new snapshot
//
// The token needs read access to the file (a personal access token with the
// file_content:read scope). Without FIGMA_TOKEN the check is skipped (exit 0).
// The drift workflow (.github/workflows/figma-drift.yml) runs it weekly.
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs'

const snapshotPath = new URL('../figma/components.snapshot.json', import.meta.url)

/** Figma suffixes non-variant property keys with "#<id>"; the id changes when a property is recreated. */
export function normalizeProperties(definitions = {}) {
  const properties = {}
  for (const [key, definition] of Object.entries(definitions)) {
    const name = definition.name ?? key.replace(/#[^#]*$/, '')
    properties[name] = definition.type === 'VARIANT'
      ? { type: definition.type, options: [...(definition.variantOptions ?? [])].sort() }
      : { type: definition.type }
  }
  return Object.fromEntries(Object.entries(properties).sort(([a], [b]) => a.localeCompare(b)))
}

export function diffComponent(component, before, after) {
  const lines = []
  if (!after) return [`- **${component}**: node ${before.node} is missing from the file (deleted or moved).`]
  if (before.name !== after.name) lines.push(`- **${component}**: renamed "${before.name}" → "${after.name}"`)
  for (const [name, previous] of Object.entries(before.properties)) {
    const current = after.properties[name]
    if (!current) { lines.push(`- **${component}**: property removed: ${name} (${previous.type})`); continue }
    if (current.type !== previous.type) lines.push(`- **${component}**: ${name} changed type ${previous.type} → ${current.type}`)
    if (previous.options && current.options) {
      const added = current.options.filter(option => !previous.options.includes(option))
      const removed = previous.options.filter(option => !current.options.includes(option))
      if (added.length) lines.push(`- **${component}**: ${name} gained ${added.map(o => `"${o}"`).join(', ')}`)
      if (removed.length) lines.push(`- **${component}**: ${name} lost ${removed.map(o => `"${o}"`).join(', ')}`)
    }
  }
  for (const [name, current] of Object.entries(after.properties)) {
    if (!before.properties[name]) lines.push(`- **${component}**: property added: ${name} (${current.type}${current.options ? `: ${current.options.join(', ')}` : ''})`)
  }
  return lines
}

async function fetchNodes(fileKey, ids, token) {
  const url = `https://api.figma.com/v1/files/${fileKey}/nodes?ids=${encodeURIComponent(ids.join(','))}&depth=1`
  const response = await fetch(url, { headers: { 'X-Figma-Token': token } })
  if (!response.ok) throw new Error(`Figma API ${response.status}: ${(await response.text()).slice(0, 300)}`)
  return (await response.json()).nodes
}

async function main() {
  const token = process.env.FIGMA_TOKEN
  if (!token) {
    console.log('FIGMA_TOKEN is not set; skipping the Figma drift check.')
    return
  }
  const snapshot = JSON.parse(readFileSync(snapshotPath, 'utf8'))
  const entries = Object.entries(snapshot.components)
  const nodes = await fetchNodes(snapshot.fileKey, entries.map(([, entry]) => entry.node), token)

  const current = {}
  for (const [component, entry] of entries) {
    const document = nodes[entry.node]?.document
    current[component] = document
      ? { node: entry.node, name: document.name, properties: normalizeProperties(document.componentPropertyDefinitions) }
      : null
  }

  if (process.argv.includes('--update')) {
    for (const [component, value] of Object.entries(current)) if (value) snapshot.components[component] = value
    snapshot.checkedAt = new Date().toISOString().slice(0, 10)
    writeFileSync(snapshotPath, `${JSON.stringify(snapshot, null, 2)}\n`)
    console.log('Updated figma/components.snapshot.json from Figma.')
    return
  }

  const changes = entries.flatMap(([component, entry]) => diffComponent(component, entry, current[component]))
  const report = changes.length
    ? `## Figma components changed\n\n${changes.join('\n')}\n\nUpdate the components (and their MDX Figma sections and DECISIONS.md), then run \`FIGMA_TOKEN=… node scripts/check-figma-drift.mjs --update\` and commit the snapshot.\n`
    : `## Figma components match the snapshot\n\n${entries.length} component sets checked.\n`
  console.log(report)
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, report)
  if (changes.length) process.exitCode = 1
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(error => { console.error(error.message); process.exit(2) })
}
