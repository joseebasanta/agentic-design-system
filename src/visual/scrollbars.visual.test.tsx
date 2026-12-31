/**
 * Visual regression for ScrollArea. Playwright hides every scrollbar, so these tests have a browser
 * of their own that shows them (`visual-scrollbars` in vite.config.ts). The commands are the same:
 * see components.visual.test.tsx.
 */
import { act } from 'react'
import type { ComponentType } from 'react'
import { createRoot } from 'react-dom/client'
import type { Root } from 'react-dom/client'
import { afterEach, expect, test } from 'vitest'
import { page } from 'vitest/browser'
import { composeStories } from '@storybook/react-vite'
import '../index.css'
import * as ScrollAreaStories from '../components/ScrollArea/ScrollArea.stories'
import { settled } from './settled'

const scrollArea = composeStories(ScrollAreaStories)

let root: Root | undefined
afterEach(() => {
  act(() => root?.unmount())
  document.body.replaceChildren()
})

async function show(Story: ComponentType) {
  const container = document.createElement('div')
  container.style.cssText = 'display: inline-block; min-width: 520px; padding: 16px; background: var(--ads-color-bg-white-0);'
  document.body.append(container)
  root = createRoot(container)
  await act(async () => root!.render(<Story />))
  // Off every scrollbar, because a hover makes it dark.
  await page.elementLocator(container).hover({ position: { x: 1, y: 1 } })
  await settled()
  return container
}

/** Room that the scrollbars take: at the side, at the bottom, and at the left. */
const strips = (container: Element) => [...container.querySelectorAll<HTMLElement>('.ads-scroll-area__viewport')]
  .map((area) => [area.offsetWidth - area.clientWidth, area.offsetHeight - area.clientHeight, area.clientLeft])

test('scroll-area-matrix', async () => {
  const container = await show(scrollArea.Matrix)
  // Widths from Figma: medium, small and x-small, in both styles.
  expect(strips(container)).toEqual([[20, 0, 0], [16, 0, 0], [12, 0, 0], [20, 0, 0], [16, 0, 0], [12, 0, 0]])
  await expect.element(page.elementLocator(container)).toMatchScreenshot('scroll-area-matrix')
})

test('scroll-area-directions', async () => {
  const container = await show(scrollArea.Directions)
  // From right to left, the scrollbar is on the left.
  expect(strips(container)).toEqual([[20, 20, 0], [20, 20, 20]])
  await expect.element(page.elementLocator(container)).toMatchScreenshot('scroll-area-directions')
})

test('scroll-area-themes', async () => {
  await expect.element(page.elementLocator(await show(scrollArea.ThemeSurfaces))).toMatchScreenshot('scroll-area-themes')
})
