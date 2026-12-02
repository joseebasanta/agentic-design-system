// Generated from tokens/motion.tokens.json. Run npm run tokens:build.
export const motionProvenance = {
  "fileKey": "jc3iyvFl45ESgrCMzprckl",
  "node": "2814:1329",
  "table": "4086:606",
  "page": "553:14960",
  "inspection": "Text specifications verified through Figma MCP. No reactions on the source page, no keyframe animations in the overview, and no motion-named local variables were found.",
  "guidance": "Speed varies according to content size and travel distance. Maintain continuity and consistency, and prioritize performance and accessibility.",
  "delay": null,
  "spring": null,
  "prototypeStates": null
} as const
export const motionDurations = [
  {
    "key": "extra-fast",
    "name": "Extra Fast",
    "milliseconds": 100,
    "source": {
      "name": "4086:849",
      "duration": "4086:825",
      "trigger": "4086:837",
      "type": "4086:652"
    },
    "css": "--ads-motion-duration-extra-fast",
    "value": "100ms"
  },
  {
    "key": "fast",
    "name": "Fast",
    "milliseconds": 200,
    "source": {
      "name": "4086:868",
      "duration": "4086:880",
      "trigger": "4086:895",
      "type": "4086:903"
    },
    "css": "--ads-motion-duration-fast",
    "value": "200ms"
  },
  {
    "key": "normal",
    "name": "Normal",
    "milliseconds": 300,
    "source": {
      "name": "4086:871",
      "duration": "4086:884",
      "trigger": "4086:897",
      "type": "4086:905"
    },
    "css": "--ads-motion-duration-normal",
    "value": "300ms"
  },
  {
    "key": "slow",
    "name": "Slow",
    "milliseconds": 400,
    "source": {
      "name": "4086:874",
      "duration": "4086:888",
      "trigger": "4086:899",
      "type": "4086:907"
    },
    "css": "--ads-motion-duration-slow",
    "value": "400ms"
  },
  {
    "key": "extra-slow",
    "name": "Extra Slow",
    "milliseconds": 500,
    "source": {
      "name": "4086:877",
      "duration": "4086:892",
      "trigger": "4086:901",
      "type": "4086:909"
    },
    "css": "--ads-motion-duration-extra-slow",
    "value": "500ms"
  }
] as const
export const motionEasing = {
  "name": "Ease Out",
  "css": "--ads-motion-easing-ease-out",
  "value": "cubic-bezier(0, 0, 0.58, 1)",
  "source": "4086:652",
  "mapping": "CSS ease-out is the browser mapping of the documented label. Figma control points are not exposed by an accessible prototype."
} as const
export const motionPattern = {
  "name": "Dissolve",
  "trigger": "While Hovering"
} as const
export const motionImplementation = {
  "delayMilliseconds": 0,
  "reducedMotion": "Remove the opacity transition and show the requested state immediately.",
  "states": "The Ready and Active surfaces are illustrative product examples. Source prototype endpoints were unavailable.",
  "keyboard": "Focus mirrors hover. Native button activation toggles a persistent state. Replay starts the same dissolve again.",
  "defaultSpeed": "normal"
} as const
