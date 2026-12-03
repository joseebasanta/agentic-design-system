import type { CSSProperties } from 'react'
import { radiusTokens } from './radius.generated'

export { radiusTokens, radiusProvenance, radiusOverview, radiusCornerExamples, radiusAssignments } from './radius.generated'
export type RadiusName = typeof radiusTokens[number]['name']
export interface RadiusCorners {
  topLeft: RadiusName
  topRight: RadiusName
  bottomRight: RadiusName
  bottomLeft: RadiusName
}

/** Physical corners stay in place in both LTR and RTL layouts. */
export function radiusStyle(radius: RadiusName | RadiusCorners): CSSProperties {
  const value = (name: RadiusName) => `var(--ads-${name})`
  if (typeof radius === 'string') return { borderRadius: value(radius) }
  return {
    borderTopLeftRadius: value(radius.topLeft),
    borderTopRightRadius: value(radius.topRight),
    borderBottomRightRadius: value(radius.bottomRight),
    borderBottomLeftRadius: value(radius.bottomLeft),
  }
}
