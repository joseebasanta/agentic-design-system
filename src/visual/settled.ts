import { expect } from 'vitest'

/** Wait until fonts are loaded and every icon mask has a URL. */
export async function settled() {
  // document.fonts.ready only waits for faces already requested, and a face is
  // requested at first layout. Load every declared face so a screenshot never
  // catches the fallback font, then fail loudly if the system fonts are in use.
  await Promise.all([...document.fonts].map((face) => face.load().catch(() => face)))
  await document.fonts.ready
  for (const font of ['400 14px "ADS Inter"', '500 14px "ADS Inter"', '500 14px "ADS Inter Display"']) {
    expect(document.fonts.check(font), `${font} is loaded`).toBe(true)
  }
  await expect.poll(() => [...document.querySelectorAll<HTMLElement>('.ads-icon')]
    .every((icon) => icon.style.maskImage !== '')).toBe(true)
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
}
