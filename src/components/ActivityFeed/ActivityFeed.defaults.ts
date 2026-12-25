/** Runtime defaults shared with the Storybook Default column. */
export const activityFeedItemDefaults = {
  status: 'neutral',
} as const

/** Name of the download button when `downloadLabel` is not set. */
export const defaultDownloadLabel = (fileName: string) => `Download ${fileName}`
