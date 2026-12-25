type RGBA = [number, number, number, number]

/** Let the browser turn any CSS color into sRGB numbers. */
function toRgba(color: string): RGBA {
  const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
  context.fillStyle = color
  context.fillRect(0, 0, 1, 1)
  const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data
  return [r, g, b, a / 255]
}

function over(top: RGBA, below: RGBA): RGBA {
  return [0, 1, 2].map((channel) => top[channel] * top[3] + below[channel] * (1 - top[3])).concat(1) as RGBA
}

function luminance(rgb: readonly number[]) {
  const [r, g, b] = rgb.map((value) => value / 255).map((c) => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/**
 * Story-test helper: WCAG contrast of an ink on a fill, which may be see-through and then
 * shows the surface below. Takes computed CSS colors. axe does not check icons.
 */
export function contrastRatio(ink: string, fill: string, surface = fill) {
  const [a, b] = [luminance(toRgba(ink)), luminance(over(toRgba(fill), toRgba(surface)))]
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}
