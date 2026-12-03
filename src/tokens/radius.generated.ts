// Generated from tokens/radius.tokens.json. Run npm run tokens:build.
export const radiusProvenance = {
  "fileKey": "jc3iyvFl45ESgrCMzprckl",
  "node": "2839:908",
  "guidelines": "2839:910",
  "features": "2839:914",
  "collection": {
    "id": "VariableCollectionId:118:2724",
    "name": "04-Radius",
    "modes": [
      {
        "name": "Mode 1",
        "modeId": "118:0"
      }
    ],
    "defaultModeId": "118:0"
  },
  "notes": [
    "The radius scale is one flat collection, with one mode and no variable aliases in the inspected source.",
    "Corner-table rectangles use detached literal radii. Their numeric matches to foundation tokens are implementation references, not original Figma variable bindings.",
    "All inspected corners have zero smoothing. The guide names buttons, cards, and containers without assigning every radius to a component.",
    "The named scale has no responsive variants or theme-specific values. Component assignments below are observations of selected variants."
  ]
} as const
export const radiusTokens = [
  {
    "id": "VariableID:164611:26797",
    "name": "radius-0",
    "type": "FLOAT",
    "values": {
      "118:0": 0
    },
    "description": "",
    "scopes": [
      "CORNER_RADIUS"
    ],
    "codeSyntax": {},
    "css": "--ads-radius-0",
    "resolved": {
      "118:0": 0
    },
    "value": "0px"
  },
  {
    "id": "VariableID:164611:26796",
    "name": "radius-2",
    "type": "FLOAT",
    "values": {
      "118:0": 2
    },
    "description": "",
    "scopes": [
      "CORNER_RADIUS"
    ],
    "codeSyntax": {},
    "css": "--ads-radius-2",
    "resolved": {
      "118:0": 2
    },
    "value": "2px"
  },
  {
    "id": "VariableID:214:1605",
    "name": "radius-4",
    "type": "FLOAT",
    "values": {
      "118:0": 4
    },
    "description": "",
    "scopes": [
      "CORNER_RADIUS"
    ],
    "codeSyntax": {},
    "css": "--ads-radius-4",
    "resolved": {
      "118:0": 4
    },
    "value": "4px"
  },
  {
    "id": "VariableID:130:3688",
    "name": "radius-6",
    "type": "FLOAT",
    "values": {
      "118:0": 6
    },
    "description": "",
    "scopes": [
      "CORNER_RADIUS"
    ],
    "codeSyntax": {},
    "css": "--ads-radius-6",
    "resolved": {
      "118:0": 6
    },
    "value": "6px"
  },
  {
    "id": "VariableID:130:3687",
    "name": "radius-8",
    "type": "FLOAT",
    "values": {
      "118:0": 8
    },
    "description": "",
    "scopes": [
      "CORNER_RADIUS"
    ],
    "codeSyntax": {},
    "css": "--ads-radius-8",
    "resolved": {
      "118:0": 8
    },
    "value": "8px"
  },
  {
    "id": "VariableID:118:3647",
    "name": "radius-10",
    "type": "FLOAT",
    "values": {
      "118:0": 10
    },
    "description": "",
    "scopes": [
      "CORNER_RADIUS"
    ],
    "codeSyntax": {},
    "css": "--ads-radius-10",
    "resolved": {
      "118:0": 10
    },
    "value": "10px"
  },
  {
    "id": "VariableID:169:2465",
    "name": "radius-12",
    "type": "FLOAT",
    "values": {
      "118:0": 12
    },
    "description": "",
    "scopes": [
      "CORNER_RADIUS"
    ],
    "codeSyntax": {},
    "css": "--ads-radius-12",
    "resolved": {
      "118:0": 12
    },
    "value": "12px"
  },
  {
    "id": "VariableID:352:1094",
    "name": "radius-16",
    "type": "FLOAT",
    "values": {
      "118:0": 16
    },
    "description": "",
    "scopes": [
      "CORNER_RADIUS"
    ],
    "codeSyntax": {},
    "css": "--ads-radius-16",
    "resolved": {
      "118:0": 16
    },
    "value": "16px"
  },
  {
    "id": "VariableID:478:2338",
    "name": "radius-20",
    "type": "FLOAT",
    "values": {
      "118:0": 20
    },
    "description": "",
    "scopes": [
      "CORNER_RADIUS"
    ],
    "codeSyntax": {},
    "css": "--ads-radius-20",
    "resolved": {
      "118:0": 20
    },
    "value": "20px"
  },
  {
    "id": "VariableID:480:2475",
    "name": "radius-24",
    "type": "FLOAT",
    "values": {
      "118:0": 24
    },
    "description": "",
    "scopes": [
      "CORNER_RADIUS"
    ],
    "codeSyntax": {},
    "css": "--ads-radius-24",
    "resolved": {
      "118:0": 24
    },
    "value": "24px"
  },
  {
    "id": "VariableID:164611:26798",
    "name": "radius-28",
    "type": "FLOAT",
    "values": {
      "118:0": 28
    },
    "description": "",
    "scopes": [
      "CORNER_RADIUS"
    ],
    "codeSyntax": {},
    "css": "--ads-radius-28",
    "resolved": {
      "118:0": 28
    },
    "value": "28px"
  },
  {
    "id": "VariableID:118:2725",
    "name": "radius-full",
    "type": "FLOAT",
    "values": {
      "118:0": 999
    },
    "description": "",
    "scopes": [
      "CORNER_RADIUS"
    ],
    "codeSyntax": {},
    "css": "--ads-radius-full",
    "resolved": {
      "118:0": 999
    },
    "value": "999px"
  }
] as const
export const radiusOverview = [
  {
    "id": "2839:15924",
    "label": "radius-4",
    "kind": "overview",
    "width": 205,
    "height": 200,
    "smoothing": 0,
    "corners": {
      "topLeft": {
        "value": 4,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:214:1605"
        },
        "token": "radius-4",
        "css": "--ads-radius-4",
        "binding": "figma-variable"
      },
      "topRight": {
        "value": 4,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:214:1605"
        },
        "token": "radius-4",
        "css": "--ads-radius-4",
        "binding": "figma-variable"
      },
      "bottomRight": {
        "value": 4,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:214:1605"
        },
        "token": "radius-4",
        "css": "--ads-radius-4",
        "binding": "figma-variable"
      },
      "bottomLeft": {
        "value": 4,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:214:1605"
        },
        "token": "radius-4",
        "css": "--ads-radius-4",
        "binding": "figma-variable"
      }
    }
  },
  {
    "id": "2839:15927",
    "label": "radius-6",
    "kind": "overview",
    "width": 205,
    "height": 200,
    "smoothing": 0,
    "corners": {
      "topLeft": {
        "value": 6,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:130:3688"
        },
        "token": "radius-6",
        "css": "--ads-radius-6",
        "binding": "figma-variable"
      },
      "topRight": {
        "value": 6,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:130:3688"
        },
        "token": "radius-6",
        "css": "--ads-radius-6",
        "binding": "figma-variable"
      },
      "bottomRight": {
        "value": 6,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:130:3688"
        },
        "token": "radius-6",
        "css": "--ads-radius-6",
        "binding": "figma-variable"
      },
      "bottomLeft": {
        "value": 6,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:130:3688"
        },
        "token": "radius-6",
        "css": "--ads-radius-6",
        "binding": "figma-variable"
      }
    }
  },
  {
    "id": "2839:15930",
    "label": "radius-8",
    "kind": "overview",
    "width": 205,
    "height": 200,
    "smoothing": 0,
    "corners": {
      "topLeft": {
        "value": 8,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:130:3687"
        },
        "token": "radius-8",
        "css": "--ads-radius-8",
        "binding": "figma-variable"
      },
      "topRight": {
        "value": 8,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:130:3687"
        },
        "token": "radius-8",
        "css": "--ads-radius-8",
        "binding": "figma-variable"
      },
      "bottomRight": {
        "value": 8,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:130:3687"
        },
        "token": "radius-8",
        "css": "--ads-radius-8",
        "binding": "figma-variable"
      },
      "bottomLeft": {
        "value": 8,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:130:3687"
        },
        "token": "radius-8",
        "css": "--ads-radius-8",
        "binding": "figma-variable"
      }
    }
  },
  {
    "id": "2839:15933",
    "label": "radius-10",
    "kind": "overview",
    "width": 205,
    "height": 200,
    "smoothing": 0,
    "corners": {
      "topLeft": {
        "value": 10,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:118:3647"
        },
        "token": "radius-10",
        "css": "--ads-radius-10",
        "binding": "figma-variable"
      },
      "topRight": {
        "value": 10,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:118:3647"
        },
        "token": "radius-10",
        "css": "--ads-radius-10",
        "binding": "figma-variable"
      },
      "bottomRight": {
        "value": 10,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:118:3647"
        },
        "token": "radius-10",
        "css": "--ads-radius-10",
        "binding": "figma-variable"
      },
      "bottomLeft": {
        "value": 10,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:118:3647"
        },
        "token": "radius-10",
        "css": "--ads-radius-10",
        "binding": "figma-variable"
      }
    }
  },
  {
    "id": "2839:15936",
    "label": "radius-12",
    "kind": "overview",
    "width": 205,
    "height": 200,
    "smoothing": 0,
    "corners": {
      "topLeft": {
        "value": 12,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:169:2465"
        },
        "token": "radius-12",
        "css": "--ads-radius-12",
        "binding": "figma-variable"
      },
      "topRight": {
        "value": 12,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:169:2465"
        },
        "token": "radius-12",
        "css": "--ads-radius-12",
        "binding": "figma-variable"
      },
      "bottomRight": {
        "value": 12,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:169:2465"
        },
        "token": "radius-12",
        "css": "--ads-radius-12",
        "binding": "figma-variable"
      },
      "bottomLeft": {
        "value": 12,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:169:2465"
        },
        "token": "radius-12",
        "css": "--ads-radius-12",
        "binding": "figma-variable"
      }
    }
  },
  {
    "id": "2839:15939",
    "label": "radius-16",
    "kind": "overview",
    "width": 205,
    "height": 200,
    "smoothing": 0,
    "corners": {
      "topLeft": {
        "value": 16,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:352:1094"
        },
        "token": "radius-16",
        "css": "--ads-radius-16",
        "binding": "figma-variable"
      },
      "topRight": {
        "value": 16,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:352:1094"
        },
        "token": "radius-16",
        "css": "--ads-radius-16",
        "binding": "figma-variable"
      },
      "bottomRight": {
        "value": 16,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:352:1094"
        },
        "token": "radius-16",
        "css": "--ads-radius-16",
        "binding": "figma-variable"
      },
      "bottomLeft": {
        "value": 16,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:352:1094"
        },
        "token": "radius-16",
        "css": "--ads-radius-16",
        "binding": "figma-variable"
      }
    }
  },
  {
    "id": "2839:15942",
    "label": "radius-20",
    "kind": "overview",
    "width": 205,
    "height": 200,
    "smoothing": 0,
    "corners": {
      "topLeft": {
        "value": 20,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:478:2338"
        },
        "token": "radius-20",
        "css": "--ads-radius-20",
        "binding": "figma-variable"
      },
      "topRight": {
        "value": 20,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:478:2338"
        },
        "token": "radius-20",
        "css": "--ads-radius-20",
        "binding": "figma-variable"
      },
      "bottomRight": {
        "value": 20,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:478:2338"
        },
        "token": "radius-20",
        "css": "--ads-radius-20",
        "binding": "figma-variable"
      },
      "bottomLeft": {
        "value": 20,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:478:2338"
        },
        "token": "radius-20",
        "css": "--ads-radius-20",
        "binding": "figma-variable"
      }
    }
  },
  {
    "id": "2839:15945",
    "label": "radius-24",
    "kind": "overview",
    "width": 205,
    "height": 200,
    "smoothing": 0,
    "corners": {
      "topLeft": {
        "value": 24,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:480:2475"
        },
        "token": "radius-24",
        "css": "--ads-radius-24",
        "binding": "figma-variable"
      },
      "topRight": {
        "value": 24,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:480:2475"
        },
        "token": "radius-24",
        "css": "--ads-radius-24",
        "binding": "figma-variable"
      },
      "bottomRight": {
        "value": 24,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:480:2475"
        },
        "token": "radius-24",
        "css": "--ads-radius-24",
        "binding": "figma-variable"
      },
      "bottomLeft": {
        "value": 24,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:480:2475"
        },
        "token": "radius-24",
        "css": "--ads-radius-24",
        "binding": "figma-variable"
      }
    }
  }
] as const
export const radiusCornerExamples = [
  {
    "id": "2842:16052",
    "label": "radius-0",
    "kind": "corner",
    "width": 148,
    "height": 40,
    "smoothing": 0,
    "corners": {
      "topLeft": {
        "value": 0,
        "variable": null,
        "token": "radius-0",
        "css": "--ads-radius-0",
        "binding": "matched-literal"
      },
      "topRight": {
        "value": 0,
        "variable": null,
        "token": "radius-0",
        "css": "--ads-radius-0",
        "binding": "matched-literal"
      },
      "bottomRight": {
        "value": 0,
        "variable": null,
        "token": "radius-0",
        "css": "--ads-radius-0",
        "binding": "matched-literal"
      },
      "bottomLeft": {
        "value": 0,
        "variable": null,
        "token": "radius-0",
        "css": "--ads-radius-0",
        "binding": "matched-literal"
      }
    }
  },
  {
    "id": "166513:14025",
    "label": "radius-2",
    "kind": "corner",
    "width": 148,
    "height": 40,
    "smoothing": 0,
    "corners": {
      "topLeft": {
        "value": 2,
        "variable": null,
        "token": "radius-2",
        "css": "--ads-radius-2",
        "binding": "matched-literal"
      },
      "topRight": {
        "value": 0,
        "variable": null,
        "token": "radius-0",
        "css": "--ads-radius-0",
        "binding": "matched-literal"
      },
      "bottomRight": {
        "value": 0,
        "variable": null,
        "token": "radius-0",
        "css": "--ads-radius-0",
        "binding": "matched-literal"
      },
      "bottomLeft": {
        "value": 0,
        "variable": null,
        "token": "radius-0",
        "css": "--ads-radius-0",
        "binding": "matched-literal"
      }
    }
  },
  {
    "id": "166513:14016",
    "label": "radius-4",
    "kind": "corner",
    "width": 148,
    "height": 40,
    "smoothing": 0,
    "corners": {
      "topLeft": {
        "value": 4,
        "variable": null,
        "token": "radius-4",
        "css": "--ads-radius-4",
        "binding": "matched-literal"
      },
      "topRight": {
        "value": 0,
        "variable": null,
        "token": "radius-0",
        "css": "--ads-radius-0",
        "binding": "matched-literal"
      },
      "bottomRight": {
        "value": 0,
        "variable": null,
        "token": "radius-0",
        "css": "--ads-radius-0",
        "binding": "matched-literal"
      },
      "bottomLeft": {
        "value": 0,
        "variable": null,
        "token": "radius-0",
        "css": "--ads-radius-0",
        "binding": "matched-literal"
      }
    }
  },
  {
    "id": "2842:16054",
    "label": "radius-6",
    "kind": "corner",
    "width": 148,
    "height": 40,
    "smoothing": 0,
    "corners": {
      "topLeft": {
        "value": 6,
        "variable": null,
        "token": "radius-6",
        "css": "--ads-radius-6",
        "binding": "matched-literal"
      },
      "topRight": {
        "value": 0,
        "variable": null,
        "token": "radius-0",
        "css": "--ads-radius-0",
        "binding": "matched-literal"
      },
      "bottomRight": {
        "value": 0,
        "variable": null,
        "token": "radius-0",
        "css": "--ads-radius-0",
        "binding": "matched-literal"
      },
      "bottomLeft": {
        "value": 0,
        "variable": null,
        "token": "radius-0",
        "css": "--ads-radius-0",
        "binding": "matched-literal"
      }
    }
  },
  {
    "id": "2842:16056",
    "label": "radius-8",
    "kind": "corner",
    "width": 148,
    "height": 40,
    "smoothing": 0,
    "corners": {
      "topLeft": {
        "value": 8,
        "variable": null,
        "token": "radius-8",
        "css": "--ads-radius-8",
        "binding": "matched-literal"
      },
      "topRight": {
        "value": 0,
        "variable": null,
        "token": "radius-0",
        "css": "--ads-radius-0",
        "binding": "matched-literal"
      },
      "bottomRight": {
        "value": 0,
        "variable": null,
        "token": "radius-0",
        "css": "--ads-radius-0",
        "binding": "matched-literal"
      },
      "bottomLeft": {
        "value": 0,
        "variable": null,
        "token": "radius-0",
        "css": "--ads-radius-0",
        "binding": "matched-literal"
      }
    }
  },
  {
    "id": "2842:16058",
    "label": "radius-10",
    "kind": "corner",
    "width": 148,
    "height": 40,
    "smoothing": 0,
    "corners": {
      "topLeft": {
        "value": 10,
        "variable": null,
        "token": "radius-10",
        "css": "--ads-radius-10",
        "binding": "matched-literal"
      },
      "topRight": {
        "value": 0,
        "variable": null,
        "token": "radius-0",
        "css": "--ads-radius-0",
        "binding": "matched-literal"
      },
      "bottomRight": {
        "value": 0,
        "variable": null,
        "token": "radius-0",
        "css": "--ads-radius-0",
        "binding": "matched-literal"
      },
      "bottomLeft": {
        "value": 0,
        "variable": null,
        "token": "radius-0",
        "css": "--ads-radius-0",
        "binding": "matched-literal"
      }
    }
  },
  {
    "id": "2842:16060",
    "label": "radius-12",
    "kind": "corner",
    "width": 148,
    "height": 40,
    "smoothing": 0,
    "corners": {
      "topLeft": {
        "value": 12,
        "variable": null,
        "token": "radius-12",
        "css": "--ads-radius-12",
        "binding": "matched-literal"
      },
      "topRight": {
        "value": 0,
        "variable": null,
        "token": "radius-0",
        "css": "--ads-radius-0",
        "binding": "matched-literal"
      },
      "bottomRight": {
        "value": 0,
        "variable": null,
        "token": "radius-0",
        "css": "--ads-radius-0",
        "binding": "matched-literal"
      },
      "bottomLeft": {
        "value": 0,
        "variable": null,
        "token": "radius-0",
        "css": "--ads-radius-0",
        "binding": "matched-literal"
      }
    }
  },
  {
    "id": "2842:16062",
    "label": "radius-16",
    "kind": "corner",
    "width": 148,
    "height": 40,
    "smoothing": 0,
    "corners": {
      "topLeft": {
        "value": 16,
        "variable": null,
        "token": "radius-16",
        "css": "--ads-radius-16",
        "binding": "matched-literal"
      },
      "topRight": {
        "value": 0,
        "variable": null,
        "token": "radius-0",
        "css": "--ads-radius-0",
        "binding": "matched-literal"
      },
      "bottomRight": {
        "value": 0,
        "variable": null,
        "token": "radius-0",
        "css": "--ads-radius-0",
        "binding": "matched-literal"
      },
      "bottomLeft": {
        "value": 0,
        "variable": null,
        "token": "radius-0",
        "css": "--ads-radius-0",
        "binding": "matched-literal"
      }
    }
  },
  {
    "id": "2842:16064",
    "label": "radius-20",
    "kind": "corner",
    "width": 148,
    "height": 40,
    "smoothing": 0,
    "corners": {
      "topLeft": {
        "value": 20,
        "variable": null,
        "token": "radius-20",
        "css": "--ads-radius-20",
        "binding": "matched-literal"
      },
      "topRight": {
        "value": 0,
        "variable": null,
        "token": "radius-0",
        "css": "--ads-radius-0",
        "binding": "matched-literal"
      },
      "bottomRight": {
        "value": 0,
        "variable": null,
        "token": "radius-0",
        "css": "--ads-radius-0",
        "binding": "matched-literal"
      },
      "bottomLeft": {
        "value": 0,
        "variable": null,
        "token": "radius-0",
        "css": "--ads-radius-0",
        "binding": "matched-literal"
      }
    }
  },
  {
    "id": "2842:16066",
    "label": "radius-24",
    "kind": "corner",
    "width": 148,
    "height": 40,
    "smoothing": 0,
    "corners": {
      "topLeft": {
        "value": 24,
        "variable": null,
        "token": "radius-24",
        "css": "--ads-radius-24",
        "binding": "matched-literal"
      },
      "topRight": {
        "value": 0,
        "variable": null,
        "token": "radius-0",
        "css": "--ads-radius-0",
        "binding": "matched-literal"
      },
      "bottomRight": {
        "value": 0,
        "variable": null,
        "token": "radius-0",
        "css": "--ads-radius-0",
        "binding": "matched-literal"
      },
      "bottomLeft": {
        "value": 0,
        "variable": null,
        "token": "radius-0",
        "css": "--ads-radius-0",
        "binding": "matched-literal"
      }
    }
  },
  {
    "id": "166513:14036",
    "label": "radius-28",
    "kind": "corner",
    "width": 148,
    "height": 40,
    "smoothing": 0,
    "corners": {
      "topLeft": {
        "value": 28,
        "variable": null,
        "token": "radius-28",
        "css": "--ads-radius-28",
        "binding": "matched-literal"
      },
      "topRight": {
        "value": 0,
        "variable": null,
        "token": "radius-0",
        "css": "--ads-radius-0",
        "binding": "matched-literal"
      },
      "bottomRight": {
        "value": 0,
        "variable": null,
        "token": "radius-0",
        "css": "--ads-radius-0",
        "binding": "matched-literal"
      },
      "bottomLeft": {
        "value": 0,
        "variable": null,
        "token": "radius-0",
        "css": "--ads-radius-0",
        "binding": "matched-literal"
      }
    }
  },
  {
    "id": "2842:16074",
    "label": "radius-full",
    "kind": "corner",
    "width": 148,
    "height": 40,
    "smoothing": 0,
    "corners": {
      "topLeft": {
        "value": 999,
        "variable": null,
        "token": "radius-full",
        "css": "--ads-radius-full",
        "binding": "matched-literal"
      },
      "topRight": {
        "value": 0,
        "variable": null,
        "token": "radius-0",
        "css": "--ads-radius-0",
        "binding": "matched-literal"
      },
      "bottomRight": {
        "value": 0,
        "variable": null,
        "token": "radius-0",
        "css": "--ads-radius-0",
        "binding": "matched-literal"
      },
      "bottomLeft": {
        "value": 999,
        "variable": null,
        "token": "radius-full",
        "css": "--ads-radius-full",
        "binding": "matched-literal"
      }
    }
  }
] as const
export const radiusAssignments = [
  {
    "id": "245:18785",
    "label": "Avatar · 80",
    "kind": "circle",
    "width": 80,
    "height": 80,
    "smoothing": 0,
    "corners": {
      "topLeft": {
        "value": 999,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:118:2725"
        },
        "token": "radius-full",
        "css": "--ads-radius-full",
        "binding": "figma-variable"
      },
      "topRight": {
        "value": 999,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:118:2725"
        },
        "token": "radius-full",
        "css": "--ads-radius-full",
        "binding": "figma-variable"
      },
      "bottomRight": {
        "value": 999,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:118:2725"
        },
        "token": "radius-full",
        "css": "--ads-radius-full",
        "binding": "figma-variable"
      },
      "bottomLeft": {
        "value": 999,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:118:2725"
        },
        "token": "radius-full",
        "css": "--ads-radius-full",
        "binding": "figma-variable"
      }
    }
  },
  {
    "id": "246:12371",
    "label": "Avatar · 40",
    "kind": "circle",
    "width": 40,
    "height": 40,
    "smoothing": 0,
    "corners": {
      "topLeft": {
        "value": 999,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:118:2725"
        },
        "token": "radius-full",
        "css": "--ads-radius-full",
        "binding": "figma-variable"
      },
      "topRight": {
        "value": 999,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:118:2725"
        },
        "token": "radius-full",
        "css": "--ads-radius-full",
        "binding": "figma-variable"
      },
      "bottomRight": {
        "value": 999,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:118:2725"
        },
        "token": "radius-full",
        "css": "--ads-radius-full",
        "binding": "figma-variable"
      },
      "bottomLeft": {
        "value": 999,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:118:2725"
        },
        "token": "radius-full",
        "css": "--ads-radius-full",
        "binding": "figma-variable"
      }
    }
  },
  {
    "id": "247:4445",
    "label": "Avatar · 20",
    "kind": "circle",
    "width": 20,
    "height": 20,
    "smoothing": 0,
    "corners": {
      "topLeft": {
        "value": 999,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:118:2725"
        },
        "token": "radius-full",
        "css": "--ads-radius-full",
        "binding": "figma-variable"
      },
      "topRight": {
        "value": 999,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:118:2725"
        },
        "token": "radius-full",
        "css": "--ads-radius-full",
        "binding": "figma-variable"
      },
      "bottomRight": {
        "value": 999,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:118:2725"
        },
        "token": "radius-full",
        "css": "--ads-radius-full",
        "binding": "figma-variable"
      },
      "bottomLeft": {
        "value": 999,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:118:2725"
        },
        "token": "radius-full",
        "css": "--ads-radius-full",
        "binding": "figma-variable"
      }
    }
  },
  {
    "id": "118:2584",
    "label": "Badge · Small (16)",
    "kind": "pill",
    "width": 55,
    "height": 16,
    "smoothing": 0,
    "corners": {
      "topLeft": {
        "value": 999,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:118:2725"
        },
        "token": "radius-full",
        "css": "--ads-radius-full",
        "binding": "figma-variable"
      },
      "topRight": {
        "value": 999,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:118:2725"
        },
        "token": "radius-full",
        "css": "--ads-radius-full",
        "binding": "figma-variable"
      },
      "bottomRight": {
        "value": 999,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:118:2725"
        },
        "token": "radius-full",
        "css": "--ads-radius-full",
        "binding": "figma-variable"
      },
      "bottomLeft": {
        "value": 999,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:118:2725"
        },
        "token": "radius-full",
        "css": "--ads-radius-full",
        "binding": "figma-variable"
      }
    }
  },
  {
    "id": "129:1421",
    "label": "Button · Medium (40)",
    "kind": "component",
    "width": 121,
    "height": 40,
    "smoothing": 0,
    "corners": {
      "topLeft": {
        "value": 10,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:118:3647"
        },
        "token": "radius-10",
        "css": "--ads-radius-10",
        "binding": "figma-variable"
      },
      "topRight": {
        "value": 10,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:118:3647"
        },
        "token": "radius-10",
        "css": "--ads-radius-10",
        "binding": "figma-variable"
      },
      "bottomRight": {
        "value": 10,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:118:3647"
        },
        "token": "radius-10",
        "css": "--ads-radius-10",
        "binding": "figma-variable"
      },
      "bottomLeft": {
        "value": 10,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:118:3647"
        },
        "token": "radius-10",
        "css": "--ads-radius-10",
        "binding": "figma-variable"
      }
    }
  },
  {
    "id": "130:3207",
    "label": "Button · Small (36)",
    "kind": "component",
    "width": 117,
    "height": 36,
    "smoothing": 0,
    "corners": {
      "topLeft": {
        "value": 8,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:130:3687"
        },
        "token": "radius-8",
        "css": "--ads-radius-8",
        "binding": "figma-variable"
      },
      "topRight": {
        "value": 8,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:130:3687"
        },
        "token": "radius-8",
        "css": "--ads-radius-8",
        "binding": "figma-variable"
      },
      "bottomRight": {
        "value": 8,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:130:3687"
        },
        "token": "radius-8",
        "css": "--ads-radius-8",
        "binding": "figma-variable"
      },
      "bottomLeft": {
        "value": 8,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:130:3687"
        },
        "token": "radius-8",
        "css": "--ads-radius-8",
        "binding": "figma-variable"
      }
    }
  },
  {
    "id": "130:4169",
    "label": "Button · X-Small (32)",
    "kind": "component",
    "width": 109,
    "height": 32,
    "smoothing": 0,
    "corners": {
      "topLeft": {
        "value": 8,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:130:3687"
        },
        "token": "radius-8",
        "css": "--ads-radius-8",
        "binding": "figma-variable"
      },
      "topRight": {
        "value": 8,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:130:3687"
        },
        "token": "radius-8",
        "css": "--ads-radius-8",
        "binding": "figma-variable"
      },
      "bottomRight": {
        "value": 8,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:130:3687"
        },
        "token": "radius-8",
        "css": "--ads-radius-8",
        "binding": "figma-variable"
      },
      "bottomLeft": {
        "value": 8,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:130:3687"
        },
        "token": "radius-8",
        "css": "--ads-radius-8",
        "binding": "figma-variable"
      }
    }
  },
  {
    "id": "4582:8979",
    "label": "Button · 2X-Small (28)",
    "kind": "component",
    "width": 109,
    "height": 28,
    "smoothing": 0,
    "corners": {
      "topLeft": {
        "value": 8,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:130:3687"
        },
        "token": "radius-8",
        "css": "--ads-radius-8",
        "binding": "figma-variable"
      },
      "topRight": {
        "value": 8,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:130:3687"
        },
        "token": "radius-8",
        "css": "--ads-radius-8",
        "binding": "figma-variable"
      },
      "bottomRight": {
        "value": 8,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:130:3687"
        },
        "token": "radius-8",
        "css": "--ads-radius-8",
        "binding": "figma-variable"
      },
      "bottomLeft": {
        "value": 8,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:130:3687"
        },
        "token": "radius-8",
        "css": "--ads-radius-8",
        "binding": "figma-variable"
      }
    }
  },
  {
    "id": "119:2361",
    "label": "Badge · Medium (20)",
    "kind": "pill",
    "width": 53,
    "height": 20,
    "smoothing": 0,
    "corners": {
      "topLeft": {
        "value": 999,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:118:2725"
        },
        "token": "radius-full",
        "css": "--ads-radius-full",
        "binding": "figma-variable"
      },
      "topRight": {
        "value": 999,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:118:2725"
        },
        "token": "radius-full",
        "css": "--ads-radius-full",
        "binding": "figma-variable"
      },
      "bottomRight": {
        "value": 999,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:118:2725"
        },
        "token": "radius-full",
        "css": "--ads-radius-full",
        "binding": "figma-variable"
      },
      "bottomLeft": {
        "value": 999,
        "variable": {
          "type": "VARIABLE_ALIAS",
          "id": "VariableID:118:2725"
        },
        "token": "radius-full",
        "css": "--ads-radius-full",
        "binding": "figma-variable"
      }
    }
  }
] as const
