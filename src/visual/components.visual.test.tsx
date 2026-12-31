/**
 * Visual regression for the Figma matrices and theme pages.
 *
 *   npm run test:visual            compare with the committed baselines
 *   npm run test:visual:update     accept the current rendering as the new baseline
 *
 * Baselines are rendered in the CI image (mcr.microsoft.com/playwright, version in
 * .github/workflows/ci.yml). Text anti-aliasing depends on the operating system's
 * font stack, so compare in that image:
 *
 *   docker run --rm -v "$PWD":/work -w /work mcr.microsoft.com/playwright:v1.65.1-noble \
 *     sh -c "npm ci && npm run test:visual"
 *
 * Up to 0.1% of pixels may differ; layout, color and missing-icon changes do not pass.
 */
import { createRoot } from 'react-dom/client'
import type { Root } from 'react-dom/client'
import { act } from 'react'
import type { ComponentType } from 'react'
import { afterEach, describe, expect, test } from 'vitest'
import { page } from 'vitest/browser'
import { composeStories } from '@storybook/react-vite'
import '../index.css'
import { settled } from './settled'
import * as AccordionStories from '../components/Accordion/Accordion.stories'
import * as ActivityFeedStories from '../components/ActivityFeed/ActivityFeed.stories'
import * as AlertStories from '../components/Alert/Alert.stories'
import * as AvatarStories from '../components/Avatar/Avatar.stories'
import * as BadgeStories from '../components/Badge/Badge.stories'
import * as BannerStories from '../components/Banner/Banner.stories'
import * as BreadcrumbItemStories from '../components/Breadcrumbs/BreadcrumbItem.stories'
import * as BreadcrumbsStories from '../components/Breadcrumbs/Breadcrumbs.stories'
import * as ButtonGroupItemStories from '../components/ButtonGroup/ButtonGroupItem.stories'
import * as ButtonGroupStories from '../components/ButtonGroup/ButtonGroup.stories'
import * as ButtonStories from '../components/Button/Button.stories'
import * as ChartLegendStories from '../components/ChartLegend/ChartLegend.stories'
import * as CheckboxCardStories from '../components/Checkbox/CheckboxCard.stories'
import * as CheckboxStories from '../components/Checkbox/Checkbox.stories'
import * as CommandMenuItemStories from '../components/CommandMenu/CommandMenuItem.stories'
import * as CommandMenuStories from '../components/CommandMenu/CommandMenu.stories'
import * as CompactButtonStories from '../components/CompactButton/CompactButton.stories'
import * as ContentLabelStories from '../components/ContentLabel/ContentLabel.stories'
import * as DatePickerStories from '../components/DatePicker/DatePicker.stories'
import * as DividerStories from '../components/Divider/Divider.stories'
import * as DrawerStories from '../components/Drawer/Drawer.stories'
import * as DropdownStories from '../components/Dropdown/Dropdown.stories'
import * as FancyButtonStories from '../components/FancyButton/FancyButton.stories'
import * as FileUploadStories from '../components/FileUpload/FileUpload.stories'
import * as FilterBarStories from '../components/FilterBar/FilterBar.stories'
import * as FilterPanelStories from '../components/FilterPanel/FilterPanel.stories'
import * as HintTextStories from '../components/HintText/HintText.stories'
import * as ModalStories from '../components/Modal/Modal.stories'
import * as StatusModalStories from '../components/Modal/StatusModal.stories'
import * as NotificationFeedStories from '../components/NotificationFeed/NotificationFeed.stories'
import * as PaginationStories from '../components/Pagination/Pagination.stories'
import * as PopoverStories from '../components/Popover/Popover.stories'
import * as CircularProgressBarStories from '../components/ProgressBar/CircularProgressBar.stories'
import * as ProgressBarStories from '../components/ProgressBar/ProgressBar.stories'
import * as RadioCardStories from '../components/Radio/RadioCard.stories'
import * as RadioGroupStories from '../components/Radio/RadioGroup.stories'
import * as RadioStories from '../components/Radio/Radio.stories'
import * as RatingBarStories from '../components/Rating/RatingBar.stories'
import * as RatingInputStories from '../components/Rating/RatingInput.stories'
import * as RatingStories from '../components/Rating/Rating.stories'
import * as CompactSelectStories from '../components/Select/CompactSelect.stories'
import * as InlineSelectStories from '../components/Select/InlineSelect.stories'
import * as SelectStories from '../components/Select/Select.stories'
import * as RangeSliderStories from '../components/Slider/RangeSlider.stories'
import * as SliderStories from '../components/Slider/Slider.stories'
import * as StepIndicatorSidebarStories from '../components/StepIndicator/StepIndicatorSidebar.stories'
import * as StepIndicatorStories from '../components/StepIndicator/StepIndicator.stories'
import * as StepperDotsStories from '../components/StepIndicator/StepperDots.stories'
import * as TableStories from '../components/Table/Table.stories'
import * as TagStories from '../components/Tag/Tag.stories'
import * as CharacterCounterStories from '../components/TextArea/CharacterCounter.stories'
import * as TextAreaStories from '../components/TextArea/TextArea.stories'
import * as TabMenuStories from '../components/TabMenu/TabMenu.stories'
import * as KeyIconStories from '../components/KeyIcon/KeyIcon.stories'
import * as LabelStories from '../components/Label/Label.stories'
import * as LinkButtonStories from '../components/LinkButton/LinkButton.stories'
import * as PasswordStrengthStories from '../components/PasswordStrength/PasswordStrength.stories'
import * as ProviderAuthButtonStories from '../components/ProviderAuthButton/ProviderAuthButton.stories'
import * as TextInputStories from '../components/TextInput/TextInput.stories'
import * as ToasterStories from '../components/Toaster/Toaster.stories'

