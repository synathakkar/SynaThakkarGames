// Character maker parts list. Each option is a stack of layers; each layer can have
// a "fill" image (white areas that get recoloured) and a "line" image (ink art, drawn as-is).
// See SPRITES.md for how to swap in your own drawings.
window.CHARACTER_PARTS = {
 "size": 1000,
 "zOrder": [
  "scene",
  "hairBack",
  "body",
  "neck",
  "shirt",
  "ears",
  "head",
  "eyes",
  "nose",
  "mouth",
  "face",
  "hairFront",
  "hat",
  "item"
 ],
 "base": {
  "colorFrom": "head",
  "layers": [
   {
    "z": "body",
    "fill": "assets/sprites/base/body-1-fill.png",
    "line": "assets/ink/base/body-1-line.png"
   },
   {
    "z": "neck",
    "fill": "assets/sprites/base/body-2-fill.png",
    "line": "assets/ink/base/body-2-line.png"
   }
  ]
 },
 "categories": [
  {
   "id": "head",
   "label": "head",
   "palette": [
    "#fcd9bd",
    "#f6bf98",
    "#dd9d6c",
    "#bb7a4e",
    "#96603f",
    "#744a35",
    "#f7b3ab",
    "#9cc9e3",
    "#b5d08c",
    "#c9b0e6",
    "#f7d477",
    "#fff6ea"
   ],
   "defaultColor": "#fcd9bd",
   "colorFrom": null,
   "allowNone": false,
   "lineOpacity": 1,
   "options": [
    {
     "id": "round",
     "layers": [
      {
       "z": "head",
       "fill": "assets/sprites/head/round-fill.png",
       "line": "assets/ink/head/round-line.png"
      }
     ]
    },
    {
     "id": "oval",
     "fitX": 0.88,
     "hatY": -11,
     "layers": [
      {
       "z": "head",
       "fill": "assets/sprites/head/oval-fill.png",
       "line": "assets/ink/head/oval-line.png"
      }
     ]
    },
    {
     "id": "square",
     "hatY": 4,
     "layers": [
      {
       "z": "head",
       "fill": "assets/sprites/head/square-fill.png",
       "line": "assets/ink/head/square-line.png"
      }
     ]
    },
    {
     "id": "pear",
     "fitX": 0.93,
     "layers": [
      {
       "z": "head",
       "fill": "assets/sprites/head/pear-fill.png",
       "line": "assets/ink/head/pear-line.png"
      }
     ]
    },
    {
     "id": "egg",
     "hatY": -5,
     "layers": [
      {
       "z": "head",
       "fill": "assets/sprites/head/egg-fill.png",
       "line": "assets/ink/head/egg-line.png"
      }
     ]
    },
    {
     "id": "wide",
     "fitX": 1.13,
     "hatY": 11,
     "layers": [
      {
       "z": "head",
       "fill": "assets/sprites/head/wide-fill.png",
       "line": "assets/ink/head/wide-line.png"
      }
     ]
    },
    {
     "id": "long",
     "fitX": 0.86,
     "hatY": -26,
     "layers": [
      {
       "z": "head",
       "fill": "assets/sprites/head/long-fill.png",
       "line": "assets/ink/head/long-line.png"
      }
     ]
    },
    {
     "id": "heart",
     "hatY": -3,
     "layers": [
      {
       "z": "head",
       "fill": "assets/sprites/head/heart-fill.png",
       "line": "assets/ink/head/heart-line.png"
      }
     ]
    },
    {
     "id": "diamond",
     "layers": [
      {
       "z": "head",
       "fill": "assets/sprites/head/diamond-fill.png",
       "line": "assets/ink/head/diamond-line.png"
      }
     ]
    },
    {
     "id": "chubby",
     "fitX": 1.02,
     "hatY": 6,
     "layers": [
      {
       "z": "head",
       "fill": "assets/sprites/head/chubby-fill.png",
       "line": "assets/ink/head/chubby-line.png"
      }
     ]
    },
    {
     "id": "blob",
     "hatY": 3,
     "layers": [
      {
       "z": "head",
       "fill": "assets/sprites/head/blob-fill.png",
       "line": "assets/ink/head/blob-line.png"
      }
     ]
    },
    {
     "id": "soft",
     "fitX": 0.94,
     "hatY": 2,
     "layers": [
      {
       "z": "head",
       "fill": "assets/sprites/head/soft-fill.png",
       "line": "assets/ink/head/soft-line.png"
      }
     ]
    }
   ],
   "defaultOption": "round"
  },
  {
   "id": "ears",
   "label": "ears",
   "palette": null,
   "defaultColor": null,
   "colorFrom": "head",
   "allowNone": true,
   "lineOpacity": 1,
   "options": [
    {
     "id": "round",
     "layers": [
      {
       "z": "ears",
       "fill": "assets/sprites/ears/round-fill.png",
       "line": "assets/ink/ears/round-line.png"
      }
     ]
    },
    {
     "id": "elf",
     "layers": [
      {
       "z": "ears",
       "fill": "assets/sprites/ears/elf-fill.png",
       "line": "assets/ink/ears/elf-line.png"
      }
     ]
    },
    {
     "id": "cat",
     "top": true,
     "layers": [
      {
       "z": "ears",
       "fill": "assets/sprites/ears/cat-fill.png",
       "line": "assets/ink/ears/cat-line.png"
      }
     ]
    },
    {
     "id": "bear",
     "top": true,
     "layers": [
      {
       "z": "ears",
       "fill": "assets/sprites/ears/bear-fill.png",
       "line": "assets/ink/ears/bear-line.png"
      }
     ]
    },
    {
     "id": "bunny",
     "fit": { "sy": 0.86, "base": 250 },
     "top": true,
     "layers": [
      {
       "z": "ears",
       "fill": "assets/sprites/ears/bunny-fill.png",
       "line": "assets/ink/ears/bunny-line.png"
      }
     ]
    },
    {
     "id": "mouse",
     "top": true,
     "layers": [
      {
       "z": "ears",
       "fill": "assets/sprites/ears/mouse-fill.png",
       "line": "assets/ink/ears/mouse-line.png"
      }
     ]
    },
    {
     "id": "fox",
     "top": true,
     "layers": [
      {
       "z": "ears",
       "fill": "assets/sprites/ears/fox-fill.png",
       "line": "assets/ink/ears/fox-line.png"
      }
     ]
    },
    {
     "id": "pointy",
     "layers": [
      {
       "z": "ears",
       "fill": "assets/sprites/ears/pointy-fill.png",
       "line": "assets/ink/ears/pointy-line.png"
      }
     ]
    },
    {
     "id": "horns",
     "top": true,
     "layers": [
      {
       "z": "ears",
       "line": "assets/ink/ears/horns-line.png"
      }
     ]
    },
    {
     "id": "antennae",
     "top": true,
     "layers": [
      {
       "z": "ears",
       "line": "assets/ink/ears/antennae-line.png"
      }
     ]
    }
   ],
   "defaultOption": null
  },
  {
   "id": "eyes",
   "label": "eyes",
   "palette": [
    "#3b2a22",
    "#5a3d2b",
    "#6f7f4c",
    "#4f6a86",
    "#8a5a3c",
    "#2b2420"
   ],
   "defaultColor": "#3b2a22",
   "colorFrom": null,
   "allowNone": true,
   "lineOpacity": 1,
   "options": [
    {
     "id": "dots",
     "layers": [
      {
       "z": "eyes",
       "line": "assets/ink/eyes/dots-line.png"
      }
     ]
    },
    {
     "id": "sleepy",
     "layers": [
      {
       "z": "eyes",
       "line": "assets/ink/eyes/sleepy-line.png"
      }
     ]
    },
    {
     "id": "happy",
     "layers": [
      {
       "z": "eyes",
       "line": "assets/ink/eyes/happy-line.png"
      }
     ]
    },
    {
     "id": "lashes",
     "layers": [
      {
       "z": "eyes",
       "line": "assets/ink/eyes/lashes-line.png"
      }
     ]
    },
    {
     "id": "wink",
     "layers": [
      {
       "z": "eyes",
       "line": "assets/ink/eyes/wink-line.png"
      }
     ]
    },
    {
     "id": "angry",
     "layers": [
      {
       "z": "eyes",
       "line": "assets/ink/eyes/angry-line.png"
      }
     ]
    },
    {
     "id": "worried",
     "layers": [
      {
       "z": "eyes",
       "line": "assets/ink/eyes/worried-line.png"
      }
     ]
    },
    {
     "id": "stars",
     "layers": [
      {
       "z": "eyes",
       "line": "assets/ink/eyes/stars-line.png"
      }
     ]
    },
    {
     "id": "crosses",
     "layers": [
      {
       "z": "eyes",
       "line": "assets/ink/eyes/crosses-line.png"
      }
     ]
    }
   ],
   "defaultOption": "dots"
  },
  {
   "id": "nose",
   "label": "nose",
   "palette": null,
   "defaultColor": null,
   "colorFrom": null,
   "allowNone": true,
   "lineOpacity": 1,
   "options": [
    {
     "id": "hook",
     "layers": [
      {
       "z": "nose",
       "line": "assets/ink/nose/hook-line.png"
      }
     ]
    },
    {
     "id": "button",
     "layers": [
      {
       "z": "nose",
       "line": "assets/ink/nose/button-line.png"
      }
     ]
    },
    {
     "id": "line",
     "layers": [
      {
       "z": "nose",
       "line": "assets/ink/nose/line-line.png"
      }
     ]
    },
    {
     "id": "triangle",
     "layers": [
      {
       "z": "nose",
       "line": "assets/ink/nose/triangle-line.png"
      }
     ]
    },
    {
     "id": "pointy",
     "layers": [
      {
       "z": "nose",
       "line": "assets/ink/nose/pointy-line.png"
      }
     ]
    },
    {
     "id": "wide",
     "layers": [
      {
       "z": "nose",
       "line": "assets/ink/nose/wide-line.png"
      }
     ]
    }
   ],
   "defaultOption": "hook"
  },
  {
   "id": "mouth",
   "label": "mouth",
   "palette": [
    "#e04a3f",
    "#f07a66",
    "#f79f98",
    "#b8323a",
    "#a0503c",
    "#a274c4"
   ],
   "defaultColor": "#e04a3f",
   "colorFrom": null,
   "allowNone": true,
   "lineOpacity": 1,
   "options": [
    {
     "id": "smile",
     "layers": [
      {
       "z": "mouth",
       "line": "assets/ink/mouth/smile-line.png"
      }
     ]
    },
    {
     "id": "oh",
     "layers": [
      {
       "z": "mouth",
       "line": "assets/ink/mouth/oh-line.png"
      }
     ]
    },
    {
     "id": "flat",
     "layers": [
      {
       "z": "mouth",
       "line": "assets/ink/mouth/flat-line.png"
      }
     ]
    },
    {
     "id": "grin",
     "layers": [
      {
       "z": "mouth",
       "line": "assets/ink/mouth/grin-line.png"
      }
     ]
    },
    {
     "id": "lips",
     "layers": [
      {
       "z": "mouth",
       "fill": "assets/sprites/mouth/lips-fill.png",
       "line": "assets/ink/mouth/lips-line.png"
      }
     ]
    },
    {
     "id": "frown",
     "layers": [
      {
       "z": "mouth",
       "line": "assets/ink/mouth/frown-line.png"
      }
     ]
    },
    {
     "id": "cat",
     "layers": [
      {
       "z": "mouth",
       "line": "assets/ink/mouth/cat-line.png"
      }
     ]
    },
    {
     "id": "smirk",
     "layers": [
      {
       "z": "mouth",
       "line": "assets/ink/mouth/smirk-line.png"
      }
     ]
    },
    {
     "id": "laugh",
     "layers": [
      {
       "z": "mouth",
       "line": "assets/ink/mouth/laugh-line.png"
      }
     ]
    },
    {
     "id": "wavy",
     "layers": [
      {
       "z": "mouth",
       "line": "assets/ink/mouth/wavy-line.png"
      }
     ]
    },
    {
     "id": "kiss",
     "layers": [
      {
       "z": "mouth",
       "line": "assets/ink/mouth/kiss-line.png"
      }
     ]
    }
   ],
   "defaultOption": "smile"
  },
  {
   "id": "hair",
   "label": "hair",
   "palette": [
    "#3a3034",
    "#74492f",
    "#a5683a",
    "#e98b3a",
    "#f6c653",
    "#d8452f",
    "#f59aa6",
    "#5b86cc",
    "#6fae6c",
    "#9270c4",
    "#fbeed8"
   ],
   "defaultColor": "#74492f",
   "colorFrom": null,
   "allowNone": true,
   "lineOpacity": 1,
   "options": [
    {
     "id": "bob",
     "layers": [
      {
       "z": "hairBack",
       "fill": "assets/sprites/hair/bob-1-fill.png",
       "line": "assets/ink/hair/bob-1-line.png"
      },
      {
       "z": "hairFront",
       "fill": "assets/sprites/hair/bob-2-fill.png",
       "line": "assets/ink/hair/bob-2-line.png"
      }
     ]
    },
    {
     "id": "short",
     "layers": [
      {
       "z": "hairFront",
       "fill": "assets/sprites/hair/short-fill.png",
       "line": "assets/ink/hair/short-line.png"
      }
     ]
    },
    {
     "id": "long",
     "layers": [
      {
       "z": "hairBack",
       "fill": "assets/sprites/hair/long-1-fill.png",
       "line": "assets/ink/hair/long-1-line.png"
      },
      {
       "z": "hairFront",
       "fill": "assets/sprites/hair/long-2-fill.png",
       "line": "assets/ink/hair/long-2-line.png"
      }
     ]
    },
    {
     "id": "bun",
     "knot": "hairBack",
     "layers": [
      {
       "z": "hairBack",
       "fill": "assets/sprites/hair/bun-1-fill.png",
       "line": "assets/ink/hair/bun-1-line.png"
      },
      {
       "z": "hairFront",
       "fill": "assets/sprites/hair/bun-2-fill.png",
       "line": "assets/ink/hair/bun-2-line.png"
      }
     ]
    },
    {
     "id": "spiky",
     "layers": [
      {
       "z": "hairFront",
       "fill": "assets/sprites/hair/spiky-fill.png",
       "line": "assets/ink/hair/spiky-line.png"
      }
     ]
    },
    {
     "id": "curly",
     "layers": [
      {
       "z": "hairBack",
       "fill": "assets/sprites/hair/curly-1-fill.png",
       "line": "assets/ink/hair/curly-1-line.png"
      },
      {
       "z": "hairFront",
       "fill": "assets/sprites/hair/curly-2-fill.png",
       "line": "assets/ink/hair/curly-2-line.png"
      }
     ]
    },
    {
     "id": "pigtails",
     "layers": [
      {
       "z": "hairBack",
       "fill": "assets/sprites/hair/pigtails-1-fill.png",
       "line": "assets/ink/hair/pigtails-1-line.png"
      },
      {
       "z": "hairFront",
       "fill": "assets/sprites/hair/pigtails-2-fill.png",
       "line": "assets/ink/hair/pigtails-2-line.png"
      }
     ]
    },
    {
     "id": "mohawk",
     "knot": "hairFront",
     "partial": true,
     "layers": [
      {
       "z": "hairFront",
       "fill": "assets/sprites/hair/mohawk-fill.png",
       "line": "assets/ink/hair/mohawk-line.png"
      }
     ]
    },
    {
     "id": "braids",
     "layers": [
      {
       "z": "hairBack",
       "fill": "assets/sprites/hair/braids-1-fill.png",
       "line": "assets/ink/hair/braids-1-line.png"
      },
      {
       "z": "hairFront",
       "fill": "assets/sprites/hair/braids-2-fill.png",
       "line": "assets/ink/hair/braids-2-line.png"
      }
     ]
    },
    {
     "id": "spacebuns",
     "layers": [
      {
       "z": "hairBack",
       "fill": "assets/sprites/hair/spacebuns-1-fill.png",
       "line": "assets/ink/hair/spacebuns-1-line.png"
      },
      {
       "z": "hairFront",
       "fill": "assets/sprites/hair/spacebuns-2-fill.png",
       "line": "assets/ink/hair/spacebuns-2-line.png"
      }
     ]
    },
    {
     "id": "curtain",
     "layers": [
      {
       "z": "hairBack",
       "fill": "assets/sprites/hair/curtain-1-fill.png",
       "line": "assets/ink/hair/curtain-1-line.png"
      },
      {
       "z": "hairFront",
       "fill": "assets/sprites/hair/curtain-2-fill.png",
       "line": "assets/ink/hair/curtain-2-line.png"
      }
     ]
    },
    {
     "id": "curlyboy",
     "layers": [
      {
       "z": "hairFront",
       "fill": "assets/sprites/hair/curly-boy-fill.png",
       "line": "assets/ink/hair/curly-boy-line.png"
      }
     ]
    }
   ],
   "defaultOption": null
  },
  {
   "id": "shirt",
   "label": "clothes",
   "palette": [
    "#3d5f9e",
    "#7ba3ea",
    "#f08a3c",
    "#e24e35",
    "#3f9a63",
    "#f5c145",
    "#f8a59b",
    "#8462b8",
    "#fff8ec",
    "#45404a",
    "#a9693d",
    "#62b8a4"
   ],
   "defaultColor": "#62b8a4",
   "colorFrom": null,
   "allowNone": true,
   "lineOpacity": 1,
   "options": [
    {
     "id": "tee",
     "layers": [
      {
       "z": "shirt",
       "fill": "assets/sprites/shirt/tee-fill.png",
       "line": "assets/ink/shirt/tee-line.png"
      }
     ]
    },
    {
     "id": "vneck",
     "layers": [
      {
       "z": "shirt",
       "fill": "assets/sprites/shirt/vneck-fill.png",
       "line": "assets/ink/shirt/vneck-line.png"
      }
     ]
    },
    {
     "id": "collar",
     "layers": [
      {
       "z": "shirt",
       "fill": "assets/sprites/shirt/collar-1-fill.png",
       "line": "assets/ink/shirt/collar-1-line.png"
      },
      {
       "z": "shirt",
       "fill": "assets/sprites/shirt/collar-2-fill.png",
       "line": "assets/ink/shirt/collar-2-line.png"
      }
     ]
    },
    {
     "id": "hoodie",
     "layers": [
      {
       "z": "shirt",
       "fill": "assets/sprites/shirt/hoodie-fill.png",
       "line": "assets/ink/shirt/hoodie-line.png"
      }
     ]
    },
    {
     "id": "stripes",
     "layers": [
      {
       "z": "shirt",
       "fill": "assets/sprites/shirt/stripes-fill.png",
       "line": "assets/ink/shirt/stripes-line.png"
      }
     ]
    },
    {
     "id": "turtleneck",
     "layers": [
      {
       "z": "shirt",
       "fill": "assets/sprites/shirt/turtleneck-1-fill.png",
       "line": "assets/ink/shirt/turtleneck-1-line.png"
      },
      {
       "z": "shirt",
       "fill": "assets/sprites/shirt/turtleneck-2-fill.png",
       "line": "assets/ink/shirt/turtleneck-2-line.png"
      }
     ]
    },
    {
     "id": "overalls",
     "layers": [
      {
       "z": "shirt",
       "fill": "assets/sprites/shirt/overalls-1-fill.png",
       "line": "assets/ink/shirt/overalls-1-line.png"
      },
      {
       "z": "shirt",
       "line": "assets/ink/shirt/overalls-2-line.png"
      }
     ]
    },
    {
     "id": "zigzag",
     "layers": [
      {
       "z": "shirt",
       "fill": "assets/sprites/shirt/zigzag-fill.png",
       "line": "assets/ink/shirt/zigzag-line.png"
      }
     ]
    },
    {
     "id": "jacket",
     "layers": [
      {
       "z": "shirt",
       "fill": "assets/sprites/shirt/jacket-fill.png",
       "line": "assets/ink/shirt/jacket-line.png"
      }
     ]
    },
    {
     "id": "bowtie",
     "layers": [
      {
       "z": "shirt",
       "fill": "assets/sprites/shirt/bowtie-1-fill.png",
       "line": "assets/ink/shirt/bowtie-1-line.png"
      },
      {
       "z": "shirt",
       "fill": "assets/sprites/shirt/bowtie-2-fill.png",
       "line": "assets/ink/shirt/bowtie-2-line.png"
      },
      {
       "z": "shirt",
       "line": "assets/ink/shirt/bowtie-3-line.png"
      }
     ]
    }
   ],
   "defaultOption": null
  },
  {
   "id": "face",
   "label": "accessories",
   "palette": [
    "#e04a3f",
    "#f07a66",
    "#f79f98",
    "#b8323a",
    "#a0503c",
    "#a274c4"
   ],
   "defaultColor": "#f79f98",
   "colorFrom": null,
   "allowNone": true,
   "lineOpacity": 1,
   "options": [
    {
     "id": "blush",
     "layers": [
      {
       "z": "face",
       "fill": "assets/sprites/face/blush-fill.png"
      }
     ]
    },
    {
     "id": "glasses",
     "layers": [
      {
       "z": "face",
       "line": "assets/ink/face/glasses-line.png"
      }
     ]
    },
    {
     "id": "squares",
     "layers": [
      {
       "z": "face",
       "line": "assets/ink/face/squares-line.png"
      }
     ]
    },
    {
     "id": "moustache",
     "layers": [
      {
       "z": "face",
       "line": "assets/ink/face/moustache-line.png"
      }
     ]
    },
    {
     "id": "bandaid",
     "layers": [
      {
       "z": "face",
       "line": "assets/ink/face/bandaid-line.png"
      }
     ]
    },
    {
     "id": "heart",
     "layers": [
      {
       "z": "face",
       "line": "assets/ink/face/heart-line.png"
      }
     ]
    }
   ],
   "defaultOption": "blush"
  },
  {
   "id": "hat",
   "label": "hat",
   "palette": [
    "#3d5f9e",
    "#7ba3ea",
    "#f08a3c",
    "#e24e35",
    "#3f9a63",
    "#f5c145",
    "#f8a59b",
    "#8462b8",
    "#fff8ec",
    "#45404a",
    "#a9693d",
    "#62b8a4"
   ],
   "defaultColor": "#e24e35",
   "colorFrom": null,
   "allowNone": true,
   "lineOpacity": 1,
   "options": [
    {
     "id": "beanie",
     "fit": { "dy": -22, "base": 380 },
     "coversTop": true,
     "layers": [
      {
       "z": "hat",
       "fill": "assets/sprites/hat/beanie-1-fill.png",
       "line": "assets/ink/hat/beanie-1-line.png"
      },
      {
       "z": "hat",
       "fill": "assets/sprites/hat/beanie-2-fill.png",
       "line": "assets/ink/hat/beanie-2-line.png"
      },
      {
       "z": "hat",
       "fill": "assets/sprites/hat/beanie-3-fill.png",
       "line": "assets/ink/hat/beanie-3-line.png"
      }
     ]
    },
    {
     "id": "cap",
     "fit": { "sx": 1.1, "dy": -20, "base": 380 },
     "coversTop": true,
     "layers": [
      {
       "z": "hat",
       "fill": "assets/sprites/hat/cap-1-fill.png",
       "line": "assets/ink/hat/cap-1-line.png"
      },
      {
       "z": "hat",
       "fill": "assets/sprites/hat/cap-2-fill.png",
       "line": "assets/ink/hat/cap-2-line.png"
      }
     ]
    },
    {
     "id": "crown",
     "coversTop": true,
     "fit": { "sx": 1.1, "sy": 0.9, "dy": -14, "base": 328 },
     "layers": [
      {
       "z": "hat",
       "fill": "assets/sprites/hat/crown-fill.png",
       "line": "assets/ink/hat/crown-line.png"
      }
     ]
    },
    {
     "id": "bow",
     "layers": [
      {
       "z": "hat",
       "fill": "assets/sprites/hat/bow-1-fill.png",
       "line": "assets/ink/hat/bow-1-line.png"
      },
      {
       "z": "hat",
       "fill": "assets/sprites/hat/bow-2-fill.png",
       "line": "assets/ink/hat/bow-2-line.png"
      }
     ]
    },
    {
     "id": "party",
     "tuck": true,
     "fit": { "sx": 0.88, "sy": 0.86, "base": 276 },
     "layers": [
      {
       "z": "hat",
       "fill": "assets/sprites/hat/party-1-fill.png",
       "line": "assets/ink/hat/party-1-line.png"
      },
      {
       "z": "hat",
       "line": "assets/ink/hat/party-2-line.png"
      }
     ]
    },
    {
     "id": "flower",
     "layers": [
      {
       "z": "hat",
       "fill": "assets/sprites/hat/flower-fill.png",
       "line": "assets/ink/hat/flower-line.png"
      }
     ]
    },
    {
     "id": "tophat",
     "fit": { "sy": 0.92, "dy": -14, "base": 345 },
     "coversTop": true,
     "layers": [
      {
       "z": "hat",
       "fill": "assets/sprites/hat/tophat-1-fill.png",
       "line": "assets/ink/hat/tophat-1-line.png"
      },
      {
       "z": "hat",
       "fill": "assets/sprites/hat/tophat-2-fill.png",
       "line": "assets/ink/hat/tophat-2-line.png"
      }
     ]
    },
    {
     "id": "beret",
     "coversTop": true,
     "layers": [
      {
       "z": "hat",
       "fill": "assets/sprites/hat/beret-fill.png",
       "line": "assets/ink/hat/beret-line.png"
      }
     ]
    },
    {
     "id": "chef",
     "fit": { "sx": 1.3, "sy": 0.95, "dy": -4, "base": 340 },
     "coversTop": true,
     "layers": [
      {
       "z": "hat",
       "fill": "assets/sprites/hat/chef-1-fill.png",
       "line": "assets/ink/hat/chef-1-line.png"
      },
      {
       "z": "hat",
       "fill": "assets/sprites/hat/chef-2-fill.png",
       "line": "assets/ink/hat/chef-2-line.png"
      }
     ]
    },
    {
     "id": "halo",
     "layers": [
      {
       "z": "hat",
       "line": "assets/ink/hat/halo-line.png"
      }
     ]
    },
    {
     "id": "bucket",
     "fit": { "dy": -28, "base": 380 },
     "coversTop": true,
     "layers": [
      {
       "z": "hat",
       "fill": "assets/sprites/hat/bucket-1-fill.png",
       "line": "assets/ink/hat/bucket-1-line.png"
      },
      {
       "z": "hat",
       "fill": "assets/sprites/hat/bucket-2-fill.png",
       "line": "assets/ink/hat/bucket-2-line.png"
      }
     ]
    }
   ],
   "defaultOption": null
  },
  {
   "id": "item",
   "label": "item",
   "palette": [
    "#3d5f9e",
    "#7ba3ea",
    "#f08a3c",
    "#e24e35",
    "#3f9a63",
    "#f5c145",
    "#f8a59b",
    "#8462b8",
    "#fff8ec",
    "#45404a",
    "#a9693d",
    "#62b8a4"
   ],
   "defaultColor": "#f5c145",
   "colorFrom": null,
   "allowNone": true,
   "lineOpacity": 1,
   "options": [
    {
     "id": "wand",
     "layers": [
      {
       "z": "item",
       "line": "assets/ink/item/wand-1-line.png"
      },
      {
       "z": "item",
       "fill": "assets/sprites/item/wand-2-fill.png",
       "line": "assets/ink/item/wand-2-line.png"
      }
     ]
    },
    {
     "id": "balloon",
     "layers": [
      {
       "z": "item",
       "line": "assets/ink/item/balloon-1-line.png"
      },
      {
       "z": "item",
       "fill": "assets/sprites/item/balloon-2-fill.png",
       "line": "assets/ink/item/balloon-2-line.png"
      }
     ]
    },
    {
     "id": "flower",
     "layers": [
      {
       "z": "item",
       "line": "assets/ink/item/flower-1-line.png"
      },
      {
       "z": "item",
       "fill": "assets/sprites/item/flower-2-fill.png",
       "line": "assets/ink/item/flower-2-line.png"
      }
     ]
    },
    {
     "id": "mug",
     "layers": [
      {
       "z": "item",
       "line": "assets/ink/item/mug-1-line.png"
      },
      {
       "z": "item",
       "fill": "assets/sprites/item/mug-2-fill.png",
       "line": "assets/ink/item/mug-2-line.png"
      },
      {
       "z": "item",
       "line": "assets/ink/item/mug-3-line.png"
      }
     ]
    },
    {
     "id": "heart",
     "layers": [
      {
       "z": "item",
       "fill": "assets/sprites/item/heart-fill.png",
       "line": "assets/ink/item/heart-line.png"
      }
     ]
    },
    {
     "id": "sparkles",
     "layers": [
      {
       "z": "item",
       "fill": "assets/sprites/item/sparkles-fill.png",
       "line": "assets/ink/item/sparkles-line.png"
      }
     ]
    },
    {
     "id": "icecream",
     "layers": [
      {
       "z": "item",
       "line": "assets/ink/item/icecream-1-line.png"
      },
      {
       "z": "item",
       "fill": "assets/sprites/item/icecream-2-fill.png",
       "line": "assets/ink/item/icecream-2-line.png"
      }
     ]
    },
    {
     "id": "lollipop",
     "layers": [
      {
       "z": "item",
       "line": "assets/ink/item/lollipop-1-line.png"
      },
      {
       "z": "item",
       "fill": "assets/sprites/item/lollipop-2-fill.png",
       "line": "assets/ink/item/lollipop-2-line.png"
      }
     ]
    },
    {
     "id": "controller",
     "layers": [
      {
       "z": "item",
       "fill": "assets/sprites/item/controller-fill.png",
       "line": "assets/ink/item/controller-line.png"
      }
     ]
    },
    {
     "id": "paintbrush",
     "layers": [
      {
       "z": "item",
       "line": "assets/ink/item/paintbrush-1-line.png"
      },
      {
       "z": "item",
       "fill": "assets/sprites/item/paintbrush-2-fill.png",
       "line": "assets/ink/item/paintbrush-2-line.png"
      }
     ]
    },
    {
     "id": "bubbletea",
     "layers": [
      {
       "z": "item",
       "line": "assets/ink/item/bubbletea-1-line.png"
      },
      {
       "z": "item",
       "fill": "assets/sprites/item/bubbletea-2-fill.png",
       "line": "assets/ink/item/bubbletea-2-line.png"
      }
     ]
    },
    {
     "id": "book",
     "layers": [
      {
       "z": "item",
       "fill": "assets/sprites/item/book-fill.png",
       "line": "assets/ink/item/book-line.png"
      }
     ]
    }
   ],
   "defaultOption": null
  },
  {
   "id": "scene",
   "label": "backgrounds",
   "palette": [
    "#fbe3b0",
    "#fbd0c2",
    "#fff6e4",
    "#dcebc6",
    "#cfe5f3",
    "#e6d8f3",
    "#fbc797",
    "#bfe3d9",
    "#3d5f9e",
    "#45404a"
   ],
   "defaultColor": "#fbe3b0",
   "colorFrom": null,
   "allowNone": true,
   "lineOpacity": 0.35,
   "options": [
    {
     "id": "plain",
     "layers": [
      {
       "z": "scene",
       "fill": "assets/sprites/scene/plain-fill.png"
      }
     ]
    },
    {
     "id": "dots",
     "layers": [
      {
       "z": "scene",
       "fill": "assets/sprites/scene/dots-fill.png",
       "line": "assets/sprites/scene/dots-line.png"
      }
     ]
    },
    {
     "id": "stripes",
     "layers": [
      {
       "z": "scene",
       "fill": "assets/sprites/scene/stripes-fill.png",
       "line": "assets/sprites/scene/stripes-line.png"
      }
     ]
    },
    {
     "id": "hearts",
     "layers": [
      {
       "z": "scene",
       "fill": "assets/sprites/scene/hearts-fill.png",
       "line": "assets/sprites/scene/hearts-line.png"
      }
     ]
    },
    {
     "id": "checks",
     "layers": [
      {
       "z": "scene",
       "fill": "assets/sprites/scene/checks-fill.png",
       "line": "assets/sprites/scene/checks-line.png"
      }
     ]
    },
    {
     "id": "waves",
     "layers": [
      {
       "z": "scene",
       "fill": "assets/sprites/scene/waves-fill.png",
       "line": "assets/sprites/scene/waves-line.png"
      }
     ]
    },
    {
     "id": "zigzag",
     "layers": [
      {
       "z": "scene",
       "fill": "assets/sprites/scene/zigzag-fill.png",
       "line": "assets/sprites/scene/zigzag-line.png"
      }
     ]
    },
    {
     "id": "sunburst",
     "layers": [
      {
       "z": "scene",
       "fill": "assets/sprites/scene/sunburst-fill.png",
       "line": "assets/sprites/scene/sunburst-line.png"
      }
     ]
    },
    {
     "id": "confetti",
     "layers": [
      {
       "z": "scene",
       "fill": "assets/sprites/scene/confetti-fill.png",
       "line": "assets/sprites/scene/confetti-line.png"
      }
     ]
    },
    {
     "id": "flowers",
     "layers": [
      {
       "z": "scene",
       "fill": "assets/sprites/scene/flowers-fill.png",
       "line": "assets/sprites/scene/flowers-line.png"
      }
     ]
    },
    {
     "id": "clouds",
     "layers": [
      {
       "z": "scene",
       "fill": "assets/sprites/scene/clouds-fill.png",
       "art": "assets/ink/scene/clouds-puffs.png",
       "line": "assets/ink/scene/clouds-line.png"
      }
     ]
    }
   ],
   "defaultOption": null
  }
 ]
};
