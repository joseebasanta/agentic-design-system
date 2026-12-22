// Source/Storybook resolver: Vite serves each SVG as its own URL.
// The library build replaces this module with assets.lib.ts (see vite.lib.config.ts).
const iconAssets = import.meta.glob<string>('./svg/*.svg', {
  eager: true,
  query: '?url&no-inline',
  import: 'default',
})

/** Returns the icon's mask URL, or a Promise when the icon data loads lazily. */
export function resolveIconUrl(name: string): string | Promise<string | undefined> | undefined {
  return iconAssets[`./svg/${name}.svg`]
}
