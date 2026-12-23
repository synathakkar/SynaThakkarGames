// character maker · reel  (minimal style)
// A randomly made character-maker character on a flat colour, a short
// handwritten setup line, then the punch line lands together with the
// character's expression change. Every frame is a pure function of time, so
// the preview and the exported video are identical.
//
// The character is built from a coloured-pencil copy of the character maker's
// sprites (art/, drawn by the same generator in a pencil style), plus a few
// reel-only parts (art/faces.js): extra eyes, mouths and a blouse.

(() => {
  'use strict';

  const W = 1080, H = 1920, FPS = 30;
  const INK = '#1d1d1f', CREAM = '#fffaf0';
  const PARTS = window.CHARACTER_PARTS;
  const FACES = window.REEL_FACES || {};
  const CM = 'art/';                                  // coloured-pencil sprites (reel only)
  const SPR = PARTS.size;                             // sprite canvas size (1000)
  const catById = Object.fromEntries(PARTS.categories.map((c) => [c.id, c]));
  const zIndex = Object.fromEntries(PARTS.zOrder.map((z, i) => [z, i]));

  // Where the character sits: scaled up a little so the shoulders run off the
  // sides and the body is cut by the bottom edge, head just below the middle.
  const CS = 1260, CX = (W - CS) / 2, CY = H - CS;
  // Face points in sprite pixels (used by the optional doodles).
  const PTS = { eyeL: [435, 398], eyeR: [565, 398], mouth: [500, 520], top: [500, 205], sideL: [318, 420], sideR: [682, 420], hand: [790, 800] };

  const $ = (id) => document.getElementById(id);
  const canvas = $('reel');
  const ctx = canvas.getContext('2d');
  let G = ctx;

  // ---------- state ----------
  const state = {
    mood: 'shocked',
    caption: '',
    bg: '#6fb2ec',
    duration: 6,
    mode: 'story',       // 'story' = setup → punch, 'still' = all at once
    beat: 1.6,
    doodles: false,
    grid: false,
    look: null,
    seed: 1,
  };
  const myDoodles = new Map();
  let audio = null, audioCtx = null, audioDest = null;

  // ---------- helpers ----------
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const pick = (arr, r = Math.random) => arr[Math.floor(r() * arr.length)];
  const chance = (p, r = Math.random) => r() < p;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const easeOut = (x) => 1 - Math.pow(1 - x, 3);
  const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

  function hexToHsl(hex) {
    const n = parseInt(hex.slice(1), 16);
    let r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (mx + mn) / 2;
    if (mx !== mn) {
      const d = mx - mn;
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h /= 6;
    }
    return [h, s, l];
  }
  function hslToHex(h, s, l) {
    const f = (n) => {
      const k = (n + h * 12) % 12, a = s * Math.min(l, 1 - l);
      const c = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
      return Math.round(c * 255).toString(16).padStart(2, '0');
    };
    return '#' + f(0) + f(8) + f(4);
  }
  function luminance(hex) {
    const n = parseInt(hex.slice(1), 16);
    const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
      v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
  }
  const textColor = () => (luminance(state.bg) > 0.42 ? INK : CREAM);
  // The outfit: same colour family as the background, a step lighter or darker.
  function outfitFor(bg, r = Math.random) {
    const [h, s, l] = hexToHsl(bg);
    const nl = l > 0.55 ? l - 0.2 - r() * 0.08 : Math.min(0.88, l + 0.2 + r() * 0.1);
    return hslToHex((h + (r() - 0.5) * 0.04 + 1) % 1, clamp(s * (0.85 + r() * 0.2)), nl);
  }

  // ---------- grain ----------
  const grains = [0, 1, 2].map((k) => {
    const c = document.createElement('canvas');
    c.width = 360; c.height = 640;
    const g = c.getContext('2d');
    const d = g.createImageData(c.width, c.height);
    const r = rng(99 + k);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = 150 + r() * 105;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
      d.data[i + 3] = 255;
    }
    g.putImageData(d, 0, 0);
    return c;
  });

  // ---------- the character (character-maker sprites) ----------
  const SKIN = ['#f6d0b1', '#eab08c', '#c98b62', '#9a6240', '#6b4029'];
  const HAIR = ['#2b1b12', '#4a2e1d', '#7a4a2a', '#b5652b', '#e8c070', '#d9542f', '#1d1d1f'];
  const HAIR_FUN = ['#f29ac0', '#8fb8e8', '#c7a6e8'];
  const ACCENT = ['#ffffff', '#f2d06b', '#e8566b', '#2f6fc0', '#1d1d1f', '#9ed39a', '#f29ac0'];
  const HATS = ['beanie', 'cap', 'beret', 'bucket', 'headband', 'flower', 'bow'];
  const NOSES = ['button', 'line', 'hook'];
  const optIds = (id) => catById[id].options.map((o) => o.id);
  // the tank top showed broad bare shoulders: the reel uses its own blouse instead
  const SHIRTS = () => optIds('shirt').filter((id) => id !== 'tank').concat(FACES.shirt && FACES.shirt.blouse ? ['blouse'] : []);

  function randomLook(r = Math.random) {
    const hairOpts = optIds('hair');
    return {
      head: { option: pick(optIds('head'), r), color: pick(SKIN, r) },
      ears: { option: chance(0.9, r) ? 'round' : null },
      nose: { option: pick(NOSES, r) },
      hair: { option: chance(0.94, r) ? pick(hairOpts, r) : null, color: chance(0.15, r) ? pick(HAIR_FUN, r) : pick(HAIR, r) },
      shirt: { option: pick(SHIRTS(), r), shade: r() },
      face: { option: chance(0.3, r) ? pick(['freckles', 'glasses', 'mole', 'freckles'], r) : null, color: '#e8566b' },
      hat: { option: chance(0.28, r) ? pick(HATS, r) : null, color: pick(ACCENT, r) },
      accent: pick(ACCENT, r),
    };
  }

  // Build the sprite layers for a look + expression. `face` = {eyes, mouth, face}
  function layersFor(look, face) {
    const mood = MOODS[state.mood];
    const wear = mood.wear || {};
    const sel = {
      head: look.head, ears: look.ears, nose: look.nose, hair: look.hair,
      shirt: { option: wear.shirt || look.shirt.option, color: outfitFor(state.bg, rng(Math.floor(look.shirt.shade * 1e6))) },
      hat: wear.hat ? { option: wear.hat, color: look.hat.color === '#ffffff' ? '#f2d06b' : look.hat.color } : look.hat,
      item: wear.item ? { option: wear.item, color: look.accent } : { option: null },
      eyes: { option: face.eyes, color: '#3a7bd5' },
      mouth: { option: face.mouth, color: '#e8566b' },
      face: face.face ? { option: face.face, color: face.face === 'blush' ? '#f08a8a' : '#8fd3ff' } : look.face,
    };
    const out = [];
    let order = 0;
    const push = (layers, color, opacity, dy, prefix) =>
      layers.forEach((l) => out.push({ z: l.z, fill: l.fill && prefix + l.fill, line: l.line && prefix + l.line, color, opacity, dy, order: order++ }));
    push(PARTS.base.layers, look.head.color, 1, 0, CM);
    const headOpt = catById.head.options.find((o) => o.id === look.head.option);
    const hatOpt = sel.hat.option && catById.hat.options.find((o) => o.id === sel.hat.option);
    for (const c of PARTS.categories) {
      const s = sel[c.id];
      if (!s || !s.option) continue;
      const extra = FACES[c.id] && FACES[c.id][s.option];
      if (extra) { push(extra, s.color || '#ffffff', 1, 0, CM); continue; }
      const opt = c.options.find((o) => o.id === s.option);
      if (!opt) continue;
      if (opt.top && hatOpt && hatOpt.coversTop) continue;
      const color = c.colorFrom ? sel[c.colorFrom].color : s.color;
      push(opt.layers, color || '#ffffff', c.lineOpacity || 1, c.id === 'hat' ? (headOpt && headOpt.hatY) || 0 : 0, CM);
    }
    return out.sort((a, b) => (zIndex[a.z] - zIndex[b.z]) || (a.order - b.order));
  }

  const imgCache = new Map();
  function loadImg(src) {
    if (!imgCache.has(src)) {
      imgCache.set(src, new Promise((res) => {
        const img = new Image();
        img.onload = () => res(img);
        img.onerror = () => { console.warn('missing sprite', src); res(null); };
        img.src = src;
      }));
    }
    return imgCache.get(src);
  }
  function tint(img, color) {
    const c = document.createElement('canvas');
    c.width = c.height = SPR;
    const x = c.getContext('2d');
    x.drawImage(img, 0, 0, SPR, SPR);
    x.globalCompositeOperation = 'multiply';
    x.fillStyle = color;
    x.fillRect(0, 0, SPR, SPR);
    x.globalCompositeOperation = 'destination-in';
    x.drawImage(img, 0, 0, SPR, SPR);
    return c;
  }
  // Coloured-pencil look: outlines of skin, hair and clothes become a deep shade of
  // that part's own colour (face features keep the brown pencil).
  const INKED = new Set(['body', 'neck', 'shirt', 'ears', 'head', 'hairBack', 'hairFront', 'hat']);
  function inkTint(img, col) {
    const c = document.createElement('canvas');
    c.width = c.height = SPR;
    const x = c.getContext('2d');
    x.drawImage(img, 0, 0);
    x.globalCompositeOperation = 'source-atop';
    x.globalAlpha = 0.85;
    x.fillStyle = col;
    x.fillRect(0, 0, SPR, SPR);
    return c;
  }
  async function composeCharacter(layers) {
    layers.forEach((l) => {
      if (INKED.has(l.z) && l.color && l.color !== '#ffffff') {
        const [h, s, lt] = hexToHsl(l.color);
        l.ink = hslToHex(h, Math.min(1, s * 1.1), Math.max(0.1, lt * 0.42));
      }
    });
    const c = document.createElement('canvas');
    c.width = c.height = SPR;
    const g = c.getContext('2d');
    const imgs = await Promise.all(layers.map((l) => Promise.all([l.fill ? loadImg(l.fill) : null, l.line ? loadImg(l.line) : null])));
    layers.forEach((l, i) => {
      const [fi, li] = imgs[i];
      if (fi) g.drawImage(tint(fi, l.color), 0, l.dy);
      if (li) { g.globalAlpha = l.opacity; g.drawImage(l.ink ? inkTint(li, l.ink) : li, 0, l.dy); g.globalAlpha = 1; }
    });
    return c;
  }

  // Four pictures per reel: neutral, neutral blinking, mood, mood blinking.
  const pics = { neutral: null, neutralBlink: null, mood: null, moodBlink: null, token: 0 };
  const NEUTRAL = { eyes: 'shine', mouth: 'flat' };
  const BLINKS = { shine: 'sleepy', dots: 'sleepy', big: 'sleepy', side: 'meh' };
  async function rebuildCharacter() {
    const token = ++pics.token;
    const moodFace = MOODS[state.mood].face;
    const faces = {
      neutral: NEUTRAL,
      neutralBlink: { ...NEUTRAL, eyes: 'sleepy' },
      mood: moodFace,
      moodBlink: BLINKS[moodFace.eyes] ? { ...moodFace, eyes: BLINKS[moodFace.eyes] } : null,
    };
    const built = {};
    await Promise.all(Object.entries(faces).map(async ([k, f]) => { built[k] = f ? await composeCharacter(layersFor(state.look, f)) : null; }));
    if (token !== pics.token) return;
    Object.assign(pics, built);
  }

  // ---------- caption ----------
  // "setup / *punch*" → blocks of lines. Starred runs are big, on their own line.
  const capCache = { key: '', val: null };
  const SMALL = 54, BIG = 112;
  function captionLayout() {
    const key = state.caption;
    if (capCache.key === key) return capCache.val;
    const parts = state.caption.split('/').map((s) => s.trim()).filter(Boolean);
    const twoBeat = parts.length > 1;
    const blocks = [];
    parts.slice(0, 2).forEach((part, pi) => {
      part.toUpperCase().split(/(\*[^*]+\*)/).forEach((seg) => {
        if (!seg.trim()) return;
        const big = /^\*.*\*$/.test(seg);
        const text = big ? seg.slice(1, -1).trim() : seg.trim();
        if (!text) return;
        let size = big ? BIG : SMALL;
        const maxW = big ? 940 : 760;
        let lines;
        do {
          G.font = `700 ${size}px Gaegu, "Comic Sans MS", cursive`;
          lines = [];
          let line = '';
          for (const w of text.split(/\s+/)) {
            const test = line ? line + ' ' + w : w;
            if (line && G.measureText(test).width > maxW) { lines.push(line); line = w; } else line = test;
          }
          if (line) lines.push(line);
          if (lines.length <= (big ? 2 : 3) || size < 40) break;
          size -= 6;
        } while (true);
        lines.forEach((l) => blocks.push({ text: l, size, part: twoBeat ? pi : 0 }));
      });
    });
    // stack lines from the top
    let y = 300;
    let prevPart = 0;
    for (const b of blocks) {
      if (b.part !== prevPart) y += 22;
      prevPart = b.part;
      b.y = y + b.size * 0.82;
      y += b.size * (b.size >= BIG * 0.8 ? 1.02 : 1.32);
    }
    const val = { blocks, twoBeat, bottom: y };
    capCache.key = key; capCache.val = val;
    return val;
  }

  // ---------- one frame ----------
  function render(t, target = ctx) {
    const prev = G;
    G = target;
    target.save();
    try { renderFrame(Math.max(0, t)); }
    catch (e) { console.error(e); }
    finally {
      target.restore();
      target.setTransform(1, 0, 0, 1, 0, 0);
      target.globalAlpha = 1;
      target.globalCompositeOperation = 'source-over';
      G = prev;
    }
  }
  const beatTime = () => (state.mode === 'story' ? state.beat : 0);

  function renderFrame(t) {
    const beat = beatTime();
    const landed = t >= beat;
    G.fillStyle = state.bg;
    G.fillRect(0, 0, W, H);

    // caption: setup cuts in at 0.25s, the punch cuts in on the beat
    const cap = captionLayout();
    G.fillStyle = textColor();
    G.textAlign = 'center';
    for (const b of cap.blocks) {
      const at = b.part === 1 ? beat : Math.min(0.25, beat);
      const a = clamp((t - at) / 0.12);
      if (a <= 0) continue;
      G.globalAlpha = a;
      G.font = `700 ${b.size}px Gaegu, "Comic Sans MS", cursive`;
      if ('letterSpacing' in G) G.letterSpacing = b.size >= BIG * 0.8 ? '2px' : '4px';
      G.fillText(b.text, W / 2, b.y);
    }
    G.globalAlpha = 1;
    if ('letterSpacing' in G) G.letterSpacing = '0px';

    // character: neutral face for the setup, the mood face on the beat
    const blinkCycle = (t + 0.7) % 3.4;
    const blinking = blinkCycle > 3.25;
    let pic = landed ? (blinking && pics.moodBlink) || pics.mood : (blinking && pics.neutralBlink) || pics.neutral;
    if (pic) {
      const since = t - beat;
      let dx = 0, sy = 1 + 0.006 * Math.sin((t / 3) * Math.PI * 2);   // slow breathing
      if (landed && state.mood === 'freezing') dx = Math.sin(t * 70) * 2.5;
      if (landed && state.mood === 'furious') dx = Math.sin(t * 55) * (since < 0.3 ? 5 : 1.5);
      G.save();
      G.translate(W / 2 + dx, H);
      G.scale(1, sy);
      G.translate(-W / 2, -H);
      G.drawImage(pic, CX, CY, CS, CS);
      if (state.doodles && landed) drawDoodles(MOODS[state.mood].doodles, t, beat, cap.bottom);
      G.restore();
    }

    // light paper grain
    G.save();
    G.globalAlpha = 0.07;
    G.globalCompositeOperation = 'multiply';
    G.drawImage(grains[Math.floor(t * 6) % 3], 0, 0, W, H);
    G.restore();
  }

  // ---------- optional doodles (extras) ----------
  let jr = rng(1);
  const wob = (n) => (jr() - 0.5) * n;
  function tracePath(q, closed) {
    G.beginPath();
    G.moveTo(q[0][0], q[0][1]);
    for (let i = 1; i < q.length - 1; i++) G.quadraticCurveTo(q[i][0], q[i][1], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2);
    G.lineTo(q[q.length - 1][0], q[q.length - 1][1]);
    if (closed) G.closePath();
  }
  function sketch(pts, { closed = false, fill = null, line = 6, jitter = 2, color = INK, prog = 1, passes = 2 } = {}) {
    if (prog <= 0) return;
    const fa = line ? clamp((prog - 0.55) / 0.45) : 1;
    if (fill && fa > 0) { G.save(); G.globalAlpha *= fa; tracePath(pts, true); G.fillStyle = fill; G.fill(); G.restore(); }
    if (!line) return;
    let src = closed ? [...pts, pts[0]] : pts;
    if (prog < 1) src = src.slice(0, Math.max(2, Math.ceil(src.length * prog)));
    G.strokeStyle = color; G.lineCap = 'round'; G.lineJoin = 'round';
    for (let p = 0; p < passes; p++) {
      G.lineWidth = line * (p ? 0.5 : 1);
      tracePath(src.map(([x, y]) => [x + wob(jitter), y + wob(jitter)]), false);
      G.stroke();
    }
  }
  const circlePts = (cx, cy, rx, ry = rx, n = 16) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
  const dropPts = (s) => [[0, -s * 1.6], [s * 0.55, -s * 0.6], [s, s * 0.1], [s * 0.8, s * 0.75], [0, s], [-s * 0.8, s * 0.75], [-s, s * 0.1], [-s * 0.55, -s * 0.6]];
  const heartPts = (s) => Array.from({ length: 24 }, (_, i) => { const t = (i / 24) * Math.PI * 2; return [16 * Math.pow(Math.sin(t), 3) * s / 16, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * s / 16]; });
  const starPts = (s) => { const k = s * 0.28; return [[0, -s], [k, -k], [s, 0], [k, k], [0, s], [-k, k], [-s, 0], [-k, -k]]; };
  const cloudPts = (s) => Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * Math.PI * 2, b = 1 + 0.18 * Math.abs(Math.sin((i / 4) * Math.PI)); return [Math.cos(a) * s * b, Math.sin(a) * s * 0.78 * b]; });
  const wave = (x0, x1, y, amp, n = 4) => Array.from({ length: n * 2 + 1 }, (_, i) => [x0 + (x1 - x0) * i / (n * 2), y + (i % 2 ? (i % 4 === 1 ? -amp : amp) : 0) * 0.5]);

  function doodle(kind, x, y, s, { prog = 1, rot = 0, flip = 1, alpha = 1, t = 0 } = {}) {
    if (prog <= 0 || alpha <= 0) return;
    G.save();
    G.globalAlpha *= Math.min(1, alpha);
    G.translate(x, y); G.rotate(rot); G.scale(flip, 1);
    const mine = myDoodles.get(kind);
    if (mine) {
      const k = (2.2 * s) / Math.max(mine.naturalWidth, mine.naturalHeight);
      const w = mine.naturalWidth * k, h = mine.naturalHeight * k;
      G.beginPath(); G.rect(-w / 2, -h / 2, w * easeOut(prog), h); G.clip();
      G.drawImage(mine, -w / 2, -h / 2, w, h);
      G.restore();
      return;
    }
    const tc = textColor(), lw = Math.max(4, s * 0.1);
    switch (kind) {
      case 'steam': sketch(cloudPts(s), { closed: true, fill: '#fff', line: lw, prog }); break;
      case 'anger': for (const [qx, qy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) sketch([[qx * s * 0.25, qy * s], [qx * s * 0.3, qy * s * 0.3], [qx * s, qy * s * 0.25]], { line: s * 0.2, color: '#d62d20', jitter: 1.5, prog }); break;
      case 'tear': sketch(dropPts(s), { closed: true, fill: '#8fd3ff', line: lw, prog, jitter: 1.5 }); break;
      case 'sweat': sketch(dropPts(s), { closed: true, fill: '#a8defa', line: lw, prog, jitter: 1.5 }); break;
      case 'heart': sketch(heartPts(s), { closed: true, fill: '#ff6b8b', line: lw, prog }); break;
      case 'sparkle': sketch(starPts(s), { closed: true, fill: '#ffd84a', line: lw, prog, jitter: 1.5 }); break;
      case 'z': sketch([[-s, -s], [s, -s], [-s, s], [s, s]], { line: s * 0.26, color: tc, prog }); break;
      case 'snowflake':
        for (let a = 0; a < 3; a++) {
          const an = a * Math.PI / 3, c = Math.cos(an) * s, d = Math.sin(an) * s;
          sketch([[-c, -d], [c, d]], { line: s * 0.3, color: INK, jitter: 1.5, prog, passes: 1 });
          sketch([[-c, -d], [c, d]], { line: s * 0.15, color: '#fff', jitter: 0.5, prog, passes: 1 });
        }
        break;
      case 'shiver': for (let k = -1; k <= 1; k++) sketch(wave(-s, s, k * s * 0.55, s * 0.4), { line: s * 0.14, color: tc, jitter: 1.5, prog, passes: 1 }); break;
      case 'bang':
        sketch([[0, -s], [-s * 0.05, s * 0.35]], { line: s * 0.26, color: tc, prog });
        if (prog > 0.7) sketch(circlePts(-s * 0.06, s * 0.78, s * 0.13), { closed: true, fill: tc, line: 0 });
        break;
      case 'shock': case 'glance':
        for (const a of [-0.55, 0, 0.55]) sketch([[-Math.cos(a) * s * 0.25, Math.sin(a) * s * 0.25], [-Math.cos(a) * s, Math.sin(a) * s]], { line: s * 0.16, color: tc, jitter: 1.5, prog, passes: 1 });
        break;
      case 'dots': { const n = Math.ceil(prog * 3); for (let k = 0; k < n; k++) sketch(circlePts((k - 1) * s * 1.25, 0, s * 0.38, s * 0.38, 10), { closed: true, fill: tc, line: 0 }); break; }
      case 'mugsteam':
        for (const sx of [-0.35, 0.35]) {
          const pts = Array.from({ length: 7 }, (_, i) => [sx * s + Math.sin(i * 1.3 + t * 3 + sx * 4) * s * 0.18, s - i * s / 3]);
          sketch(pts, { line: s * 0.22, color: INK, jitter: 1, prog, passes: 1 });
          sketch(pts, { line: s * 0.11, color: '#fff', jitter: 0.5, prog, passes: 1 });
        }
        break;
      case 'coin':
        sketch(circlePts(0, 0, s, s), { closed: true, fill: '#f5c542', line: lw, prog, jitter: 1.5 });
        if (prog > 0.8) sketch(circlePts(0, 0, s * 0.55, s * 0.55, 12), { closed: true, line: lw * 0.6, jitter: 1, passes: 1 });
        break;
    }
    G.restore();
  }

  function drawDoodles(set, t, beat, capBottom) {
    if (!set || set === 'none') return;
    jr = rng(state.seed * 1000 + Math.floor(t * 8));
    const P = {};
    for (const k in PTS) P[k] = [CX + PTS[k][0] * CS / SPR, CY + PTS[k][1] * CS / SPR];
    const u = 210;
    const start = beat + 0.1;
    const on = (d) => clamp((t - start - d) / 0.35);
    const since = (d) => t - start - d;
    const loop = (d, period, off = 0) => { const s = since(d); return s < 0 ? -1 : ((s / period + off) % 1); };
    const fadeIn = (d) => clamp(since(d) / 0.3);
    const lim = (y) => Math.max(y, capBottom + 40);
    switch (set) {
      case 'steam':
        for (const side of [-1, 1]) {
          const b = side < 0 ? P.sideL : P.sideR;
          for (const off of [0, 0.5]) {
            const p = loop(0, 1.3, off); if (p < 0) continue;
            doodle('steam', b[0] + side * (0.15 * u + p * 0.5 * u), lim(b[1] - 0.3 * u - p * 0.5 * u), u * (0.16 + 0.14 * p), { alpha: fadeIn(0) * Math.sin(Math.PI * p) * 1.4 });
          }
        }
        doodle('anger', P.sideR[0] - 0.05 * u, lim(P.top[1] + 0.25 * u), u * 0.17, { prog: on(0.2) });
        break;
      case 'snow':
        for (const side of [-1, 1]) doodle('shiver', (side < 0 ? P.sideL : P.sideR)[0] + side * 0.35 * u, P.sideL[1] + 0.9 * u, u * 0.24, { prog: on(0) });
        [[-1.1, 0.0, 0.18], [1.2, -0.15, 0.22], [1.45, 0.7, 0.14]].forEach(([ox, oy, s], i) =>
          doodle('snowflake', P.top[0] + ox * u, lim(P.top[1] + oy * u + Math.sin(t * 1.6 + i) * 8), u * s, { prog: on(0.2 + i * 0.1), rot: t * 0.6 + i }));
        break;
      case 'tears':
        for (const side of [-1, 1]) {
          const e = side < 0 ? P.eyeL : P.eyeR;
          for (const off of [0, 1 / 3, 2 / 3]) {
            const p = loop(0, 1.1, off); if (p < 0) continue;
            doodle('tear', e[0] + side * (0.25 * u + p * 0.3 * u), e[1] + p * p * 1.4 * u, u * 0.09, { alpha: fadeIn(0) * (p < 0.8 ? 1 : (1 - p) / 0.2) });
          }
        }
        break;
      case 'sideeye':
        doodle('glance', P.eyeR[0] + 0.55 * u, P.eyeR[1], u * 0.22, { prog: on(0), flip: -1 });
        doodle('dots', P.sideR[0] + 0.3 * u, lim(P.top[1] + 0.1 * u), u * 0.1, { prog: clamp(since(0.3) / 0.9) });
        break;
      case 'zzz':
        for (const off of [0, 1 / 3, 2 / 3]) {
          const p = loop(0, 2.4, off); if (p < 0) continue;
          doodle('z', P.sideR[0] + p * 0.8 * u, lim(P.top[1] + 0.2 * u - p * 0.9 * u), u * (0.08 + p * 0.12), { alpha: fadeIn(0) * Math.sin(Math.PI * p) * 1.5, rot: -0.15 });
        }
        doodle('mugsteam', P.hand[0], P.hand[1] - 0.45 * u, u * 0.22, { prog: on(0.2), t });
        break;
      case 'hearts':
        [[-1.15, 0.3], [1.2, 0.05], [1.0, 0.9]].forEach(([ox, oy], i) => {
          const p = loop(0.1 * i, 2.2, i / 3); if (p < 0) return;
          doodle('heart', P.top[0] + ox * u, lim(P.top[1] + oy * u - p * 0.5 * u), u * 0.15, { alpha: fadeIn(0.1 * i) * Math.min(1, Math.sin(Math.PI * p) * 1.6), rot: (i - 1) * 0.2 });
        });
        break;
      case 'shock':
        for (const side of [-1, 1]) {
          doodle('bang', P.top[0] + side * 0.55 * u, lim(P.top[1] - 0.2 * u), u * 0.26, { prog: on(side < 0 ? 0 : 0.1), rot: side * 0.25 });
          doodle('shock', (side < 0 ? P.sideL : P.sideR)[0] + side * 0.2 * u, P.eyeL[1], u * 0.24, { prog: on(0.2), flip: side < 0 ? 1 : -1 });
        }
        break;
      case 'sparkle':
        [[P.sideR[0] + 0.25 * u, P.top[1] + 0.2 * u, 0.2], [P.sideL[0] - 0.25 * u, P.top[1] + 0.5 * u, 0.15], [P.sideR[0] + 0.45 * u, P.eyeR[1] + 0.6 * u, 0.12]]
          .forEach(([x, y, s], i) => doodle('sparkle', x, lim(y), u * s * (0.7 + 0.3 * Math.abs(Math.sin(t * 2.2 + i * 1.7))), { prog: on(i * 0.15) }));
        break;
      case 'sweat':
        doodle('sweat', P.sideR[0] - 0.05 * u, P.top[1] + 0.45 * u + ((Math.max(0, since(0)) * 0.3) % 1) * 0.15 * u, u * 0.12, { prog: on(0) });
        doodle('sweat', P.sideL[0] + 0.05 * u, lim(P.top[1] + 0.25 * u), u * 0.08, { prog: on(0.2), rot: -0.3 });
        break;
      case 'coins':
        [-1, 0, 1].forEach((k, i) => {
          const p = loop(0.05 * i, 1.5, i / 3); if (p < 0) return;
          doodle('coin', P.mouth[0] + k * 0.9 * u, P.mouth[1] + 0.9 * u + p * p * 1.6 * u, u * 0.1, { alpha: fadeIn(0) * (p < 0.85 ? 1 : (1 - p) / 0.15) });
        });
        break;
      case 'dots':
        doodle('dots', P.sideR[0] + 0.3 * u, lim(P.top[1] + 0.2 * u), u * 0.1, { prog: clamp(since(0.2) / 0.9) });
        break;
    }
  }

  // ---------- preview extras ----------
  function drawGridOverlay() {
    const top = (H - W * 4 / 3) / 2;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.5)';
    ctx.fillRect(0, 0, W, top);
    ctx.fillRect(0, H - top, W, top);
    ctx.setLineDash([24, 18]); ctx.lineWidth = 6; ctx.strokeStyle = '#fff';
    ctx.strokeRect(3, top, W - 6, H - 2 * top);
    ctx.font = '700 46px Gaegu, cursive'; ctx.fillStyle = '#fff'; ctx.textAlign = 'left';
    ctx.fillText('what shows in your grid', 40, top - 30);
    ctx.restore();
  }

  // ---------- playback ----------
  let playStart = performance.now(), exporting = false, audioPreview = false;
  function loop(now) {
    if (!exporting) {
      let t = Math.max(0, (now - playStart) / 1000);
      if (t > state.duration + 0.8) { playStart = now; t = 0; if (audio && audioPreview) startAudio(); }
      render(Math.min(t, state.duration));
      if (state.grid) drawGridOverlay();
    }
    requestAnimationFrame(loop);
  }
  function replay() { playStart = performance.now(); if (audio) { audioPreview = true; startAudio(); } }

  // ---------- audio ----------
  function ensureAudioGraph() {
    if (!audio) return;
    if (!audioCtx) { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); audioDest = audioCtx.createMediaStreamDestination(); }
    if (!audio.node) { audio.node = audioCtx.createMediaElementSource(audio.el); audio.node.connect(audioDest); audio.node.connect(audioCtx.destination); }
  }
  function startAudio() {
    if (!audio) return;
    ensureAudioGraph();
    audioCtx.resume();
    audio.el.currentTime = Math.max(0, parseFloat($('audioStart').value) || 0);
    audio.el.play().catch(() => {});
    clearTimeout(audio.stopTimer);
    audio.stopTimer = setTimeout(() => audio.el.pause(), state.duration * 1000);
  }

  // ---------- export ----------
  function pickMime() {
    const types = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
    return types.find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || '';
  }
  async function exportVideo() {
    if (exporting) return;
    if (!window.MediaRecorder || !canvas.captureStream) { $('status').textContent = 'this browser can\'t record video. try chrome, edge or safari.'; return; }
    exporting = true;
    const btn = $('export');
    btn.disabled = true; $('download').hidden = true; $('result').hidden = true;
    const stream = canvas.captureStream(FPS);
    if (audio) { ensureAudioGraph(); await audioCtx.resume(); audioDest.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr)); }
    const mime = pickMime();
    const rec = new MediaRecorder(stream, { mimeType: mime || undefined, videoBitsPerSecond: 10_000_000 });
    const chunks = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    const done = new Promise((res) => (rec.onstop = res));
    render(0);
    rec.start(250);
    if (audio) startAudio();
    const t0 = performance.now();
    await new Promise((resolve) => {
      function step(now) {
        const t = Math.max(0, (now - t0) / 1000);
        render(Math.min(t, state.duration));
        $('status').textContent = `recording… ${Math.min(100, Math.round((t / state.duration) * 100))}% (keep this tab open)`;
        if (t < state.duration + 0.15) requestAnimationFrame(step); else resolve();
      }
      requestAnimationFrame(step);
    });
    rec.stop();
    await done;
    stream.getVideoTracks().forEach((tr) => tr.stop());
    if (audio) audio.el.pause();
    const type = (rec.mimeType || mime || 'video/webm').split(';')[0];
    const blob = new Blob(chunks, { type });
    const ext = type.includes('mp4') ? 'mp4' : 'webm';
    const url = URL.createObjectURL(blob);
    const a = $('download');
    a.href = url; a.download = `reel-${state.mood}-${new Date().toISOString().slice(0, 10)}.${ext}`; a.hidden = false;
    const v = $('result'); v.src = url; v.hidden = false;
    $('status').textContent = ext === 'mp4' ? `done! ${(blob.size / 1e6).toFixed(1)} MB mp4, ready for instagram.` : 'done! saved as .webm (this browser can\'t make mp4). safari or chrome make mp4 directly.';
    btn.disabled = false;
    exporting = false;
    playStart = performance.now();
  }
  function savePng() {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    render(state.duration - 0.3, c.getContext('2d'));
    c.toBlob((b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `reel-${state.mood}.png`; a.click(); }, 'image/png');
  }

  // ---------- UI ----------
  const plain = (s) => s.replace(/\*/g, '').replace(/\s*\/\s*/g, ' … ');
  function newCaption(r = Math.random) {
    const caps = MOODS[state.mood].captions.filter((c) => c !== state.caption);
    state.caption = pick(caps, r);
    $('caption').value = state.caption;
    updatePost();
  }
  function updatePost() {
    const m = MOODS[state.mood];
    $('post').value = `${plain(state.caption)}\n\n${m.post}\n.\n.\n${m.tags.join(' ')} #reels #moodreel`;
  }
  function chipRow(box, items, current, onPick) {
    box.innerHTML = '';
    for (const [value, label] of items) {
      const b = document.createElement('button');
      b.className = 'chip'; b.type = 'button'; b.textContent = label;
      b.setAttribute('aria-pressed', String(value === current));
      b.onclick = () => onPick(value);
      box.appendChild(b);
    }
  }
  function buildAll() {
    chipRow($('moods'), Object.entries(MOODS).map(([k, m]) => [k, `${m.emoji} ${m.label}`]), state.mood, (k) => setMood(k, true));
    const box = $('bgs');
    box.innerHTML = '';
    for (const col of ALL_BGS) {
      const b = document.createElement('button');
      b.className = 'swatch'; b.type = 'button'; b.style.background = col;
      b.setAttribute('aria-label', `background ${col}`);
      b.setAttribute('aria-pressed', String(col === state.bg));
      b.onclick = () => { state.bg = col; buildAll(); rebuildCharacter(); replay(); };
      box.appendChild(b);
    }
    chipRow($('modes'), [['story', 'setup → punch'], ['still', 'all at once']], state.mode, (v) => { state.mode = v; buildAll(); replay(); });
    chipRow($('lengths'), [[5, '5 s'], [6, '6 s'], [8, '8 s'], [10, '10 s']], state.duration, (v) => { state.duration = v; buildAll(); replay(); });
    $('beatRow').style.opacity = state.mode === 'story' ? 1 : 0.5;
  }

  function setMood(k, fresh, r = Math.random) {
    state.mood = k;
    if (fresh) {
      state.bg = pick(MOODS[k].bgs, r);
      state.seed = Math.floor(r() * 1e6);
      newCaption(r);
    }
    buildAll();
    rebuildCharacter();
    replay();
  }
  function newLook(r = Math.random) { state.look = randomLook(r); rebuildCharacter(); replay(); }
  function randomise() {
    const keys = Object.keys(MOODS).filter((k) => k !== state.mood);
    state.look = randomLook();
    setMood(pick(keys), true);
  }
  function today() {
    const day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
    const keys = Object.keys(MOODS);
    const r = rng(day);
    state.look = randomLook(r);
    setMood(keys[day % keys.length], true, r);
  }

  // ---------- your doodles (saved in this browser) ----------
  function db() {
    return new Promise((res, rej) => {
      const q = indexedDB.open('reel-maker', 2);
      q.onupgradeneeded = () => {
        if (!q.result.objectStoreNames.contains('chars')) q.result.createObjectStore('chars', { keyPath: 'id' });
        if (!q.result.objectStoreNames.contains('doodles')) q.result.createObjectStore('doodles', { keyPath: 'id' });
      };
      q.onsuccess = () => res(q.result);
      q.onerror = () => rej(q.error);
    });
  }
  async function dbAll(store) {
    try { const d = await db(); return await new Promise((res) => { const q = d.transaction(store).objectStore(store).getAll(); q.onsuccess = () => res(q.result || []); q.onerror = () => res([]); }); }
    catch { return []; }
  }
  async function dbDo(store, fn) {
    const d = await db();
    return new Promise((res, rej) => { const tx = d.transaction(store, 'readwrite'); fn(tx.objectStore(store)); tx.oncomplete = res; tx.onerror = () => rej(tx.error); });
  }
  const imgFrom = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });

  // cut a drawing out of its white paper and trim it
  function cutOut(img) {
    const scale = Math.min(1, 600 / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * scale), h = Math.round(img.naturalHeight * scale);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0, w, h);
    const id = g.getImageData(0, 0, w, h), d = id.data;
    const white = new Uint8Array(w * h), bg = new Uint8Array(w * h), stack = [];
    for (let i = 0; i < w * h; i++) { const r = d[i * 4], gg = d[i * 4 + 1], b = d[i * 4 + 2]; const mn = Math.min(r, gg, b), mx = Math.max(r, gg, b); if (d[i * 4 + 3] < 20 || (mn > 228 && mx - mn < 24)) white[i] = 1; }
    const push = (x, y) => { const i = y * w + x; if (white[i] && !bg[i]) { bg[i] = 1; stack.push(i); } };
    for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
    for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
    while (stack.length) { const i = stack.pop(), x = i % w, y = (i / w) | 0; if (x > 0) push(x - 1, y); if (x < w - 1) push(x + 1, y); if (y > 0) push(x, y - 1); if (y < h - 1) push(x, y + 1); }
    let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let i = 0; i < w * h; i++) { if (bg[i]) { d[i * 4 + 3] = 0; continue; } const x = i % w, y = (i / w) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    g.putImageData(id, 0, 0);
    if (x1 < x0) { x0 = 0; y0 = 0; x1 = w - 1; y1 = h - 1; }
    const out = document.createElement('canvas'); out.width = x1 - x0 + 1; out.height = y1 - y0 + 1;
    out.getContext('2d').drawImage(c, -x0, -y0);
    return new Promise((res) => out.toBlob(res, 'image/png'));
  }
  function buildDoodles() {
    const box = $('doodles');
    box.innerHTML = '';
    for (const [kind, label] of DOODLES) {
      const cell = document.createElement('div');
      cell.className = 'doodle';
      const cv = document.createElement('canvas');
      cv.width = cv.height = 120;
      const g = cv.getContext('2d');
      g.fillStyle = '#6fb2ec'; g.fillRect(0, 0, 120, 120);
      const prevG = G, prevBg = state.bg;
      G = g; state.bg = '#6fb2ec'; jr = rng(5);
      try { doodle(kind, 60, 60, kind === 'dots' ? 12 : 36, { t: 0.3 }); } finally { G = prevG; state.bg = prevBg; }
      const name = document.createElement('span'); name.textContent = label;
      cell.append(cv, name);
      const row = document.createElement('div'); row.className = 'drow';
      const mine = myDoodles.has(kind);
      const up = document.createElement('label');
      up.className = 'btn tiny file';
      up.innerHTML = `${mine ? '↻ replace' : '+ mine'}<input type="file" accept="image/*">`;
      up.querySelector('input').onchange = async (e) => {
        const f = e.target.files[0]; e.target.value = '';
        if (!f) return;
        try {
          const blob = await cutOut(await imgFrom(URL.createObjectURL(f)));
          await dbDo('doodles', (s) => s.put({ id: kind, blob }));
          myDoodles.set(kind, await imgFrom(URL.createObjectURL(blob)));
          buildDoodles(); replay();
        } catch { $('status').textContent = 'that doodle didn\'t work. try a png or jpg on white.'; }
      };
      row.appendChild(up);
      if (mine) {
        const rm = document.createElement('button');
        rm.className = 'btn tiny'; rm.type = 'button'; rm.textContent = '✕'; rm.title = 'back to the built-in doodle';
        rm.onclick = async () => { await dbDo('doodles', (s) => s.delete(kind)); myDoodles.delete(kind); buildDoodles(); replay(); };
        row.appendChild(rm);
      }
      cell.appendChild(row);
      box.appendChild(cell);
    }
  }

  // ---------- wire up ----------
  function wire() {
    $('play').onclick = replay;
    $('random').onclick = randomise;
    $('today').onclick = today;
    $('newlook').onclick = () => newLook();
    $('export').onclick = exportVideo;
    $('png').onclick = savePng;
    $('newcap').onclick = () => { newCaption(); replay(); };
    $('caption').oninput = (e) => { state.caption = e.target.value; updatePost(); };
    $('caption').onchange = replay;
    $('grid').onchange = (e) => { state.grid = e.target.checked; };
    $('doodlesOn').onchange = (e) => { state.doodles = e.target.checked; replay(); };
    $('beat').oninput = (e) => { state.beat = clamp(parseFloat(e.target.value) || 1.6, 0.5, 8); };
    $('beat').onchange = replay;
    $('copy').onclick = async () => {
      try { await navigator.clipboard.writeText($('post').value); } catch { $('post').select(); document.execCommand('copy'); }
      $('copy').textContent = '✓ copied';
      setTimeout(() => ($('copy').textContent = '📋 copy'), 1500);
    };
    $('audio').onchange = (e) => {
      const f = e.target.files[0];
      if (!f) return;
      if (audio) { audio.el.pause(); URL.revokeObjectURL(audio.url); }
      const el = new Audio(), url = URL.createObjectURL(f);
      el.src = url;
      audio = { el, url };
      $('audioName').textContent = `🎵 ${f.name}: it plays on replay and goes into the export.`;
      replay();
    };
  }

  async function init() {
    wire();
    for (const rec of await dbAll('doodles')) { try { myDoodles.set(rec.id, await imgFrom(URL.createObjectURL(rec.blob))); } catch {} }
    try { await document.fonts.load('700 80px Gaegu'); } catch {}
    capCache.key = null;
    buildDoodles();
    today();
    requestAnimationFrame(loop);
  }
  init();

  // for testing
  window.__reel = {
    state, render: (t, g) => render(t, g), setMood, newLook, rebuild: rebuildCharacter,
    ready: () => !!pics.mood && !!pics.neutral, randomLook,
  };
})();
