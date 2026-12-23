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
    "line": "assets/sprites/base/body-1-line.png"
   },
   {
    "z": "neck",
    "fill": "assets/sprites/base/body-2-fill.png",
    "line": "assets/sprites/base/body-2-line.png"
   }
  ]
 },
 "categories": [
  {
   "id": "head",
   "label": "head",
   "palette": [
    "#f6d0b1",
    "#eab08c",
    "#c98b62",
    "#9a6240",
    "#6b4029",
    "#f29ac0",
    "#8fb8e8",
    "#9ed39a",
    "#c7a6e8",
    "#f2d06b",
    "#ffffff"
   ],
   "defaultColor": "#f6d0b1",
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
       "line": "assets/sprites/head/round-line.png"
      }
     ]
    },
    {
     "id": "oval",
     "hatY": -11,
     "layers": [
      {
       "z": "head",
       "fill": "assets/sprites/head/oval-fill.png",
       "line": "assets/sprites/head/oval-line.png"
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
       "line": "assets/sprites/head/square-line.png"
      }
     ]
    },
    {
     "id": "pear",
     "layers": [
      {
       "z": "head",
       "fill": "assets/sprites/head/pear-fill.png",
       "line": "assets/sprites/head/pear-line.png"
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
       "line": "assets/sprites/head/egg-line.png"
      }
     ]
    },
    {
     "id": "wide",
     "hatY": 11,
     "layers": [
      {
       "z": "head",
       "fill": "assets/sprites/head/wide-fill.png",
       "line": "assets/sprites/head/wide-line.png"
      }
     ]
    },
    {
     "id": "long",
     "hatY": -26,
     "layers": [
      {
       "z": "head",
       "fill": "assets/sprites/head/long-fill.png",
       "line": "assets/sprites/head/long-line.png"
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
       "line": "assets/sprites/head/heart-line.png"
      }
     ]
    },
    {
     "id": "diamond",
     "layers": [
      {
       "z": "head",
       "fill": "assets/sprites/head/diamond-fill.png",
       "line": "assets/sprites/head/diamond-line.png"
      }
     ]
    },
    {
     "id": "chubby",
     "hatY": 6,
     "layers": [
      {
       "z": "head",
       "fill": "assets/sprites/head/chubby-fill.png",
       "line": "assets/sprites/head/chubby-line.png"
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
       "line": "assets/sprites/head/blob-line.png"
      }
     ]
    },
    {
     "id": "soft",
     "hatY": 2,
     "layers": [
      {
       "z": "head",
       "fill": "assets/sprites/head/soft-fill.png",
       "line": "assets/sprites/head/soft-line.png"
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
       "line": "assets/sprites/ears/round-line.png"
      }
     ]
    },
    {
     "id": "elf",
     "layers": [
      {
       "z": "ears",
       "fill": "assets/sprites/ears/elf-fill.png",
       "line": "assets/sprites/ears/elf-line.png"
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
       "line": "assets/sprites/ears/cat-line.png"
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
       "line": "assets/sprites/ears/bear-line.png"
      }
     ]
    },
    {
     "id": "bunny",
     "top": true,
     "layers": [
      {
       "z": "ears",
       "fill": "assets/sprites/ears/bunny-fill.png",
       "line": "assets/sprites/ears/bunny-line.png"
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
       "line": "assets/sprites/ears/mouse-line.png"
      }
     ]
    },
    {
     "id": "dog",
     "layers": [
      {
       "z": "ears",
       "fill": "assets/sprites/ears/dog-fill.png",
       "line": "assets/sprites/ears/dog-line.png"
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
       "line": "assets/sprites/ears/fox-line.png"
      }
     ]
    },
    {
     "id": "pointy",
     "layers": [
      {
       "z": "ears",
       "fill": "assets/sprites/ears/pointy-fill.png",
       "line": "assets/sprites/ears/pointy-line.png"
      }
     ]
    },
    {
     "id": "horns",
     "top": true,
     "layers": [
      {
       "z": "ears",
       "line": "assets/sprites/ears/horns-line.png"
      }
     ]
    },
    {
     "id": "antennae",
     "top": true,
     "layers": [
      {
       "z": "ears",
       "line": "assets/sprites/ears/antennae-line.png"
      }
     ]
    },
    {
     "id": "fins",
     "layers": [
      {
       "z": "ears",
       "fill": "assets/sprites/ears/fins-fill.png",
       "line": "assets/sprites/ears/fins-line.png"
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
    "#3a7bd5",
    "#6b4029",
    "#3c8f5a",
    "#8c63c9",
    "#c94f2e",
    "#2b2b2b"
   ],
   "defaultColor": "#3a7bd5",
   "colorFrom": null,
   "allowNone": true,
   "lineOpacity": 1,
   "options": [
    {
     "id": "dots",
     "layers": [
      {
       "z": "eyes",
       "line": "assets/sprites/eyes/dots-line.png"
      }
     ]
    },
    {
     "id": "sleepy",
     "layers": [
      {
       "z": "eyes",
       "line": "assets/sprites/eyes/sleepy-line.png"
      }
     ]
    },
    {
     "id": "happy",
     "layers": [
      {
       "z": "eyes",
       "line": "assets/sprites/eyes/happy-line.png"
      }
     ]
    },
    {
     "id": "wide",
     "layers": [
      {
       "z": "eyes",
       "line": "assets/sprites/eyes/wide-1-line.png"
      },
      {
       "z": "eyes",
       "fill": "assets/sprites/eyes/wide-2-fill.png",
       "line": "assets/sprites/eyes/wide-2-line.png"
      }
     ]
    },
    {
     "id": "lashes",
     "layers": [
      {
       "z": "eyes",
       "line": "assets/sprites/eyes/lashes-line.png"
      }
     ]
    },
    {
     "id": "wink",
     "layers": [
      {
       "z": "eyes",
       "line": "assets/sprites/eyes/wink-line.png"
      }
     ]
    },
    {
     "id": "shades",
     "layers": [
      {
       "z": "eyes",
       "line": "assets/sprites/eyes/shades-line.png"
      }
     ]
    },
    {
     "id": "angry",
     "layers": [
      {
       "z": "eyes",
       "line": "assets/sprites/eyes/angry-line.png"
      }
     ]
    },
    {
     "id": "worried",
     "layers": [
      {
       "z": "eyes",
       "line": "assets/sprites/eyes/worried-line.png"
      }
     ]
    },
    {
     "id": "hearts",
     "layers": [
      {
       "z": "eyes",
       "line": "assets/sprites/eyes/hearts-line.png"
      }
     ]
    },
    {
     "id": "stars",
     "layers": [
      {
       "z": "eyes",
       "line": "assets/sprites/eyes/stars-line.png"
      }
     ]
    },
    {
     "id": "sparkly",
     "layers": [
      {
       "z": "eyes",
       "line": "assets/sprites/eyes/sparkly-line.png"
      }
     ]
    },
    {
     "id": "crosses",
     "layers": [
      {
       "z": "eyes",
       "line": "assets/sprites/eyes/crosses-line.png"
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
       "line": "assets/sprites/nose/hook-line.png"
      }
     ]
    },
    {
     "id": "dots",
     "layers": [
      {
       "z": "nose",
       "line": "assets/sprites/nose/dots-line.png"
      }
     ]
    },
    {
     "id": "button",
     "layers": [
      {
       "z": "nose",
       "line": "assets/sprites/nose/button-line.png"
      }
     ]
    },
    {
     "id": "line",
     "layers": [
      {
       "z": "nose",
       "line": "assets/sprites/nose/line-line.png"
      }
     ]
    },
    {
     "id": "triangle",
     "layers": [
      {
       "z": "nose",
       "line": "assets/sprites/nose/triangle-line.png"
      }
     ]
    },
    {
     "id": "clown",
     "layers": [
      {
       "z": "nose",
       "line": "assets/sprites/nose/clown-line.png"
      }
     ]
    },
    {
     "id": "snout",
     "layers": [
      {
       "z": "nose",
       "line": "assets/sprites/nose/snout-line.png"
      }
     ]
    },
    {
     "id": "pointy",
     "layers": [
      {
       "z": "nose",
       "line": "assets/sprites/nose/pointy-line.png"
      }
     ]
    },
    {
     "id": "kitty",
     "layers": [
      {
       "z": "nose",
       "line": "assets/sprites/nose/kitty-line.png"
      }
     ]
    },
    {
     "id": "dot",
     "layers": [
      {
       "z": "nose",
       "line": "assets/sprites/nose/dot-line.png"
      }
     ]
    },
    {
     "id": "big",
     "layers": [
      {
       "z": "nose",
       "line": "assets/sprites/nose/big-line.png"
      }
     ]
    },
    {
     "id": "wide",
     "layers": [
      {
       "z": "nose",
       "line": "assets/sprites/nose/wide-line.png"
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
    "#e8566b",
    "#d8443a",
    "#f29bb2",
    "#b0164f",
    "#8b3a3a",
    "#7a5ac8"
   ],
   "defaultColor": "#e8566b",
   "colorFrom": null,
   "allowNone": true,
   "lineOpacity": 1,
   "options": [
    {
     "id": "smile",
     "layers": [
      {
       "z": "mouth",
       "line": "assets/sprites/mouth/smile-line.png"
      }
     ]
    },
    {
     "id": "oh",
     "layers": [
      {
       "z": "mouth",
       "line": "assets/sprites/mouth/oh-line.png"
      }
     ]
    },
    {
     "id": "flat",
     "layers": [
      {
       "z": "mouth",
       "line": "assets/sprites/mouth/flat-line.png"
      }
     ]
    },
    {
     "id": "grin",
     "layers": [
      {
       "z": "mouth",
       "line": "assets/sprites/mouth/grin-line.png"
      }
     ]
    },
    {
     "id": "lips",
     "layers": [
      {
       "z": "mouth",
       "fill": "assets/sprites/mouth/lips-fill.png",
       "line": "assets/sprites/mouth/lips-line.png"
      }
     ]
    },
    {
     "id": "frown",
     "layers": [
      {
       "z": "mouth",
       "line": "assets/sprites/mouth/frown-line.png"
      }
     ]
    },
    {
     "id": "cat",
     "layers": [
      {
       "z": "mouth",
       "line": "assets/sprites/mouth/cat-line.png"
      }
     ]
    },
    {
     "id": "tongue",
     "layers": [
      {
       "z": "mouth",
       "fill": "assets/sprites/mouth/tongue-fill.png",
       "line": "assets/sprites/mouth/tongue-line.png"
      }
     ]
    },
    {
     "id": "smirk",
     "layers": [
      {
       "z": "mouth",
       "line": "assets/sprites/mouth/smirk-line.png"
      }
     ]
    },
    {
     "id": "laugh",
     "layers": [
      {
       "z": "mouth",
       "line": "assets/sprites/mouth/laugh-line.png"
      }
     ]
    },
    {
     "id": "fangs",
     "layers": [
      {
       "z": "mouth",
       "line": "assets/sprites/mouth/fangs-line.png"
      }
     ]
    },
    {
     "id": "wavy",
     "layers": [
      {
       "z": "mouth",
       "line": "assets/sprites/mouth/wavy-line.png"
      }
     ]
    },
    {
     "id": "kiss",
     "layers": [
      {
       "z": "mouth",
       "line": "assets/sprites/mouth/kiss-line.png"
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
    "#1d1d1f",
    "#4a2e1d",
    "#8a5a33",
    "#e8a020",
    "#f3d27a",
    "#c94f2e",
    "#e98bb5",
    "#4f84e0",
    "#6fbf7e",
    "#8c63c9",
    "#f5f2ea"
   ],
   "defaultColor": "#e8a020",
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
       "line": "assets/sprites/hair/bob-1-line.png"
      },
      {
       "z": "hairFront",
       "fill": "assets/sprites/hair/bob-2-fill.png",
       "line": "assets/sprites/hair/bob-2-line.png"
      }
     ]
    },
    {
     "id": "short",
     "layers": [
      {
       "z": "hairFront",
       "fill": "assets/sprites/hair/short-fill.png",
       "line": "assets/sprites/hair/short-line.png"
      }
     ]
    },
    {
     "id": "long",
     "layers": [
      {
       "z": "hairBack",
       "fill": "assets/sprites/hair/long-1-fill.png",
       "line": "assets/sprites/hair/long-1-line.png"
      },
      {
       "z": "hairFront",
       "fill": "assets/sprites/hair/long-2-fill.png",
       "line": "assets/sprites/hair/long-2-line.png"
      }
     ]
    },
    {
     "id": "bun",
     "layers": [
      {
       "z": "hairBack",
       "fill": "assets/sprites/hair/bun-1-fill.png",
       "line": "assets/sprites/hair/bun-1-line.png"
      },
      {
       "z": "hairFront",
       "fill": "assets/sprites/hair/bun-2-fill.png",
       "line": "assets/sprites/hair/bun-2-line.png"
      }
     ]
    },
    {
     "id": "spiky",
     "layers": [
      {
       "z": "hairFront",
       "fill": "assets/sprites/hair/spiky-fill.png",
       "line": "assets/sprites/hair/spiky-line.png"
      }
     ]
    },
    {
     "id": "curly",
     "layers": [
      {
       "z": "hairBack",
       "fill": "assets/sprites/hair/curly-1-fill.png",
       "line": "assets/sprites/hair/curly-1-line.png"
      },
      {
       "z": "hairFront",
       "fill": "assets/sprites/hair/curly-2-fill.png",
       "line": "assets/sprites/hair/curly-2-line.png"
      }
     ]
    },
    {
     "id": "pigtails",
     "layers": [
      {
       "z": "hairBack",
       "fill": "assets/sprites/hair/pigtails-1-fill.png",
       "line": "assets/sprites/hair/pigtails-1-line.png"
      },
      {
       "z": "hairFront",
       "fill": "assets/sprites/hair/pigtails-2-fill.png",
       "line": "assets/sprites/hair/pigtails-2-line.png"
      }
     ]
    },
    {
     "id": "ponytail",
     "layers": [
      {
       "z": "hairBack",
       "fill": "assets/sprites/hair/ponytail-1-fill.png",
       "line": "assets/sprites/hair/ponytail-1-line.png"
      },
      {
       "z": "hairFront",
       "fill": "assets/sprites/hair/ponytail-2-fill.png",
       "line": "assets/sprites/hair/ponytail-2-line.png"
      }
     ]
    },
    {
     "id": "mohawk",
     "layers": [
      {
       "z": "hairFront",
       "fill": "assets/sprites/hair/mohawk-fill.png",
       "line": "assets/sprites/hair/mohawk-line.png"
      }
     ]
    },
    {
     "id": "sidepart",
     "layers": [
      {
       "z": "hairFront",
       "fill": "assets/sprites/hair/sidepart-fill.png",
       "line": "assets/sprites/hair/sidepart-line.png"
      }
     ]
    },
    {
     "id": "braids",
     "layers": [
      {
       "z": "hairBack",
       "fill": "assets/sprites/hair/braids-1-fill.png",
       "line": "assets/sprites/hair/braids-1-line.png"
      },
      {
       "z": "hairFront",
       "fill": "assets/sprites/hair/braids-2-fill.png",
       "line": "assets/sprites/hair/braids-2-line.png"
      }
     ]
    },
    {
     "id": "spacebuns",
     "layers": [
      {
       "z": "hairBack",
       "fill": "assets/sprites/hair/spacebuns-1-fill.png",
       "line": "assets/sprites/hair/spacebuns-1-line.png"
      },
      {
       "z": "hairFront",
       "fill": "assets/sprites/hair/spacebuns-2-fill.png",
       "line": "assets/sprites/hair/spacebuns-2-line.png"
      }
     ]
    },
    {
     "id": "bowl",
     "layers": [
      {
       "z": "hairFront",
       "fill": "assets/sprites/hair/bowl-fill.png",
       "line": "assets/sprites/hair/bowl-line.png"
      }
     ]
    }
   ],
   "defaultOption": null
  },
  {
   "id": "shirt",
   "label": "shirt",
   "palette": [
    "#1f3a5f",
    "#2f6fc0",
    "#e0622b",
    "#d8443a",
    "#3c8f5a",
    "#f2c14e",
    "#e98bb5",
    "#7a5ac8",
    "#f5f1e8",
    "#2b2b2b",
    "#8b5e3c",
    "#6cc3c9"
   ],
   "defaultColor": "#1f3a5f",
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
       "line": "assets/sprites/shirt/tee-line.png"
      }
     ]
    },
    {
     "id": "vneck",
     "layers": [
      {
       "z": "shirt",
       "fill": "assets/sprites/shirt/vneck-fill.png",
       "line": "assets/sprites/shirt/vneck-line.png"
      }
     ]
    },
    {
     "id": "collar",
     "layers": [
      {
       "z": "shirt",
       "fill": "assets/sprites/shirt/collar-1-fill.png",
       "line": "assets/sprites/shirt/collar-1-line.png"
      },
      {
       "z": "shirt",
       "fill": "assets/sprites/shirt/collar-2-fill.png",
       "line": "assets/sprites/shirt/collar-2-line.png"
      }
     ]
    },
    {
     "id": "hoodie",
     "layers": [
      {
       "z": "shirt",
       "fill": "assets/sprites/shirt/hoodie-fill.png",
       "line": "assets/sprites/shirt/hoodie-line.png"
      }
     ]
    },
    {
     "id": "stripes",
     "layers": [
      {
       "z": "shirt",
       "fill": "assets/sprites/shirt/stripes-fill.png",
       "line": "assets/sprites/shirt/stripes-line.png"
      }
     ]
    },
    {
     "id": "cloak",
     "layers": [
      {
       "z": "shirt",
       "fill": "assets/sprites/shirt/cloak-1-fill.png",
       "line": "assets/sprites/shirt/cloak-1-line.png"
      },
      {
       "z": "shirt",
       "fill": "assets/sprites/shirt/cloak-2-fill.png",
       "line": "assets/sprites/shirt/cloak-2-line.png"
      }
     ]
    },
    {
     "id": "turtleneck",
     "layers": [
      {
       "z": "shirt",
       "fill": "assets/sprites/shirt/turtleneck-1-fill.png",
       "line": "assets/sprites/shirt/turtleneck-1-line.png"
      },
      {
       "z": "shirt",
       "fill": "assets/sprites/shirt/turtleneck-2-fill.png",
       "line": "assets/sprites/shirt/turtleneck-2-line.png"
      }
     ]
    },
    {
     "id": "tank",
     "layers": [
      {
       "z": "shirt",
       "fill": "assets/sprites/shirt/tank-fill.png",
       "line": "assets/sprites/shirt/tank-line.png"
      }
     ]
    },
    {
     "id": "overalls",
     "layers": [
      {
       "z": "shirt",
       "fill": "assets/sprites/shirt/overalls-1-fill.png",
       "line": "assets/sprites/shirt/overalls-1-line.png"
      },
      {
       "z": "shirt",
       "line": "assets/sprites/shirt/overalls-2-line.png"
      }
     ]
    },
    {
     "id": "zigzag",
     "layers": [
      {
       "z": "shirt",
       "fill": "assets/sprites/shirt/zigzag-fill.png",
       "line": "assets/sprites/shirt/zigzag-line.png"
      }
     ]
    },
    {
     "id": "jacket",
     "layers": [
      {
       "z": "shirt",
       "fill": "assets/sprites/shirt/jacket-fill.png",
       "line": "assets/sprites/shirt/jacket-line.png"
      }
     ]
    },
    {
     "id": "bowtie",
     "layers": [
      {
       "z": "shirt",
       "fill": "assets/sprites/shirt/bowtie-1-fill.png",
       "line": "assets/sprites/shirt/bowtie-1-line.png"
      },
      {
       "z": "shirt",
       "fill": "assets/sprites/shirt/bowtie-2-fill.png",
       "line": "assets/sprites/shirt/bowtie-2-line.png"
      },
      {
       "z": "shirt",
       "line": "assets/sprites/shirt/bowtie-3-line.png"
      }
     ]
    }
   ],
   "defaultOption": null
  },
  {
   "id": "face",
   "label": "face",
   "palette": [
    "#e8566b",
    "#d8443a",
    "#f29bb2",
    "#b0164f",
    "#8b3a3a",
    "#7a5ac8"
   ],
   "defaultColor": "#e8566b",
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
     "id": "freckles",
     "layers": [
      {
       "z": "face",
       "line": "assets/sprites/face/freckles-line.png"
      }
     ]
    },
    {
     "id": "glasses",
     "layers": [
      {
       "z": "face",
       "line": "assets/sprites/face/glasses-line.png"
      }
     ]
    },
    {
     "id": "squares",
     "layers": [
      {
       "z": "face",
       "line": "assets/sprites/face/squares-line.png"
      }
     ]
    },
    {
     "id": "monocle",
     "layers": [
      {
       "z": "face",
       "line": "assets/sprites/face/monocle-line.png"
      }
     ]
    },
    {
     "id": "patch",
     "layers": [
      {
       "z": "face",
       "line": "assets/sprites/face/patch-line.png"
      }
     ]
    },
    {
     "id": "mole",
     "layers": [
      {
       "z": "face",
       "line": "assets/sprites/face/mole-line.png"
      }
     ]
    },
    {
     "id": "moustache",
     "layers": [
      {
       "z": "face",
       "line": "assets/sprites/face/moustache-line.png"
      }
     ]
    },
    {
     "id": "goatee",
     "layers": [
      {
       "z": "face",
       "line": "assets/sprites/face/goatee-line.png"
      }
     ]
    },
    {
     "id": "bandaid",
     "layers": [
      {
       "z": "face",
       "line": "assets/sprites/face/bandaid-line.png"
      }
     ]
    },
    {
     "id": "tears",
     "layers": [
      {
       "z": "face",
       "line": "assets/sprites/face/tears-line.png"
      }
     ]
    },
    {
     "id": "heart",
     "layers": [
      {
       "z": "face",
       "line": "assets/sprites/face/heart-line.png"
      }
     ]
    },
    {
     "id": "sweat",
     "layers": [
      {
       "z": "face",
       "line": "assets/sprites/face/sweat-line.png"
      }
     ]
    }
   ],
   "defaultOption": null
  },
  {
   "id": "hat",
   "label": "hat",
   "palette": [
    "#1f3a5f",
    "#2f6fc0",
    "#e0622b",
    "#d8443a",
    "#3c8f5a",
    "#f2c14e",
    "#e98bb5",
    "#7a5ac8",
    "#f5f1e8",
    "#2b2b2b",
    "#8b5e3c",
    "#6cc3c9"
   ],
   "defaultColor": "#2f6fc0",
   "colorFrom": null,
   "allowNone": true,
   "lineOpacity": 1,
   "options": [
    {
     "id": "wizard",
     "coversTop": true,
     "layers": [
      {
       "z": "hat",
       "fill": "assets/sprites/hat/wizard-1-fill.png",
       "line": "assets/sprites/hat/wizard-1-line.png"
      },
      {
       "z": "hat",
       "fill": "assets/sprites/hat/wizard-2-fill.png",
       "line": "assets/sprites/hat/wizard-2-line.png"
      }
     ]
    },
    {
     "id": "beanie",
     "coversTop": true,
     "layers": [
      {
       "z": "hat",
       "fill": "assets/sprites/hat/beanie-1-fill.png",
       "line": "assets/sprites/hat/beanie-1-line.png"
      },
      {
       "z": "hat",
       "fill": "assets/sprites/hat/beanie-2-fill.png",
       "line": "assets/sprites/hat/beanie-2-line.png"
      },
      {
       "z": "hat",
       "fill": "assets/sprites/hat/beanie-3-fill.png",
       "line": "assets/sprites/hat/beanie-3-line.png"
      }
     ]
    },
    {
     "id": "cap",
     "coversTop": true,
     "layers": [
      {
       "z": "hat",
       "fill": "assets/sprites/hat/cap-1-fill.png",
       "line": "assets/sprites/hat/cap-1-line.png"
      },
      {
       "z": "hat",
       "fill": "assets/sprites/hat/cap-2-fill.png",
       "line": "assets/sprites/hat/cap-2-line.png"
      }
     ]
    },
    {
     "id": "crown",
     "layers": [
      {
       "z": "hat",
       "fill": "assets/sprites/hat/crown-fill.png",
       "line": "assets/sprites/hat/crown-line.png"
      }
     ]
    },
    {
     "id": "bow",
     "layers": [
      {
       "z": "hat",
       "fill": "assets/sprites/hat/bow-1-fill.png",
       "line": "assets/sprites/hat/bow-1-line.png"
      },
      {
       "z": "hat",
       "fill": "assets/sprites/hat/bow-2-fill.png",
       "line": "assets/sprites/hat/bow-2-line.png"
      }
     ]
    },
    {
     "id": "party",
     "layers": [
      {
       "z": "hat",
       "fill": "assets/sprites/hat/party-1-fill.png",
       "line": "assets/sprites/hat/party-1-line.png"
      },
      {
       "z": "hat",
       "line": "assets/sprites/hat/party-2-line.png"
      }
     ]
    },
    {
     "id": "flower",
     "layers": [
      {
       "z": "hat",
       "fill": "assets/sprites/hat/flower-fill.png",
       "line": "assets/sprites/hat/flower-line.png"
      }
     ]
    },
    {
     "id": "tophat",
     "coversTop": true,
     "layers": [
      {
       "z": "hat",
       "fill": "assets/sprites/hat/tophat-1-fill.png",
       "line": "assets/sprites/hat/tophat-1-line.png"
      },
      {
       "z": "hat",
       "fill": "assets/sprites/hat/tophat-2-fill.png",
       "line": "assets/sprites/hat/tophat-2-line.png"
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
       "line": "assets/sprites/hat/beret-line.png"
      }
     ]
    },
    {
     "id": "chef",
     "coversTop": true,
     "layers": [
      {
       "z": "hat",
       "fill": "assets/sprites/hat/chef-1-fill.png",
       "line": "assets/sprites/hat/chef-1-line.png"
      },
      {
       "z": "hat",
       "fill": "assets/sprites/hat/chef-2-fill.png",
       "line": "assets/sprites/hat/chef-2-line.png"
      }
     ]
    },
    {
     "id": "halo",
     "layers": [
      {
       "z": "hat",
       "line": "assets/sprites/hat/halo-line.png"
      }
     ]
    },
    {
     "id": "bucket",
     "coversTop": true,
     "layers": [
      {
       "z": "hat",
       "fill": "assets/sprites/hat/bucket-1-fill.png",
       "line": "assets/sprites/hat/bucket-1-line.png"
      },
      {
       "z": "hat",
       "fill": "assets/sprites/hat/bucket-2-fill.png",
       "line": "assets/sprites/hat/bucket-2-line.png"
      }
     ]
    },
    {
     "id": "headband",
     "layers": [
      {
       "z": "hat",
       "fill": "assets/sprites/hat/headband-fill.png",
       "line": "assets/sprites/hat/headband-line.png"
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
    "#1f3a5f",
    "#2f6fc0",
    "#e0622b",
    "#d8443a",
    "#3c8f5a",
    "#f2c14e",
    "#e98bb5",
    "#7a5ac8",
    "#f5f1e8",
    "#2b2b2b",
    "#8b5e3c",
    "#6cc3c9"
   ],
   "defaultColor": "#f2c14e",
   "colorFrom": null,
   "allowNone": true,
   "lineOpacity": 1,
   "options": [
    {
     "id": "wand",
     "layers": [
      {
       "z": "item",
       "line": "assets/sprites/item/wand-1-line.png"
      },
      {
       "z": "item",
       "fill": "assets/sprites/item/wand-2-fill.png",
       "line": "assets/sprites/item/wand-2-line.png"
      }
     ]
    },
    {
     "id": "balloon",
     "layers": [
      {
       "z": "item",
       "line": "assets/sprites/item/balloon-1-line.png"
      },
      {
       "z": "item",
       "fill": "assets/sprites/item/balloon-2-fill.png",
       "line": "assets/sprites/item/balloon-2-line.png"
      }
     ]
    },
    {
     "id": "flower",
     "layers": [
      {
       "z": "item",
       "line": "assets/sprites/item/flower-1-line.png"
      },
      {
       "z": "item",
       "fill": "assets/sprites/item/flower-2-fill.png",
       "line": "assets/sprites/item/flower-2-line.png"
      }
     ]
    },
    {
     "id": "mug",
     "layers": [
      {
       "z": "item",
       "line": "assets/sprites/item/mug-1-line.png"
      },
      {
       "z": "item",
       "fill": "assets/sprites/item/mug-2-fill.png",
       "line": "assets/sprites/item/mug-2-line.png"
      },
      {
       "z": "item",
       "line": "assets/sprites/item/mug-3-line.png"
      }
     ]
    },
    {
     "id": "heart",
     "layers": [
      {
       "z": "item",
       "fill": "assets/sprites/item/heart-fill.png",
       "line": "assets/sprites/item/heart-line.png"
      }
     ]
    },
    {
     "id": "sparkles",
     "layers": [
      {
       "z": "item",
       "fill": "assets/sprites/item/sparkles-fill.png",
       "line": "assets/sprites/item/sparkles-line.png"
      }
     ]
    },
    {
     "id": "icecream",
     "layers": [
      {
       "z": "item",
       "line": "assets/sprites/item/icecream-1-line.png"
      },
      {
       "z": "item",
       "fill": "assets/sprites/item/icecream-2-fill.png",
       "line": "assets/sprites/item/icecream-2-line.png"
      }
     ]
    },
    {
     "id": "lollipop",
     "layers": [
      {
       "z": "item",
       "line": "assets/sprites/item/lollipop-1-line.png"
      },
      {
       "z": "item",
       "fill": "assets/sprites/item/lollipop-2-fill.png",
       "line": "assets/sprites/item/lollipop-2-line.png"
      }
     ]
    },
    {
     "id": "controller",
     "layers": [
      {
       "z": "item",
       "fill": "assets/sprites/item/controller-fill.png",
       "line": "assets/sprites/item/controller-line.png"
      }
     ]
    },
    {
     "id": "paintbrush",
     "layers": [
      {
       "z": "item",
       "line": "assets/sprites/item/paintbrush-1-line.png"
      },
      {
       "z": "item",
       "fill": "assets/sprites/item/paintbrush-2-fill.png",
       "line": "assets/sprites/item/paintbrush-2-line.png"
      }
     ]
    },
    {
     "id": "bubbletea",
     "layers": [
      {
       "z": "item",
       "line": "assets/sprites/item/bubbletea-1-line.png"
      },
      {
       "z": "item",
       "fill": "assets/sprites/item/bubbletea-2-fill.png",
       "line": "assets/sprites/item/bubbletea-2-line.png"
      }
     ]
    },
    {
     "id": "book",
     "layers": [
      {
       "z": "item",
       "fill": "assets/sprites/item/book-fill.png",
       "line": "assets/sprites/item/book-line.png"
      }
     ]
    }
   ],
   "defaultOption": null
  },
  {
   "id": "scene",
   "label": "scene",
   "palette": [
    "#e0622b",
    "#f29ac0",
    "#f2b134",
    "#8fb8e8",
    "#9ed39a",
    "#c7a6e8",
    "#1f3a5f",
    "#2b2b2b",
    "#6cc3c9",
    "#f5f1e8"
   ],
   "defaultColor": "#e0622b",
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
     "id": "stars",
     "layers": [
      {
       "z": "scene",
       "fill": "assets/sprites/scene/stars-fill.png",
       "line": "assets/sprites/scene/stars-line.png"
      }
     ]
    },
    {
     "id": "moon",
     "layers": [
      {
       "z": "scene",
       "fill": "assets/sprites/scene/moon-fill.png",
       "line": "assets/sprites/scene/moon-line.png"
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
       "line": "assets/sprites/scene/clouds-line.png"
      }
     ]
    }
   ],
   "defaultOption": null
  }
 ]
};