// Tell React this is a test environment so act() flushes without warnings.
;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const accordion = composeStories(AccordionStories)
const activityFeed = composeStories(ActivityFeedStories)
const alert = composeStories(AlertStories)
const avatar = composeStories(AvatarStories)
const banner = composeStories(BannerStories)
const breadcrumbItem = composeStories(BreadcrumbItemStories)
const breadcrumbs = composeStories(BreadcrumbsStories)
const buttonGroup = composeStories(ButtonGroupStories)
const buttonGroupItem = composeStories(ButtonGroupItemStories)
const button = composeStories(ButtonStories)
const checkboxCard = composeStories(CheckboxCardStories)
const chartLegend = composeStories(ChartLegendStories)
const checkbox = composeStories(CheckboxStories)
const commandMenuItem = composeStories(CommandMenuItemStories)
const commandMenu = composeStories(CommandMenuStories)
const compactButton = composeStories(CompactButtonStories)
const datePicker = composeStories(DatePickerStories)
const divider = composeStories(DividerStories)
const drawer = composeStories(DrawerStories)
const dropdown = composeStories(DropdownStories)
const fancyButton = composeStories(FancyButtonStories)
const fileUpload = composeStories(FileUploadStories as never) as unknown as Record<string, ComponentType>
const filterBar = composeStories(FilterBarStories)
const filterPanel = composeStories(FilterPanelStories)
const contentLabel = composeStories(ContentLabelStories)
const hintText = composeStories(HintTextStories)
const modal = composeStories(ModalStories)
const statusModal = composeStories(StatusModalStories)
const notificationFeed = composeStories(NotificationFeedStories)
const pagination = composeStories(PaginationStories)
const popover = composeStories(PopoverStories)
const circularProgressBar = composeStories(CircularProgressBarStories)
const progressBar = composeStories(ProgressBarStories)
const radioCard = composeStories(RadioCardStories)
const radioGroup = composeStories(RadioGroupStories)
const radio = composeStories(RadioStories)
const ratingBar = composeStories(RatingBarStories)
const ratingInput = composeStories(RatingInputStories)
const rating = composeStories(RatingStories)
const select = composeStories(SelectStories)
const compactSelect = composeStories(CompactSelectStories)
const inlineSelect = composeStories(InlineSelectStories)
const slider = composeStories(SliderStories)
const rangeSlider = composeStories(RangeSliderStories)
const stepIndicator = composeStories(StepIndicatorStories)
const stepIndicatorSidebar = composeStories(StepIndicatorSidebarStories)
const stepperDots = composeStories(StepperDotsStories)
const table = composeStories(TableStories)
const tag = composeStories(TagStories)
const characterCounter = composeStories(CharacterCounterStories)
const textArea = composeStories(TextAreaStories)
const tabMenu = composeStories(TabMenuStories)
const keyIcon = composeStories(KeyIconStories)
const label = composeStories(LabelStories)
const passwordStrength = composeStories(PasswordStrengthStories)
const linkButton = composeStories(LinkButtonStories)
// Union props defeat composeStories' typing; the stories are plain components here.
const badge = composeStories(BadgeStories) as unknown as Record<string, ComponentType>
const providerAuthButton = composeStories(ProviderAuthButtonStories) as unknown as Record<string, ComponentType>
const textInput = composeStories(TextInputStories)
const toaster = composeStories(ToasterStories)

