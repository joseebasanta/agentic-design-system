/**
 * Visual regression for the Figma matrices and theme pages.
 *
 *   npm run test:visual            compare with the committed baselines
 *   npm run test:visual:update     accept the current rendering as the new baseline
 *
 * Baselines are per browser and platform (`*-chromium-linux.png`). Fonts and
 * anti-aliasing differ slightly between Chromium builds, so small differences are
 * tolerated; layout, color and missing-icon changes are not.
 */
import { createRoot } from 'react-dom/client'
import type { Root } from 'react-dom/client'
import { act } from 'react'
import type { ComponentType } from 'react'
import { afterEach, describe, expect, test } from 'vitest'
import { page } from 'vitest/browser'
import { composeStories } from '@storybook/react-vite'
import '../index.css'
import * as AlertStories from '../components/Alert/Alert.stories'
import * as ButtonStories from '../components/Button/Button.stories'
import * as CheckboxStories from '../components/Checkbox/Checkbox.stories'
import * as DividerStories from '../components/Divider/Divider.stories'
import * as LinkButtonStories from '../components/LinkButton/LinkButton.stories'
import * as ProviderAuthButtonStories from '../components/ProviderAuthButton/ProviderAuthButton.stories'
import * as TextInputStories from '../components/TextInput/TextInput.stories'

const alert = composeStories(AlertStories)
const button = composeStories(ButtonStories)
const checkbox = composeStories(CheckboxStories)
const divider = composeStories(DividerStories)
const linkButton = composeStories(LinkButtonStories)
// The union props of ProviderAuthButton defeat composeStories' typing; the stories are plain components here.
const providerAuthButton = composeStories(ProviderAuthButtonStories) as unknown as Record<string, ComponentType>
const textInput = composeStories(TextInputStories)

const cases = {
  'alert-small': alert.MatrixSmall,
  'alert-large': alert.MatrixLarge,
  'alert-themes': alert.ThemeSurfaces,
  'button-medium': button.MatrixMedium,
  'button-sizes': button.Sizes,
  'checkbox-states': checkbox.StateMatrix,
  'checkbox-themes': checkbox.ThemeSurfaces,
  'divider-variants': divider.Variants,
  'link-button-states': linkButton.StateMatrix,
  'link-button-themes': linkButton.ThemeSurfaces,
  'provider-auth-button-profiles': providerAuthButton.ProviderProfiles,
  'text-input-states': textInput.StateMatrix,
  'text-input-themes': textInput.ThemeSurfaces,
}

let root: Root | undefined
afterEach(() => {
  act(() => root?.unmount())
  document.body.replaceChildren()
})

/** Wait until fonts are loaded and every icon mask has a URL. */
async function settled() {
  await document.fonts.ready
  await expect.poll(() => [...document.querySelectorAll<HTMLElement>('.ads-icon')]
    .every((icon) => icon.style.maskImage !== '')).toBe(true)
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
}

describe('visual regression', () => {
  for (const [name, Story] of Object.entries(cases)) {
    test(name, async () => {
      const container = document.createElement('div')
      // Width-filling components (Divider, TextInput) need room; matrices grow past it.
      container.style.cssText = 'display: inline-block; min-width: 520px; padding: 16px; background: var(--ads-color-bg-white-0);'
      document.body.append(container)
      root = createRoot(container)
      await act(async () => root!.render(<Story />))
      await settled()
      await expect.element(page.elementLocator(container)).toMatchScreenshot(name)
    })
  }
})
