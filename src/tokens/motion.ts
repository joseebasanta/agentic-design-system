export { motionDurations, motionEasing, motionImplementation, motionPattern, motionProvenance } from './motion.generated'
import type { motionDurations } from './motion.generated'

export type MotionSpeed = typeof motionDurations[number]['key']