const cases = {
  'accordion-states': accordion.StateMatrix,
  'accordion-themes': accordion.ThemeSurfaces,
  'activity-feed-types': activityFeed.TypeMatrix,
  'activity-feed-parts': activityFeed.PartsMatrix,
  'activity-feed-themes': activityFeed.ThemeSurfaces,
  'alert-small': alert.MatrixSmall,
  'alert-large': alert.MatrixLarge,
  'alert-themes': alert.ThemeSurfaces,
  'avatar-sizes': avatar.SizeMatrix,
  'avatar-statuses': avatar.StatusMatrix,
  'avatar-groups': avatar.GroupMatrix,
  'avatar-themes': avatar.ThemeSurfaces,
  'badge-colors': badge.ColorMatrix,
  'badge-sizes': badge.SizeMatrix,
  'badge-statuses': badge.StatusMatrix,
  'badge-themes': badge.ThemeSurfaces,
  'banner-styles': banner.StyleMatrix,
  'banner-parts': banner.PartsMatrix,
  'banner-themes': banner.ThemeSurfaces,
  'breadcrumb-item-states': breadcrumbItem.StateMatrix,
  'breadcrumbs-dividers': breadcrumbs.DividerMatrix,
  'breadcrumbs-themes': breadcrumbs.ThemeSurfaces,
  'breadcrumbs-wrapping': breadcrumbs.Wrapping,
  'button-group-layouts': buttonGroup.Layouts,
  'button-group-sizes': buttonGroup.SizeMatrix,
  'button-group-states': buttonGroupItem.StateMatrix,
  'button-group-themes': buttonGroup.ThemeSurfaces,
  'button-medium': button.MatrixMedium,
  'button-sizes': button.Sizes,
  'chart-legend-colors': chartLegend.Matrix,
  'checkbox-card-states': checkboxCard.StateMatrix,
  'checkbox-card-themes': checkboxCard.ThemeSurfaces,
  'checkbox-labels': checkbox.LabelMatrix,
  'checkbox-states': checkbox.StateMatrix,
  'checkbox-themes': checkbox.ThemeSurfaces,
  'command-menu-dialog': commandMenu.Dialog,
  'command-menu-item-types': commandMenuItem.TypeMatrix,
  'command-menu-narrow': commandMenu.Narrow,
  'command-menu-themes': commandMenu.ThemeSurfaces,
  'compact-button-states': compactButton.StateMatrix,
  'compact-button-themes': compactButton.ThemeSurfaces,
  'content-label-matrix': contentLabel.Matrix,
  'content-label-themes': contentLabel.Themes,
  'date-picker-date': datePicker.DateDialog,
  'date-picker-languages': datePicker.LanguagesAndNarrow,
  'date-picker-range': datePicker.RangeDialog,
  'date-picker-themes': datePicker.ThemeSurfaces,
  'divider-themes': divider.ThemeSurfaces,
  'divider-types': divider.TypeMatrix,
  'divider-variants': divider.Variants,
  'drawer-long': drawer.LongContent,
  'drawer-panel': drawer.PanelInPlace,
  'drawer-parts': drawer.PartsMatrix,
  'drawer-themes': drawer.ThemeSurfaces,
  'dropdown-matrix': dropdown.Matrix,
  'dropdown-themes': dropdown.Themes,
  'fancy-button-states': fancyButton.StateMatrix,
  'fancy-button-themes': fancyButton.ThemeSurfaces,
  'file-upload-matrix': fileUpload.Matrix,
  'file-upload-themes': fileUpload.Themes,
  'filter-bar-types': filterBar.TypeMatrix,
  'filter-bar-phone': filterBar.Phone,
  'filter-bar-themes': filterBar.Themes,
  'filter-panel-blocks': filterPanel.BlockMatrix,
  'filter-panel-themes': filterPanel.Themes,
  'hint-text-states': hintText.Matrix,
  'key-icon-matrix': keyIcon.Matrix,
  'key-icon-themes': keyIcon.Themes,
  'modal-long': modal.LongContent,
  'modal-panel': modal.PanelInPlace,
  'modal-parts': modal.PartsMatrix,
  'modal-themes': modal.ThemeSurfaces,
  'notification-feed': notificationFeed.Matrix,
  'notification-feed-narrow': notificationFeed.LongListOnAPhone,
  'notification-feed-themes': notificationFeed.ThemeSurfaces,
  'pagination': pagination.Matrix,
  'pagination-narrow': pagination.Widths,
  'pagination-themes': pagination.ThemeSurfaces,
  'progress-bar': progressBar.Matrix,
  'progress-bar-long-text': progressBar.LongText,
  popover: popover.Panels,
  'popover-tail': popover.Placements,
  'popover-themes': popover.ThemeSurfaces,
  'circular-progress-bar': circularProgressBar.CircularMatrix,
  'radio-card-states': radioCard.StateMatrix,
  'radio-groups': radioGroup.Groups,
  'radio-labels': radio.LabelMatrix,
  'radio-states': radio.StateMatrix,
  'radio-themes': radio.ThemeSurfaces,
  'rating-bar': ratingBar.Matrix,
  'rating-input': ratingInput.Matrix,
  'rating-symbols': rating.Matrix,
  'rating-themes': rating.ThemeSurfaces,
  'select-states': select.StateMatrix,
  'select-sizes': select.SizeMatrix,
  'select-list': select.OpenList,
  'select-themes': select.Themes,
  'compact-select': compactSelect.Matrix,
  'compact-select-in-input': compactSelect.InTextInputMatrix,
  'inline-select': inlineSelect.Matrix,
  'slider': slider.Matrix,
  'slider-themes': slider.Themes,
  'range-slider': rangeSlider.Matrix,
  'step-indicator': stepIndicator.Matrix,
  'step-indicator-themes': stepIndicator.Themes,
  'step-indicator-sidebar': stepIndicatorSidebar.Panel,
  'stepper-dots': stepperDots.Matrix,
  table: table.Matrix,
  'table-narrow': table.Narrow,
  'table-themes': table.Themes,
  tag: tag.Matrix,
  'tag-narrow': tag.Narrow,
  'tag-themes': tag.Themes,
  'character-counter': characterCounter.States,
  'text-area': textArea.StateMatrix,
  'text-area-narrow': textArea.Narrow,
  'text-area-themes': textArea.ThemeSurfaces,
  'tab-menu': tabMenu.Matrix,
  'tab-menu-vertical': tabMenu.Columns,
  'tab-menu-themes': tabMenu.Themes,
  'status-modal-start': statusModal.StartPanel,
  'status-modal-center-dark': statusModal.CenterPanel,
  'label-parts': label.Matrix,
  'link-button-states': linkButton.StateMatrix,
  'link-button-themes': linkButton.ThemeSurfaces,
  'password-strength-states': passwordStrength.Matrix,
  'provider-auth-button-profiles': providerAuthButton.ProviderProfiles,
  'text-input-states': textInput.StateMatrix,
  'text-input-themes': textInput.ThemeSurfaces,
  'toaster-placement': toaster.FigmaPlacement,
  'toaster-narrow': toaster.NarrowScreen,
  'toaster-light': toaster.LightTheme,
  'toaster-dark': toaster.DarkTheme,
}

