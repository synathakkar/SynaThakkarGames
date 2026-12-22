// Ink-and-flat-colour illustration look:
//  - fills are solid, opaque colour with one soft shadow tone and barely-there brush streaks
//  - outlines are clean dark ink that swells and thins like a brush pen
//  - hair gets loose ink strands that follow the way it falls from the crown
// Everything is seeded, so a part always looks the same and nothing shimmers.
// Plain canvas calls only, so it works the same in every browser (no ctx.filter).
window.Sketch = (() => {
  'use strict';

  const REF = 1000; // sizes below are in pixels on a 1000px canvas, scaled to the target size

  // Tune the look here.
  const LOOK = {
    ink: '#231c1e',      // outline colour
    shadow: 0.17,        // how dark the shadow side of a shape is (0 = flat)
    shadowX: 20,         // shadow width on the right edge
    shadowY: 13,         // shadow width on the bottom edge
    streaks: 0.055,       // brush streaks inside the colour (0 = perfectly flat)
    strandGap: 58,       // spacing between ink strands in hair
  };

  // ---------- small helpers ----------
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function canvasOf(w, h = w) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }

  // Cache with a pixel budget, so big canvases don't pile up on phones.
  const BUDGET = 6e6;
  const cache = new Map();
  let used = 0;
  function cached(key, make) {
    let c = cache.get(key);
    if (c) { cache.delete(key); cache.set(key, c); return c; }
    c = make();
    cache.set(key, c);
    used += c.width * c.height;
    while (used > BUDGET && cache.size > 1) {
      const [k, old] = cache.entries().next().value;
      cache.delete(k);
      used -= old.width * old.height;
    }
    return c;
  }

  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
    return h >>> 0;
  }

  // ---------- colour ----------
  const rgbOf = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const hex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const A = rgbOf(a), B = rgbOf(b); return hex(A.map((v, i) => v + (B[i] - v) * t)); };
  const lum = h => { const [r, g, b] = rgbOf(h); return 0.3 * r + 0.59 * g + 0.11 * b; };
  // Shadows lean towards a warm plum rather than grey, so colours stay lively.
  const shade = (h, t = LOOK.shadow) => mix(h, '#5a2342', t);

  // A richer version of the same hue (the colour multiplied by itself).
  const deepen = h => mix(h, hex(rgbOf(h).map(v => v * v / 255)), 0.9);

  // ---------- textures ----------
  // Long, thin, slightly slanted brush streaks: a few lighter, a few darker.
  function streakTexture(size) {
    return cached('streaks|' + size, () => {
      const c = canvasOf(size), x = c.getContext('2d'), k = size / REF, r = rng(17);
      x.lineCap = 'round';
      for (let i = 0; i < 900; i++) {
        const px = r() * REF, py = r() * REF, len = 40 + r() * 130;
        x.strokeStyle = r() < 0.5 ? '#fff' : '#5a2342';
        x.globalAlpha = 0.25 + r() * 0.75;
        x.lineWidth = (1 + r() * 3.5) * k;
        x.beginPath();
        x.moveTo(px * k, py * k);
        x.lineTo((px + len * 0.38) * k, (py - len) * k);
        x.stroke();
      }
      return c;
    });
  }

  // ---------- public: processed sprites ----------
  // Called on a tinted fill: everything is painted only where the fill already is.
  function finish(ctx, sprite, size, color, scratch) {
    if (sprite.z === 'scene' || /blush/.test(sprite.src)) return;
    const k = size / REF;
    ctx.save();

    // shadow side: the shape minus itself nudged up and left
    const sh = scratch, s = sh.getContext('2d');
    s.globalCompositeOperation = 'source-over';
    s.clearRect(0, 0, size, size);
    s.drawImage(sprite.img, 0, 0, size, size);
    s.globalCompositeOperation = 'destination-out';
    // the body runs off the bottom of the picture, so it only gets a side shadow
    const cut = ['body', 'neck', 'shirt'].includes(sprite.z);
    s.drawImage(sprite.img, sprite.z === 'neck' ? 0 : -LOOK.shadowX * k, cut ? 0 : -LOOK.shadowY * k, size, size);
    s.globalCompositeOperation = 'source-in';
    s.fillStyle = shade(color);
    s.fillRect(0, 0, size, size);
    ctx.globalCompositeOperation = 'source-atop';
    // hair behind the head sits in shade all over
    if (sprite.z === 'hairBack') { ctx.fillStyle = shade(color, LOOK.shadow * 0.8); ctx.fillRect(0, 0, size, size); }
    ctx.drawImage(sh, 0, 0);

    ctx.globalAlpha = LOOK.streaks;
    ctx.drawImage(streakTexture(size), 0, 0);
    ctx.globalAlpha = 1;

    if (/^hair/.test(sprite.z) && !/curly|spiky|mohawk|braids/.test(sprite.src)) strands(ctx, size, color, hash(sprite.src));
    ctx.restore();
  }

  // Loose tapered strokes that run out from the crown and then fall straight down.
  function strands(ctx, size, color, seed) {
    const k = size / REF, r = rng(seed), gap = LOOK.strandGap;
    ctx.fillStyle = lum(color) > 75 ? mix(color, LOOK.ink, 0.72) : mix(color, '#ffffff', 0.28);
    for (let gy = 150; gy < 950; gy += gap) for (let gx = 240; gx < 780; gx += gap * 0.62) {
      if (r() < 0.45) continue;
      let x = gx + (r() - 0.5) * gap * 0.6, y = gy + (r() - 0.5) * gap;
      const n = 8, len = (45 + r() * 75) / n, w = 1.6 + r() * 1.6, pts = [];
      for (let i = 0; i <= n; i++) {
        pts.push([x, y]);
        let dx = x - 500, dy = Math.max(6, y - 195);
        const d = Math.hypot(dx, dy);
        dx = dx / d * Math.max(0, 1 - d / 260); dy = dy / d + d / 260;
        const m = Math.hypot(dx, dy);
        x += dx / m * len; y += dy / m * len;
      }
      ctx.beginPath();
      pts.forEach(([px, py], i) => ctx[i ? 'lineTo' : 'moveTo']((px - w * Math.sin(Math.PI * i / n)) * k, py * k));
      pts.reverse().forEach(([px, py], i) => ctx.lineTo((px + w * Math.sin(Math.PI * i / n)) * k, py * k));
      ctx.fill();
    }
  }

  // Outlines come ready-made (assets/ink), so there is nothing to work out while someone plays.
  // Background doodles are recoloured to a deeper tone of the background.
  function line(img, size, src, tone) {
    if (!tone) return img;
    return cached('line|' + src + '|' + size + '|' + tone, () => {
      const c = canvasOf(size), x = c.getContext('2d');
      x.drawImage(img, 0, 0, size, size);
      x.globalCompositeOperation = 'source-in';
      x.fillStyle = tone;
      x.fillRect(0, 0, size, size);
      return c;
    });
  }

  // Called on the blank background. Clean, plain paper: nothing to add.
  function paper() {}

  // ---------- public: frame strokes for the saved card ----------
  function rect(ctx, x, y, w, h, lw) {
    const rad = Math.min(28, lw * 3.5);
    ctx.save();
    ctx.strokeStyle = LOOK.ink;
    ctx.lineWidth = lw * 0.6;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, rad);
    else ctx.rect(x, y, w, h);
    ctx.stroke();
    ctx.restore();
  }

  return { finish, line, paper, rect, shade, deepen, mix, lum, LOOK };
})();
