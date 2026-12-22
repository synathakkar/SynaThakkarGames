# Swapping in your own drawings

Every part of the character is a stack of transparent PNG images. The art in
`assets/sprites/` right now is **placeholder art**. Replace those files with
your own drawings and the maker uses them automatically.

## The canvas

- Draw every sprite on the **same 1000 × 1000 px canvas** with a transparent background.
- Keep the character in the same spot in every file, so the parts line up when they're stacked.
  The easiest way: open `assets/sprites/head/round-fill.png` and `base/body-1-line.png` as
  guide layers in Procreate or Photoshop, draw your part on a new layer on top,
  then export only your layer.
- The face sits around the middle: eyes at about y = 400, nose at about 450, mouth at about 515,
  top of the head at about 225, shoulders from about 700 down.

## Two kinds of file per part

| File | What to draw | What the app does with it |
|---|---|---|
| `…-line.png` | Your ink line art, plus any fixed colours (pupils, a gold button, a white eye) | Draws it exactly as you made it |
| `…-fill.png` | The area that should change colour, painted **white** (light greys keep shading) | Recolours it with the colour the player picks, then draws your line art on top |

A part can have just a line file (for example a nose), just a fill file (for example blush),
or both (for example a hat). Make the fill extend a little under your lines so no gaps show.

## Adding, removing or renaming options

`parts.js` lists every category, its options, their files, colour palettes and
defaults. To add a new hat, for example, add another entry under the `hat`
category's `options` that points at your new files. Or just send me the
drawings and I'll wire them in.

Layer order (bottom → top) is set by `zOrder` in `parts.js`:
scene, back hair, body, neck, shirt, ears, head, eyes, nose, mouth, face extras,
front hair, hat, item.

Hair has two layers: `hairBack` (behind the head, such as long hair) and `hairFront` (fringe, over the face).

## Hats and ears

In `parts.js`, ears that sit on top of the head (cat, bear, bunny…) are marked
`"top": true`, and hats that cover the top of the head (cap, beanie, top hat…)
are marked `"coversTop": true`. When both are picked, the ears are hidden under
the hat. Keep those flags on your own drawings, or tell me which ones need them.