let root: Root | undefined
afterEach(() => {
  act(() => root?.unmount())
  document.body.replaceChildren()
})

// The pseudo-states addon does not run here, so "Hover" and "Focus-visible" columns
// render the default state. This checks FancyButton's :hover with a real pointer.
test('FancyButton changes under a real pointer', async () => {
  const container = document.createElement('div')
  container.dataset.colorScope = ''
  document.body.append(container)
  root = createRoot(container)
  await act(async () => root!.render(<fancyButton.ChooseAnAppearance />))
  const surface = (button: Element) => {
    const { backgroundImage, backgroundColor } = getComputedStyle(button)
    return backgroundImage + backgroundColor
  }
  for (const mode of ['light', 'dark']) {
    container.dataset.colorMode = mode
    for (const button of container.querySelectorAll('button')) {
      await page.elementLocator(document.body).hover({ position: { x: 1, y: 1 } })
      await Promise.all(button.getAnimations().map((animation) => animation.finished))
      const rest = surface(button)
      await page.elementLocator(button).hover()
      await expect.poll(() => surface(button), { message: `${mode} ${button.textContent}` }).not.toBe(rest)
    }
  }
})

describe('visual regression', () => {
  for (const [name, Story] of Object.entries(cases)) {
    test(name, async () => {
      const container = document.createElement('div')
      // Width-filling components (Divider, TextInput) need room; matrices grow past it.
      container.style.cssText = 'display: inline-block; min-width: 520px; padding: 16px; background: var(--ads-color-bg-white-0);'
      document.body.append(container)
      root = createRoot(container)
      await act(async () => root!.render(<Story />))
      // Off every control, so a hover never depends on the test before this one.
      await page.elementLocator(container).hover({ position: { x: 1, y: 1 } })
      await settled()
      await expect.element(page.elementLocator(container)).toMatchScreenshot(name)
    })
  }
})
