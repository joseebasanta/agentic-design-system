// Generated from tokens/shadows.tokens.json. Run npm run tokens:build.
export const shadowProvenance = {
  "fileKey": "jc3iyvFl45ESgrCMzprckl",
  "overview": "2767:1801",
  "guidelines": "2767:3102",
  "background": "bg/white-0",
  "sampleBackdrop": "bg/soft-200",
  "discrepancies": [
    {
      "node": "385:2367",
      "style": "components/toggle/switch",
      "note": "The inspected switch knob uses detached effects with different blur, offsets and opacity from the named effect style. Its fill is static/static-white. This catalog preserves the named style and uses the foundation comparison surface."
    },
    {
      "node": "2604:266",
      "style": "Tooltip",
      "note": "The inspected Tooltip component uses a detached two-layer drop shadow instead of the named eight-layer Tooltip style. This catalog preserves the named style."
    }
  ]
} as const
export const shadowTokens = [
  {
    "id": "S:9012745ae16ee0203793cbcf7b3cc69085bdbd6f,",
    "name": "regular-shadow/x-small",
    "description": "",
    "effects": [
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 2,
        "boundVariables": {},
        "color": {
          "r": 0.03921568766236305,
          "g": 0.05098039284348488,
          "b": 0.0784313753247261,
          "a": 0.029999999329447746
        },
        "offset": {
          "x": 0,
          "y": 1
        },
        "spread": 0,
        "blendMode": "NORMAL",
        "showShadowBehindNode": false,
        "colorToken": null
      }
    ],
    "css": "--ads-shadow-regular-shadow-x-small",
    "node": "2768:424",
    "surface": {
      "css": "--ads-color-bg-white-0",
      "name": "bg/white-0",
      "gradient": false
    },
    "role": null,
    "value": "0px 1px 2px 0px color(srgb 0.03921568766236305 0.05098039284348488 0.0784313753247261 / 0.029999999329447746)"
  },
  {
    "id": "S:820595192079dd1f36117948d65d0b4409d401af,",
    "name": "regular-shadow/medium",
    "description": "",
    "effects": [
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 32,
        "boundVariables": {},
        "color": {
          "r": 0.0533333346247673,
          "g": 0.06933332979679108,
          "b": 0.1066666692495346,
          "a": 0.10000000149011612
        },
        "offset": {
          "x": 0,
          "y": 16
        },
        "spread": -12,
        "blendMode": "NORMAL",
        "showShadowBehindNode": true,
        "colorToken": null
      }
    ],
    "css": "--ads-shadow-regular-shadow-medium",
    "node": "2768:425",
    "surface": {
      "css": "--ads-color-bg-white-0",
      "name": "bg/white-0",
      "gradient": false
    },
    "role": null,
    "value": "0px 16px 32px -12px color(srgb 0.0533333346247673 0.06933332979679108 0.1066666692495346 / 0.10000000149011612)"
  },
  {
    "id": "S:fab8d0b0af24b3e632d76c36bf677299234d1bf4,",
    "name": "custom-shadows/large",
    "description": "",
    "effects": [
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 96,
        "boundVariables": {},
        "color": {
          "r": 0.20000000298023224,
          "g": 0.20000000298023224,
          "b": 0.20000000298023224,
          "a": 0.05999999865889549
        },
        "offset": {
          "x": 0,
          "y": 96
        },
        "spread": -32,
        "blendMode": "NORMAL",
        "showShadowBehindNode": false,
        "colorToken": null
      },
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 48,
        "boundVariables": {},
        "color": {
          "r": 0.20000000298023224,
          "g": 0.20000000298023224,
          "b": 0.20000000298023224,
          "a": 0.03999999910593033
        },
        "offset": {
          "x": 0,
          "y": 48
        },
        "spread": -24,
        "blendMode": "NORMAL",
        "showShadowBehindNode": false,
        "colorToken": null
      },
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 24,
        "boundVariables": {},
        "color": {
          "r": 0.20000000298023224,
          "g": 0.20000000298023224,
          "b": 0.20000000298023224,
          "a": 0.03999999910593033
        },
        "offset": {
          "x": 0,
          "y": 24
        },
        "spread": -12,
        "blendMode": "NORMAL",
        "showShadowBehindNode": false,
        "colorToken": null
      },
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 12,
        "boundVariables": {},
        "color": {
          "r": 0.20000000298023224,
          "g": 0.20000000298023224,
          "b": 0.20000000298023224,
          "a": 0.03999999910593033
        },
        "offset": {
          "x": 0,
          "y": 12
        },
        "spread": -6,
        "blendMode": "NORMAL",
        "showShadowBehindNode": false,
        "colorToken": null
      },
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 6,
        "boundVariables": {},
        "color": {
          "r": 0.20000000298023224,
          "g": 0.20000000298023224,
          "b": 0.20000000298023224,
          "a": 0.03999999910593033
        },
        "offset": {
          "x": 0,
          "y": 6
        },
        "spread": -3,
        "blendMode": "NORMAL",
        "showShadowBehindNode": false,
        "colorToken": null
      },
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 3,
        "boundVariables": {},
        "color": {
          "r": 0.20000000298023224,
          "g": 0.20000000298023224,
          "b": 0.20000000298023224,
          "a": 0.019999999552965164
        },
        "offset": {
          "x": 0,
          "y": 3
        },
        "spread": -1.5,
        "blendMode": "NORMAL",
        "showShadowBehindNode": false,
        "colorToken": null
      },
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 1,
        "boundVariables": {},
        "color": {
          "r": 0.20000000298023224,
          "g": 0.20000000298023224,
          "b": 0.20000000298023224,
          "a": 0.03999999910593033
        },
        "offset": {
          "x": 0,
          "y": 1
        },
        "spread": 0.5,
        "blendMode": "NORMAL",
        "showShadowBehindNode": false,
        "colorToken": null
      },
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 0,
        "boundVariables": {},
        "color": {
          "r": 0.20000000298023224,
          "g": 0.20000000298023224,
          "b": 0.20000000298023224,
          "a": 0.03999999910593033
        },
        "offset": {
          "x": 0,
          "y": 0
        },
        "spread": 1,
        "blendMode": "NORMAL",
        "showShadowBehindNode": false,
        "colorToken": null
      },
      {
        "type": "INNER_SHADOW",
        "visible": true,
        "radius": 1,
        "boundVariables": {},
        "color": {
          "r": 0.20000000298023224,
          "g": 0.20000000298023224,
          "b": 0.20000000298023224,
          "a": 0.05999999865889549
        },
        "offset": {
          "x": 0,
          "y": -1
        },
        "spread": -0.5,
        "blendMode": "NORMAL",
        "colorToken": null
      }
    ],
    "css": "--ads-shadow-custom-shadows-large",
    "node": "166516:14633",
    "surface": {
      "css": "--ads-color-bg-white-0",
      "name": "bg/white-0",
      "gradient": false
    },
    "role": null,
    "value": "inset 0px -1px 1px -0.5px color(srgb 0.20000000298023224 0.20000000298023224 0.20000000298023224 / 0.05999999865889549), 0px 0px 0px 1px color(srgb 0.20000000298023224 0.20000000298023224 0.20000000298023224 / 0.03999999910593033), 0px 1px 1px 0.5px color(srgb 0.20000000298023224 0.20000000298023224 0.20000000298023224 / 0.03999999910593033), 0px 3px 3px -1.5px color(srgb 0.20000000298023224 0.20000000298023224 0.20000000298023224 / 0.019999999552965164), 0px 6px 6px -3px color(srgb 0.20000000298023224 0.20000000298023224 0.20000000298023224 / 0.03999999910593033), 0px 12px 12px -6px color(srgb 0.20000000298023224 0.20000000298023224 0.20000000298023224 / 0.03999999910593033), 0px 24px 24px -12px color(srgb 0.20000000298023224 0.20000000298023224 0.20000000298023224 / 0.03999999910593033), 0px 48px 48px -24px color(srgb 0.20000000298023224 0.20000000298023224 0.20000000298023224 / 0.03999999910593033), 0px 96px 96px -32px color(srgb 0.20000000298023224 0.20000000298023224 0.20000000298023224 / 0.05999999865889549)"
  },
  {
    "id": "S:9bd317f3d95bfdef127861fd9993f1065ee3f06b,",
    "name": "custom-shadows/medium",
    "description": "",
    "effects": [
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 48,
        "boundVariables": {},
        "color": {
          "r": 0.20000000298023224,
          "g": 0.20000000298023224,
          "b": 0.20000000298023224,
          "a": 0.03999999910593033
        },
        "offset": {
          "x": 0,
          "y": 48
        },
        "spread": -24,
        "blendMode": "NORMAL",
        "showShadowBehindNode": false,
        "colorToken": null
      },
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 24,
        "boundVariables": {},
        "color": {
          "r": 0.20000000298023224,
          "g": 0.20000000298023224,
          "b": 0.20000000298023224,
          "a": 0.03999999910593033
        },
        "offset": {
          "x": 0,
          "y": 24
        },
        "spread": -12,
        "blendMode": "NORMAL",
        "showShadowBehindNode": false,
        "colorToken": null
      },
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 12,
        "boundVariables": {},
        "color": {
          "r": 0.20000000298023224,
          "g": 0.20000000298023224,
          "b": 0.20000000298023224,
          "a": 0.03999999910593033
        },
        "offset": {
          "x": 0,
          "y": 12
        },
        "spread": -6,
        "blendMode": "NORMAL",
        "showShadowBehindNode": false,
        "colorToken": null
      },
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 6,
        "boundVariables": {},
        "color": {
          "r": 0.20000000298023224,
          "g": 0.20000000298023224,
          "b": 0.20000000298023224,
          "a": 0.03999999910593033
        },
        "offset": {
          "x": 0,
          "y": 6
        },
        "spread": -3,
        "blendMode": "NORMAL",
        "showShadowBehindNode": false,
        "colorToken": null
      },
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 3,
        "boundVariables": {},
        "color": {
          "r": 0.20000000298023224,
          "g": 0.20000000298023224,
          "b": 0.20000000298023224,
          "a": 0.019999999552965164
        },
        "offset": {
          "x": 0,
          "y": 3
        },
        "spread": -1.5,
        "blendMode": "NORMAL",
        "showShadowBehindNode": false,
        "colorToken": null
      },
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 1,
        "boundVariables": {},
        "color": {
          "r": 0.20000000298023224,
          "g": 0.20000000298023224,
          "b": 0.20000000298023224,
          "a": 0.03999999910593033
        },
        "offset": {
          "x": 0,
          "y": 1
        },
        "spread": 0.5,
        "blendMode": "NORMAL",
        "showShadowBehindNode": false,
        "colorToken": null
      },
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 0,
        "boundVariables": {},
        "color": {
          "r": 0.20000000298023224,
          "g": 0.20000000298023224,
          "b": 0.20000000298023224,
          "a": 0.03999999910593033
        },
        "offset": {
          "x": 0,
          "y": 0
        },
        "spread": 1,
        "blendMode": "NORMAL",
        "showShadowBehindNode": false,
        "colorToken": null
      },
      {
        "type": "INNER_SHADOW",
        "visible": true,
        "radius": 1,
        "boundVariables": {},
        "color": {
          "r": 0.20000000298023224,
          "g": 0.20000000298023224,
          "b": 0.20000000298023224,
          "a": 0.05999999865889549
        },
        "offset": {
          "x": 0,
          "y": -1
        },
        "spread": -0.5,
        "blendMode": "NORMAL",
        "colorToken": null
      }
    ],
    "css": "--ads-shadow-custom-shadows-medium",
    "node": "166516:14634",
    "surface": {
      "css": "--ads-color-bg-white-0",
      "name": "bg/white-0",
      "gradient": false
    },
    "role": null,
    "value": "inset 0px -1px 1px -0.5px color(srgb 0.20000000298023224 0.20000000298023224 0.20000000298023224 / 0.05999999865889549), 0px 0px 0px 1px color(srgb 0.20000000298023224 0.20000000298023224 0.20000000298023224 / 0.03999999910593033), 0px 1px 1px 0.5px color(srgb 0.20000000298023224 0.20000000298023224 0.20000000298023224 / 0.03999999910593033), 0px 3px 3px -1.5px color(srgb 0.20000000298023224 0.20000000298023224 0.20000000298023224 / 0.019999999552965164), 0px 6px 6px -3px color(srgb 0.20000000298023224 0.20000000298023224 0.20000000298023224 / 0.03999999910593033), 0px 12px 12px -6px color(srgb 0.20000000298023224 0.20000000298023224 0.20000000298023224 / 0.03999999910593033), 0px 24px 24px -12px color(srgb 0.20000000298023224 0.20000000298023224 0.20000000298023224 / 0.03999999910593033), 0px 48px 48px -24px color(srgb 0.20000000298023224 0.20000000298023224 0.20000000298023224 / 0.03999999910593033)"
  },
  {
    "id": "S:13bd4daba9093175ccf73a6297546e1774bdffb8,",
    "name": "custom-shadows/small",
    "description": "",
    "effects": [
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 3,
        "boundVariables": {},
        "color": {
          "r": 0.20000000298023224,
          "g": 0.20000000298023224,
          "b": 0.20000000298023224,
          "a": 0.1599999964237213
        },
        "offset": {
          "x": 0,
          "y": 1
        },
        "spread": -1.5,
        "blendMode": "NORMAL",
        "showShadowBehindNode": true,
        "colorToken": null
      },
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 5,
        "boundVariables": {},
        "color": {
          "r": 0.20000000298023224,
          "g": 0.20000000298023224,
          "b": 0.20000000298023224,
          "a": 0.07999999821186066
        },
        "offset": {
          "x": 0,
          "y": 5
        },
        "spread": -2.5,
        "blendMode": "NORMAL",
        "showShadowBehindNode": true,
        "colorToken": null
      },
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 6,
        "boundVariables": {},
        "color": {
          "r": 0.20000000298023224,
          "g": 0.20000000298023224,
          "b": 0.20000000298023224,
          "a": 0.019999999552965164
        },
        "offset": {
          "x": 0,
          "y": 12
        },
        "spread": -6,
        "blendMode": "NORMAL",
        "showShadowBehindNode": true,
        "colorToken": null
      },
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 8,
        "boundVariables": {},
        "color": {
          "r": 0.20000000298023224,
          "g": 0.20000000298023224,
          "b": 0.20000000298023224,
          "a": 0.009999999776482582
        },
        "offset": {
          "x": 0,
          "y": 16
        },
        "spread": -8,
        "blendMode": "NORMAL",
        "showShadowBehindNode": true,
        "colorToken": null
      },
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 0,
        "boundVariables": {},
        "color": {
          "r": 0.20000000298023224,
          "g": 0.20000000298023224,
          "b": 0.20000000298023224,
          "a": 0.03999999910593033
        },
        "offset": {
          "x": 0,
          "y": 0
        },
        "spread": 1,
        "blendMode": "NORMAL",
        "showShadowBehindNode": false,
        "colorToken": null
      },
      {
        "type": "INNER_SHADOW",
        "visible": true,
        "radius": 0.5,
        "boundVariables": {},
        "color": {
          "r": 0.20000000298023224,
          "g": 0.20000000298023224,
          "b": 0.20000000298023224,
          "a": 0.07999999821186066
        },
        "offset": {
          "x": 0,
          "y": -0.5
        },
        "spread": 0,
        "blendMode": "NORMAL",
        "colorToken": null
      }
    ],
    "css": "--ads-shadow-custom-shadows-small",
    "node": "166516:14636",
    "surface": {
      "css": "--ads-color-bg-white-0",
      "name": "bg/white-0",
      "gradient": false
    },
    "role": null,
    "value": "inset 0px -0.5px 0.5px 0px color(srgb 0.20000000298023224 0.20000000298023224 0.20000000298023224 / 0.07999999821186066), 0px 0px 0px 1px color(srgb 0.20000000298023224 0.20000000298023224 0.20000000298023224 / 0.03999999910593033), 0px 16px 8px -8px color(srgb 0.20000000298023224 0.20000000298023224 0.20000000298023224 / 0.009999999776482582), 0px 12px 6px -6px color(srgb 0.20000000298023224 0.20000000298023224 0.20000000298023224 / 0.019999999552965164), 0px 5px 5px -2.5px color(srgb 0.20000000298023224 0.20000000298023224 0.20000000298023224 / 0.07999999821186066), 0px 1px 3px -1.5px color(srgb 0.20000000298023224 0.20000000298023224 0.20000000298023224 / 0.1599999964237213)"
  },
  {
    "id": "S:09e3d2b8c86aead8d4d4e9ff6fc57bdcb73ec017,",
    "name": "custom-shadows/x-small",
    "description": "",
    "effects": [
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 2,
        "boundVariables": {},
        "color": {
          "r": 0.20000000298023224,
          "g": 0.20000000298023224,
          "b": 0.20000000298023224,
          "a": 0.03999999910593033
        },
        "offset": {
          "x": 0,
          "y": 1
        },
        "spread": 0,
        "blendMode": "NORMAL",
        "showShadowBehindNode": false,
        "colorToken": null
      },
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 4,
        "boundVariables": {},
        "color": {
          "r": 0.20000000298023224,
          "g": 0.20000000298023224,
          "b": 0.20000000298023224,
          "a": 0.03999999910593033
        },
        "offset": {
          "x": 0,
          "y": 2
        },
        "spread": 0,
        "blendMode": "NORMAL",
        "showShadowBehindNode": false,
        "colorToken": null
      },
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 8,
        "boundVariables": {},
        "color": {
          "r": 0.20000000298023224,
          "g": 0.20000000298023224,
          "b": 0.20000000298023224,
          "a": 0.05999999865889549
        },
        "offset": {
          "x": 0,
          "y": 4
        },
        "spread": -2,
        "blendMode": "NORMAL",
        "showShadowBehindNode": false,
        "colorToken": null
      },
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 0,
        "boundVariables": {},
        "color": {
          "r": 0.20000000298023224,
          "g": 0.20000000298023224,
          "b": 0.20000000298023224,
          "a": 0.03999999910593033
        },
        "offset": {
          "x": 0,
          "y": 0
        },
        "spread": 1,
        "blendMode": "NORMAL",
        "showShadowBehindNode": false,
        "colorToken": null
      },
      {
        "type": "INNER_SHADOW",
        "visible": true,
        "radius": 1,
        "boundVariables": {},
        "color": {
          "r": 0.20000000298023224,
          "g": 0.20000000298023224,
          "b": 0.20000000298023224,
          "a": 0.05999999865889549
        },
        "offset": {
          "x": 0,
          "y": -1
        },
        "spread": -0.5,
        "blendMode": "NORMAL",
        "colorToken": null
      }
    ],
    "css": "--ads-shadow-custom-shadows-x-small",
    "node": "166516:14635",
    "surface": {
      "css": "--ads-color-bg-white-0",
      "name": "bg/white-0",
      "gradient": false
    },
    "role": null,
    "value": "inset 0px -1px 1px -0.5px color(srgb 0.20000000298023224 0.20000000298023224 0.20000000298023224 / 0.05999999865889549), 0px 0px 0px 1px color(srgb 0.20000000298023224 0.20000000298023224 0.20000000298023224 / 0.03999999910593033), 0px 4px 8px -2px color(srgb 0.20000000298023224 0.20000000298023224 0.20000000298023224 / 0.05999999865889549), 0px 2px 4px 0px color(srgb 0.20000000298023224 0.20000000298023224 0.20000000298023224 / 0.03999999910593033), 0px 1px 2px 0px color(srgb 0.20000000298023224 0.20000000298023224 0.20000000298023224 / 0.03999999910593033)"
  },
  {
    "id": "S:fa5a2482ebdf1e85d6a0551118dcf78ddb513b2f,",
    "name": "components/buttons/primary-focus",
    "description": "",
    "effects": [
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 0,
        "boundVariables": {
          "color": {
            "type": "VARIABLE_ALIAS",
            "id": "VariableID:121:218"
          }
        },
        "color": {
          "r": 0.27843138575553894,
          "g": 0.42352941632270813,
          "b": 1,
          "a": 0.10000000149011612
        },
        "offset": {
          "x": 0,
          "y": 0
        },
        "spread": 4,
        "blendMode": "NORMAL",
        "showShadowBehindNode": true,
        "colorToken": "semantic.primary-alpha-10"
      },
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 0,
        "boundVariables": {
          "color": {
            "type": "VARIABLE_ALIAS",
            "id": "VariableID:109:3066"
          }
        },
        "color": {
          "r": 1,
          "g": 1,
          "b": 1,
          "a": 1
        },
        "offset": {
          "x": 0,
          "y": 0
        },
        "spread": 2,
        "blendMode": "NORMAL",
        "showShadowBehindNode": true,
        "colorToken": "semantic.bg.white-0"
      }
    ],
    "css": "--ads-shadow-components-buttons-primary-focus",
    "node": "130:556",
    "surface": {
      "name": "primary-base",
      "css": "--ads-color-primary-base",
      "gradient": false
    },
    "role": "buttons · primary-focus",
    "value": "0px 0px 0px 2px var(--ads-color-bg-white-0), 0px 0px 0px 4px var(--ads-color-primary-alpha-10)"
  },
  {
    "id": "S:dafc505964c12766f69dd2515f63e58a35a322df,",
    "name": "components/buttons/important-focus",
    "description": "",
    "effects": [
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 0,
        "boundVariables": {
          "color": {
            "type": "VARIABLE_ALIAS",
            "id": "VariableID:116:344"
          }
        },
        "color": {
          "r": 0.6000000238418579,
          "g": 0.6274510025978088,
          "b": 0.6823529601097107,
          "a": 0.1599999964237213
        },
        "offset": {
          "x": 0,
          "y": 0
        },
        "spread": 4,
        "blendMode": "NORMAL",
        "showShadowBehindNode": true,
        "colorToken": "primitive.alpha.slate.alpha-16"
      },
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 0,
        "boundVariables": {
          "color": {
            "type": "VARIABLE_ALIAS",
            "id": "VariableID:109:3066"
          }
        },
        "color": {
          "r": 1,
          "g": 1,
          "b": 1,
          "a": 1
        },
        "offset": {
          "x": 0,
          "y": 0
        },
        "spread": 2,
        "blendMode": "NORMAL",
        "showShadowBehindNode": true,
        "colorToken": "semantic.bg.white-0"
      }
    ],
    "css": "--ads-shadow-components-buttons-important-focus",
    "node": "130:931",
    "surface": {
      "name": "bg/surface-800",
      "css": "--ads-color-bg-surface-800",
      "gradient": false
    },
    "role": "buttons · important-focus",
    "value": "0px 0px 0px 2px var(--ads-color-bg-white-0), 0px 0px 0px 4px var(--ads-color-alpha-slate-alpha-16)"
  },
  {
    "id": "S:61bdb540dd31f4fc6d78bd7f692e89006791ab51,",
    "name": "components/buttons/error-focus",
    "description": "",
    "effects": [
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 0,
        "boundVariables": {
          "color": {
            "type": "VARIABLE_ALIAS",
            "id": "VariableID:109:3215"
          }
        },
        "color": {
          "r": 0.9843137264251709,
          "g": 0.21568627655506134,
          "b": 0.2823529541492462,
          "a": 0.10000000149011612
        },
        "offset": {
          "x": 0,
          "y": 0
        },
        "spread": 4,
        "blendMode": "NORMAL",
        "showShadowBehindNode": true,
        "colorToken": "primitive.alpha.red.alpha-10"
      },
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 0,
        "boundVariables": {
          "color": {
            "type": "VARIABLE_ALIAS",
            "id": "VariableID:109:3066"
          }
        },
        "color": {
          "r": 1,
          "g": 1,
          "b": 1,
          "a": 1
        },
        "offset": {
          "x": 0,
          "y": 0
        },
        "spread": 2,
        "blendMode": "NORMAL",
        "showShadowBehindNode": true,
        "colorToken": "semantic.bg.white-0"
      }
    ],
    "css": "--ads-shadow-components-buttons-error-focus",
    "node": "130:1893",
    "surface": {
      "name": "state/error/base",
      "css": "--ads-color-state-error-base",
      "gradient": false
    },
    "role": "buttons · error-focus",
    "value": "0px 0px 0px 2px var(--ads-color-bg-white-0), 0px 0px 0px 4px var(--ads-color-alpha-red-alpha-10)"
  },
  {
    "id": "S:e4808a9674a9fff6d5cc0b162b8d382587b97d28,",
    "name": "components/fancy-buttons/neutral",
    "description": "",
    "effects": [
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 0,
        "boundVariables": {},
        "color": {
          "r": 0.1411764770746231,
          "g": 0.14901961386203766,
          "b": 0.1568627506494522,
          "a": 1
        },
        "offset": {
          "x": 0,
          "y": 0
        },
        "spread": 1,
        "blendMode": "NORMAL",
        "showShadowBehindNode": false,
        "colorToken": null
      },
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 2,
        "boundVariables": {},
        "color": {
          "r": 0.10588235408067703,
          "g": 0.10980392247438431,
          "b": 0.11372549086809158,
          "a": 0.47999998927116394
        },
        "offset": {
          "x": 0,
          "y": 1
        },
        "spread": 0,
        "blendMode": "NORMAL",
        "showShadowBehindNode": false,
        "colorToken": null
      }
    ],
    "css": "--ads-shadow-components-fancy-buttons-neutral",
    "node": "181:5322",
    "surface": {
      "name": "bg/strong-950",
      "css": "--ads-color-bg-strong-950",
      "gradient": true
    },
    "role": "fancy-buttons · neutral",
    "value": "0px 1px 2px 0px color(srgb 0.10588235408067703 0.10980392247438431 0.11372549086809158 / 0.47999998927116394), 0px 0px 0px 1px color(srgb 0.1411764770746231 0.14901961386203766 0.1568627506494522 / 1)"
  },
  {
    "id": "S:97cad8c70b74888b7cc2ba0a41e6baada7530edb,",
    "name": "components/fancy-buttons/primary",
    "description": "",
    "effects": [
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 0,
        "boundVariables": {
          "color": {
            "type": "VARIABLE_ALIAS",
            "id": "VariableID:120:674"
          }
        },
        "color": {
          "r": 0.20000000298023224,
          "g": 0.3608695864677429,
          "b": 1,
          "a": 1
        },
        "offset": {
          "x": 0,
          "y": 0
        },
        "spread": 1,
        "blendMode": "NORMAL",
        "showShadowBehindNode": false,
        "colorToken": "semantic.primary-base"
      },
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 2,
        "boundVariables": {},
        "color": {
          "r": 0.0533333346247673,
          "g": 0.06933332979679108,
          "b": 0.1066666692495346,
          "a": 0.23999999463558197
        },
        "offset": {
          "x": 0,
          "y": 1
        },
        "spread": 0,
        "blendMode": "NORMAL",
        "showShadowBehindNode": false,
        "colorToken": null
      }
    ],
    "css": "--ads-shadow-components-fancy-buttons-primary",
    "node": "181:6788",
    "surface": {
      "name": "primary-base",
      "css": "--ads-color-primary-base",
      "gradient": true
    },
    "role": "fancy-buttons · primary",
    "value": "0px 1px 2px 0px color(srgb 0.0533333346247673 0.06933332979679108 0.1066666692495346 / 0.23999999463558197), 0px 0px 0px 1px var(--ads-color-primary-base)"
  },
  {
    "id": "S:710eca191bbdca444fe65daa6c23ddd153246d51,",
    "name": "components/fancy-buttons/error",
    "description": "",
    "effects": [
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 0,
        "boundVariables": {
          "color": {
            "type": "VARIABLE_ALIAS",
            "id": "VariableID:113:62"
          }
        },
        "color": {
          "r": 0.9826086759567261,
          "g": 0.21739129722118378,
          "b": 0.28260868787765503,
          "a": 1
        },
        "offset": {
          "x": 0,
          "y": 0
        },
        "spread": 1,
        "blendMode": "NORMAL",
        "showShadowBehindNode": false,
        "colorToken": "semantic.state.error.base"
      },
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 2,
        "boundVariables": {},
        "color": {
          "r": 0.0533333346247673,
          "g": 0.06933332979679108,
          "b": 0.1066666692495346,
          "a": 0.23999999463558197
        },
        "offset": {
          "x": 0,
          "y": 1
        },
        "spread": 0,
        "blendMode": "NORMAL",
        "showShadowBehindNode": false,
        "colorToken": null
      }
    ],
    "css": "--ads-shadow-components-fancy-buttons-error",
    "node": "181:6855",
    "surface": {
      "name": "state/error/base",
      "css": "--ads-color-state-error-base",
      "gradient": true
    },
    "role": "fancy-buttons · error",
    "value": "0px 1px 2px 0px color(srgb 0.0533333346247673 0.06933332979679108 0.1066666692495346 / 0.23999999463558197), 0px 0px 0px 1px var(--ads-color-state-error-base)"
  },
  {
    "id": "S:1611163b0bde45eb66fbc5bc410337783fe58b1c,",
    "name": "components/fancy-buttons/stroke",
    "description": "",
    "effects": [
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 0,
        "boundVariables": {
          "color": {
            "type": "VARIABLE_ALIAS",
            "id": "VariableID:113:104"
          }
        },
        "color": {
          "r": 0.9200000166893005,
          "g": 0.9200000166893005,
          "b": 0.9200000166893005,
          "a": 1
        },
        "offset": {
          "x": 0,
          "y": 0
        },
        "spread": 1,
        "blendMode": "NORMAL",
        "showShadowBehindNode": false,
        "colorToken": "semantic.stroke.soft-200"
      },
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 3,
        "boundVariables": {},
        "color": {
          "r": 0.0533333346247673,
          "g": 0.06933332979679108,
          "b": 0.1066666692495346,
          "a": 0.11999999731779099
        },
        "offset": {
          "x": 0,
          "y": 1
        },
        "spread": 0,
        "blendMode": "NORMAL",
        "showShadowBehindNode": false,
        "colorToken": null
      }
    ],
    "css": "--ads-shadow-components-fancy-buttons-stroke",
    "node": "182:1884",
    "surface": {
      "name": "bg/white-0",
      "css": "--ads-color-bg-white-0",
      "gradient": false
    },
    "role": "fancy-buttons · stroke",
    "value": "0px 1px 3px 0px color(srgb 0.0533333346247673 0.06933332979679108 0.1066666692495346 / 0.11999999731779099), 0px 0px 0px 1px var(--ads-color-stroke-soft-200)"
  },
  {
    "id": "S:a6a727a3b155486d944d769ead16b9bf95d74e05,",
    "name": "components/toggle/switch",
    "description": "",
    "effects": [
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 4,
        "boundVariables": {},
        "color": {
          "r": 0.054901961237192154,
          "g": 0.07058823853731155,
          "b": 0.10588235408067703,
          "a": 0.029999999329447746
        },
        "offset": {
          "x": 0,
          "y": 2
        },
        "spread": 0,
        "blendMode": "NORMAL",
        "showShadowBehindNode": true,
        "colorToken": null
      },
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 10,
        "boundVariables": {},
        "color": {
          "r": 0.054901961237192154,
          "g": 0.07058823853731155,
          "b": 0.10588235408067703,
          "a": 0.05999999865889549
        },
        "offset": {
          "x": 0,
          "y": 6
        },
        "spread": 0,
        "blendMode": "NORMAL",
        "showShadowBehindNode": true,
        "colorToken": null
      }
    ],
    "css": "--ads-shadow-components-toggle-switch",
    "node": null,
    "surface": {
      "css": "--ads-color-bg-white-0",
      "name": "bg/white-0",
      "gradient": false
    },
    "role": "toggle · switch",
    "value": "0px 6px 10px 0px color(srgb 0.054901961237192154 0.07058823853731155 0.10588235408067703 / 0.05999999865889549), 0px 2px 4px 0px color(srgb 0.054901961237192154 0.07058823853731155 0.10588235408067703 / 0.029999999329447746)"
  },
  {
    "id": "S:c3b09ff81fbbcfd7a776162c52cf1af25e809acd,",
    "name": "Tooltip",
    "description": "",
    "effects": [
      {
        "type": "INNER_SHADOW",
        "visible": true,
        "radius": 1,
        "boundVariables": {},
        "color": {
          "r": 0.09019608050584793,
          "g": 0.09019608050584793,
          "b": 0.09019608050584793,
          "a": 0.05999999865889549
        },
        "offset": {
          "x": 0,
          "y": -1
        },
        "spread": -0.5,
        "blendMode": "NORMAL",
        "colorToken": null
      },
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 0,
        "boundVariables": {
          "color": {
            "type": "VARIABLE_ALIAS",
            "id": "VariableID:113:104"
          }
        },
        "color": {
          "r": 0.9200000166893005,
          "g": 0.9200000166893005,
          "b": 0.9200000166893005,
          "a": 1
        },
        "offset": {
          "x": 0,
          "y": 0
        },
        "spread": 1,
        "blendMode": "NORMAL",
        "showShadowBehindNode": false,
        "colorToken": "semantic.stroke.soft-200"
      },
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 48,
        "boundVariables": {},
        "color": {
          "r": 0.09019608050584793,
          "g": 0.09019608050584793,
          "b": 0.09019608050584793,
          "a": 0.03999999910593033
        },
        "offset": {
          "x": 0,
          "y": 48
        },
        "spread": -24,
        "blendMode": "NORMAL",
        "showShadowBehindNode": false,
        "colorToken": null
      },
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 24,
        "boundVariables": {},
        "color": {
          "r": 0.09019608050584793,
          "g": 0.09019608050584793,
          "b": 0.09019608050584793,
          "a": 0.03999999910593033
        },
        "offset": {
          "x": 0,
          "y": 24
        },
        "spread": -12,
        "blendMode": "NORMAL",
        "showShadowBehindNode": false,
        "colorToken": null
      },
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 12,
        "boundVariables": {},
        "color": {
          "r": 0.09019608050584793,
          "g": 0.09019608050584793,
          "b": 0.09019608050584793,
          "a": 0.03999999910593033
        },
        "offset": {
          "x": 0,
          "y": 12
        },
        "spread": -6,
        "blendMode": "NORMAL",
        "showShadowBehindNode": false,
        "colorToken": null
      },
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 6,
        "boundVariables": {},
        "color": {
          "r": 0.09019608050584793,
          "g": 0.09019608050584793,
          "b": 0.09019608050584793,
          "a": 0.03999999910593033
        },
        "offset": {
          "x": 0,
          "y": 6
        },
        "spread": -3,
        "blendMode": "NORMAL",
        "showShadowBehindNode": false,
        "colorToken": null
      },
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 3,
        "boundVariables": {},
        "color": {
          "r": 0.09019608050584793,
          "g": 0.09019608050584793,
          "b": 0.09019608050584793,
          "a": 0.019999999552965164
        },
        "offset": {
          "x": 0,
          "y": 3
        },
        "spread": -1.5,
        "blendMode": "NORMAL",
        "showShadowBehindNode": false,
        "colorToken": null
      },
      {
        "type": "DROP_SHADOW",
        "visible": true,
        "radius": 1,
        "boundVariables": {},
        "color": {
          "r": 0.09019608050584793,
          "g": 0.09019608050584793,
          "b": 0.09019608050584793,
          "a": 0.03999999910593033
        },
        "offset": {
          "x": 0,
          "y": 1
        },
        "spread": 0.5,
        "blendMode": "NORMAL",
        "showShadowBehindNode": false,
        "colorToken": null
      }
    ],
    "css": "--ads-shadow-tooltip",
    "node": null,
    "surface": {
      "css": "--ads-color-bg-white-0",
      "name": "bg/white-0",
      "gradient": false
    },
    "role": "Tooltip",
    "value": "0px 1px 1px 0.5px color(srgb 0.09019608050584793 0.09019608050584793 0.09019608050584793 / 0.03999999910593033), 0px 3px 3px -1.5px color(srgb 0.09019608050584793 0.09019608050584793 0.09019608050584793 / 0.019999999552965164), 0px 6px 6px -3px color(srgb 0.09019608050584793 0.09019608050584793 0.09019608050584793 / 0.03999999910593033), 0px 12px 12px -6px color(srgb 0.09019608050584793 0.09019608050584793 0.09019608050584793 / 0.03999999910593033), 0px 24px 24px -12px color(srgb 0.09019608050584793 0.09019608050584793 0.09019608050584793 / 0.03999999910593033), 0px 48px 48px -24px color(srgb 0.09019608050584793 0.09019608050584793 0.09019608050584793 / 0.03999999910593033), 0px 0px 0px 1px var(--ads-color-stroke-soft-200), inset 0px -1px 1px -0.5px color(srgb 0.09019608050584793 0.09019608050584793 0.09019608050584793 / 0.05999999865889549)"
  }
] as const
