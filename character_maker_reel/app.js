// character maker · reel
// Renders a 1080x1920 mood reel on a canvas. Every frame is a pure function
// of time, so the preview and the exported video are identical.
//
// Timeline ("setup → reaction"):
//   0s ........ caption writes itself in, line by line
//   beat ...... the character cuts in; doodles draw themselves on, attached
//               to the face (eyes, sides of the head, hands)
//   beat+.45 .. the key word in the caption gets underlined / circled /
//               highlighted / an arrow from the character
//   end ....... optional ending line
// "all at once" keeps the character on screen from the first frame.

(() => {
  'use strict';

  const W = 1080, H = 1920, FPS = 30;
  const INK = '#2a2420', CREAM = '#fffaf0';
  const CAP_TOP = 300;                       // caption starts here
  const $ = (id) => document.getElementById(id);
  const canvas = $('reel');
  const ctx = canvas.getContext('2d');
  let G = ctx;                               // context the drawing helpers use

  // ---------- state ----------
  const state = {
    charId: 'shocked',
    caption: '',
    ending: 'your feelings are valid ♡',
    bg: '#7fb6e0',
    duration: 7,
    upper: true,
    wobble: true,
    mode: 'story',          // 'story' = setup → reaction, 'still' = all at once
    beat: 1.6,              // seconds: when the character / punch lands
    mark: 'underline',      // underline | circle | highlight | arrow | none
    markColor: 'auto',
    grid: false,            // preview only: show the profile-grid crop
    seed: 1,
  };
  const chars = new Map();                   // id -> character
  const myDoodles = new Map();               // kind -> Image (your drawings)
  let audio = null;
  let audioCtx = null, audioDest = null;

  // ---------- small helpers ----------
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
  const hash = (a, b) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };
  const pick = (arr, r = Math.random) => arr[Math.floor(r() * arr.length)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const easeOut = (x) => 1 - Math.pow(1 - x, 3);
  const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

  function luminance(hex) {
    const n = parseInt(hex.slice(1), 16);
    const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
      v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
  }
  const contrast = (a, b) => { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const textColor = () => (luminance(state.bg) > 0.42 ? INK : CREAM);
  const INK_ON = (c) => (luminance(c) > 0.35 ? INK : CREAM);
  function markColor() {
    if (state.markColor !== 'auto') return state.markColor;
    if (state.mark === 'highlight') return contrast('#ffd84a', state.bg) > 1.6 ? '#ffd84a' : CREAM;
    for (const c of ['#ffd84a', '#ff8fb1', '#8fd3ff']) if (contrast(c, state.bg) > 2.2) return c;
    return textColor();
  }

  // ---------- grain (three tiles, cycled 8x a second so texture "boils") ----------
  const grains = [0, 1, 2].map((k) => {
    const c = document.createElement('canvas');
    c.width = 360; c.height = 640;
    const g = c.getContext('2d');
    const d = g.createImageData(c.width, c.height);
    const r = rng(99 + k);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = 120 + r() * 135;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
      d.data[i + 3] = 255;
    }
    g.putImageData(d, 0, 0);
    return c;
  });
  const patterns = new WeakMap();
  function grainPattern(g) {
    if (!patterns.has(g)) patterns.set(g, g.createPattern(grains[1], 'repeat'));
    return patterns.get(g);
  }

  // ---------- sketchy crayon drawing ----------
  // Shapes are stroked twice with a small wobble that changes 8 times a second
  // (hand-drawn "boil"); fills get a crayon grain. `prog` (0..1) draws the
  // outline on progressively, then fades the fill in.
  let jr = rng(1);
  const wob = (n) => (jr() - 0.5) * n;

  function tracePath(q, closed) {
    G.beginPath();
    G.moveTo(q[0][0], q[0][1]);
    for (let i = 1; i < q.length - 1; i++) {
      const mx = (q[i][0] + q[i + 1][0]) / 2, my = (q[i][1] + q[i + 1][1]) / 2;
      G.quadraticCurveTo(q[i][0], q[i][1], mx, my);
    }
    const last = q[q.length - 1];
    G.lineTo(last[0], last[1]);
    if (closed) G.closePath();
  }

  function sketch(pts, { closed = false, fill = null, line = 6, jitter = 2.5, color = INK, prog = 1, passes = 2 } = {}) {
    if (prog <= 0) return;
    const fillA = line ? clamp((prog - 0.55) / 0.45) : 1;
    if (fill && fillA > 0) {
      G.save();
      G.globalAlpha *= fillA;
      tracePath(pts, true);
      G.fillStyle = fill;
      G.fill();
      G.clip();
      G.globalAlpha *= 0.45;
      G.globalCompositeOperation = 'multiply';
      G.fillStyle = grainPattern(G);
      G.fillRect(-2000, -2000, 5000, 5000);
      G.restore();
    }
    if (!line) return;
    let src = closed ? [...pts, pts[0]] : pts;
    if (prog < 1) src = src.slice(0, Math.max(2, Math.ceil(src.length * prog)));
    G.strokeStyle = color;
    G.lineCap = 'round';
    G.lineJoin = 'round';
    for (let p = 0; p < passes; p++) {
      G.lineWidth = line * (p ? 0.5 : 1);
      tracePath(src.map(([x, y]) => [x + wob(jitter), y + wob(jitter)]), false);
      G.stroke();
    }
  }

  const circlePts = (cx, cy, rx, ry = rx, n = 16) =>
    Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
  const dropPts = (s) => [[0, -s * 1.6], [s * 0.55, -s * 0.6], [s, s * 0.1], [s * 0.8, s * 0.75], [0, s], [-s * 0.8, s * 0.75], [-s, s * 0.1], [-s * 0.55, -s * 0.6]];
  function heartPts(s) {
    return Array.from({ length: 24 }, (_, i) => {
      const t = (i / 24) * Math.PI * 2;
      return [16 * Math.pow(Math.sin(t), 3) * s / 16, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * s / 16];
    });
  }
  const starPts = (s) => { const k = s * 0.28; return [[0, -s], [k, -k], [s, 0], [k, k], [0, s], [-k, k], [-s, 0], [-k, -k]]; };
  function cloudPts(s) {
    return Array.from({ length: 28 }, (_, i) => {
      const a = (i / 28) * Math.PI * 2, b = 1 + 0.18 * Math.abs(Math.sin((i / 4) * Math.PI));
      return [Math.cos(a) * s * b, Math.sin(a) * s * 0.78 * b];
    });
  }
  const wave = (x0, x1, y, amp, n = 4) => Array.from({ length: n * 2 + 1 }, (_, i) => [x0 + (x1 - x0) * i / (n * 2), y + (i % 2 ? (i % 4 === 1 ? -amp : amp) : 0) * 0.5]);

  // One doodle, centred on (x, y), about `s` px in radius. If you uploaded your
  // own drawing for this kind, that is drawn instead (wiped on left→right).
  function doodle(kind, x, y, s, { prog = 1, rot = 0, flip = 1, alpha = 1, t = 0 } = {}) {
    if (prog <= 0 || alpha <= 0) return;
    G.save();
    G.globalAlpha *= Math.min(1, alpha);
    G.translate(x, y);
    G.rotate(rot);
    G.scale(flip, 1);
    const mine = myDoodles.get(kind);
    if (mine) {
      const k = (2.2 * s) / Math.max(mine.naturalWidth, mine.naturalHeight);
      const w = mine.naturalWidth * k, h = mine.naturalHeight * k;
      G.beginPath(); G.rect(-w / 2, -h / 2, w * easeOut(prog), h); G.clip();
      G.drawImage(mine, -w / 2, -h / 2, w, h);
      G.restore();
      return;
    }
    const tc = textColor();
    const lw = Math.max(4, s * 0.09);
    switch (kind) {
      case 'steam': sketch(cloudPts(s), { closed: true, fill: '#ffffff', line: lw, prog }); break;
      case 'anger':
        for (const [qx, qy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          sketch([[qx * s * 0.25, qy * s], [qx * s * 0.3, qy * s * 0.3], [qx * s, qy * s * 0.25]], { line: s * 0.2, color: '#d62d20', jitter: 1.5, prog });
        }
        break;
      case 'tear': sketch(dropPts(s), { closed: true, fill: '#8fd3ff', line: lw, prog, jitter: 1.5 }); break;
      case 'sweat':
        sketch(dropPts(s), { closed: true, fill: '#a8defa', line: lw, prog, jitter: 1.5 });
        if (prog > 0.8) sketch([[-s * 0.35, -s * 0.1], [-s * 0.4, s * 0.35]], { line: lw * 0.9, color: '#ffffff', jitter: 1, passes: 1 });
        break;
      case 'heart': sketch(heartPts(s), { closed: true, fill: '#ff6b8b', line: lw, prog, jitter: 2 }); break;
      case 'sparkle': sketch(starPts(s), { closed: true, fill: '#ffd84a', line: lw, prog, jitter: 1.5 }); break;
      case 'z': sketch([[-s, -s], [s, -s], [-s, s], [s, s]], { line: s * 0.26, color: tc, jitter: 2, prog }); break;
      case 'snowflake':
        for (let a = 0; a < 3; a++) {
          const an = a * Math.PI / 3, c = Math.cos(an) * s, d = Math.sin(an) * s;
          sketch([[-c, -d], [c, d]], { line: s * 0.3, color: INK, jitter: 1.5, prog, passes: 1 });
          sketch([[-c, -d], [c, d]], { line: s * 0.15, color: '#ffffff', jitter: 0.5, prog, passes: 1 });
        }
        break;
      case 'shiver':
        for (let k = -1; k <= 1; k++) sketch(wave(-s, s, k * s * 0.55, s * 0.4), { line: s * 0.14, color: tc, jitter: 1.5, prog, passes: 1 });
        break;
      case 'bang':
        sketch([[0, -s], [-s * 0.05, s * 0.35]], { line: s * 0.26, color: tc, jitter: 2, prog });
        if (prog > 0.7) sketch(circlePts(-s * 0.06, s * 0.78, s * 0.13), { closed: true, fill: tc, line: 0 });
        break;
      case 'shock': case 'glance':
        // three short lines fanning out (points left; flip to point right)
        for (const a of [-0.55, 0, 0.55]) {
          const dx = -Math.cos(a), dy = Math.sin(a);
          sketch([[dx * s * 0.25, dy * s * 0.25], [dx * s, dy * s]], { line: s * 0.16, color: tc, jitter: 1.5, prog, passes: 1 });
        }
        break;
      case 'dots': {
        const n = Math.ceil(prog * 3);
        for (let k = 0; k < n; k++) sketch(circlePts((k - 1) * s * 1.25, 0, s * 0.38, s * 0.38, 10), { closed: true, fill: tc, line: 0 });
        break;
      }
      case 'mugsteam':
        for (const sx of [-0.35, 0.35]) {
          const pts = Array.from({ length: 7 }, (_, i) => [sx * s + Math.sin(i * 1.3 + t * 3 + sx * 4) * s * 0.18, s - i * s / 3]);
          sketch(pts, { line: s * 0.22, color: INK, jitter: 1, prog, passes: 1 });
          sketch(pts, { line: s * 0.11, color: '#ffffff', jitter: 0.5, prog, passes: 1 });
        }
        break;
      case 'coin':
        sketch(circlePts(0, 0, s, s), { closed: true, fill: '#f5c542', line: lw, prog, jitter: 1.5 });
        if (prog > 0.8) sketch(circlePts(0, 0, s * 0.55, s * 0.55, 12), { closed: true, line: lw * 0.6, jitter: 1, passes: 1 });
        break;
      case 'bill': {
        const flap = Math.sin(t * 16) * s * 0.3;
        sketch([[-s * 0.95, -s * 0.5], [-s * 1.8, -s - flap], [-s * 1.35, -s * 0.25]], { closed: true, fill: '#ffffff', line: lw * 0.8, prog, jitter: 1 });
        sketch([[s * 0.95, -s * 0.5], [s * 1.8, -s - flap], [s * 1.35, -s * 0.25]], { closed: true, fill: '#ffffff', line: lw * 0.8, prog, jitter: 1 });
        sketch([[-s, -s * 0.55], [s, -s * 0.55], [s, s * 0.55], [-s, s * 0.55]], { closed: true, fill: '#9bd67c', line: lw, prog, jitter: 1.5 });
        if (prog > 0.8) sketch(circlePts(0, 0, s * 0.25, s * 0.25, 10), { closed: true, line: lw * 0.6, jitter: 1, passes: 1 });
        break;
      }
    }
    G.restore();
  }

  // ---------- characters ----------
  function measure(img) {
    const s = 200 / img.naturalWidth;
    const c = document.createElement('canvas');
    c.width = 200; c.height = Math.max(1, Math.round(img.naturalHeight * s));
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0, c.width, c.height);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
      if (d[(y * c.width + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    return { x0: x0 / s, y0: y0 / s, x1: (x1 + 1) / s, y1: img.naturalHeight, yEnd: (y1 + 1) / s };
  }
  function loadChar(c) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => { c.img = img; c.box = measure(img); chars.set(c.id, c); resolve(c); };
      img.onerror = () => resolve(null);
      img.src = c.src;
    });
  }

  // Face points: your saved corrections > built-in > a guess from the outline.
  const POINT_NAMES = ['eyeL', 'eyeR', 'mouth', 'top', 'sideL', 'sideR', 'hand'];
  const POINT_HELP = {
    eyeL: 'the eye on the left', eyeR: 'the eye on the right', mouth: 'the mouth',
    top: 'the top of the head (or hat)', sideL: 'the left side of the head',
    sideR: 'the right side of the head', hand: 'the main hand (or what it holds)',
  };
  let savedPoints = {};
  try { savedPoints = JSON.parse(localStorage.getItem('reel-points') || '{}'); } catch {}
  function guessPoints(b) {
    const w = b.x1 - b.x0, h = b.y1 - b.y0, cx = b.x0 + w / 2;
    return { eyeL: [cx - w * 0.12, b.y0 + h * 0.33], eyeR: [cx + w * 0.12, b.y0 + h * 0.33], mouth: [cx, b.y0 + h * 0.46],
             top: [cx, b.y0 + h * 0.03], sideL: [cx - w * 0.3, b.y0 + h * 0.36], sideR: [cx + w * 0.3, b.y0 + h * 0.36], hand: [cx, b.y0 + h * 0.72] };
  }
  const pointsOf = (c) => savedPoints[c.id] || c.points || guessPoints(c.box);

  // Anchored to the bottom edge, centred on the body, ~62% of the height.
  function layout(c) {
    const b = c.box;
    const bw = b.x1 - b.x0, bh = b.y1 - b.y0;
    const s = Math.min(1190 / bh, 1040 / bw);
    const dw = c.img.naturalWidth * s, dh = c.img.naturalHeight * s;
    const x = W / 2 - (b.x0 + bw / 2) * s, y = H - dh;
    const P = {};
    const pts = pointsOf(c);
    for (const k of POINT_NAMES) P[k] = [x + pts[k][0] * s, y + pts[k][1] * s];
    const u = Math.max(120, Math.abs(P.eyeR[0] - P.eyeL[0]));  // face scale: eye distance
    return { x, y, dw, dh, s, P, u, cx: W / 2, top: y + b.y0 * s };
  }

  // ---------- caption layout ----------
  // "*word*" marks the key word. Words keep glued punctuation ("*k*" → "k").
  const capCache = { key: '', val: null };
  function captionLayout() {
    const raw = (state.upper ? state.caption.toUpperCase() : state.caption).trim();
    const key = raw + '|' + state.upper;
    if (capCache.key === key) return capCache.val;
    let val = null;
    if (raw.replace(/\*/g, '').trim()) {
      const glued = [];
      let cur = null, k = false;
      for (const ch of raw) {
        if (ch === '*') { k = !k; continue; }
        if (/\s/.test(ch)) { if (cur) glued.push(cur); cur = null; continue; }
        if (!cur) cur = { parts: [] };
        const last = cur.parts[cur.parts.length - 1];
        if (last && last.key === k) last.t += ch; else cur.parts.push({ t: ch, key: k });
      }
      if (cur) glued.push(cur);
      let size = 96, lines, space;
      const fit = () => {
        G.font = `700 ${size}px Gaegu, "Comic Sans MS", cursive`;
        space = G.measureText(' ').width;
        lines = [];
        let line = [], lw = 0;
        for (const w of glued) {
          const ww = G.measureText(w.parts.map((p) => p.t).join('')).width;
          if (line.length && lw + space + ww > 930) { lines.push({ words: line, w: lw }); line = []; lw = 0; }
          lw += (line.length ? space : 0) + ww;
          line.push({ parts: w.parts.map((p) => ({ ...p })), w: ww });
        }
        if (line.length) lines.push({ words: line, w: lw });
      };
      fit();
      while (lines.length > 4 && size > 52) { size -= 4; fit(); }
      const lh = size * 1.1;
      const keyRects = [];
      lines.forEach((ln, li) => {
        let x = W / 2 - ln.w / 2;
        ln.x = x; ln.y = CAP_TOP + li * lh + size;
        for (const w of ln.words) {
          let px = x;
          for (const p of w.parts) {
            p.x = px; p.w = G.measureText(p.t).width; px += p.w;
            if (p.key) {
              const prev = keyRects[keyRects.length - 1];
              if (prev && prev.li === li && p.x - (prev.x + prev.w) < space * 1.5) prev.w = p.x + p.w - prev.x;
              else keyRects.push({ li, x: p.x, w: p.w, y: ln.y - size * 0.78, h: size * 0.95 });
            }
          }
          x += w.w + space;
        }
      });
      val = { size, lines, keyRects, bottom: CAP_TOP + lines.length * lh + size * 0.3 };
    }
    capCache.key = key; capCache.val = val;
    return val;
  }

  // Timing for the caption's line-by-line writing.
  function lineTimes(cap) {
    let at = 0.2;
    return cap.lines.map((ln) => {
      const n = ln.words.reduce((a, w) => a + w.parts.reduce((b, p) => b + p.t.length, 0), 0);
      const d = 0.22 + n * 0.022;
      const r = { at, d };
      at += d + 0.06;
      return r;
    });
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

  const beatTime = () => (state.mode === 'story' ? state.beat : Math.min(state.beat, 0.9));

  function renderFrame(t) {
    const c = chars.get(state.charId);
    const moodKey = c ? c.mood : 'shocked';
    const beat = beatTime();
    const cap = captionLayout();
    const capBottom = cap ? cap.bottom : CAP_TOP;

    G.fillStyle = state.bg;
    G.fillRect(0, 0, W, H);

    const f8 = Math.floor(t * 8);
    jr = rng(state.seed * 1000 + f8);

    // highlight marker sits behind the text
    if (cap && state.mark === 'highlight') drawMark(t, cap, null, beat);
    if (cap) drawCaption(t, cap);

    const showChar = c && (state.mode === 'still' || t >= beat);
    let L = null;
    if (c) L = layout(c);
    if (showChar) {
      G.save();
      characterTransform(moodKey, t, beat, L, f8);
      G.drawImage(c.img, L.x, L.y, L.dw, L.dh);
      drawDoodles(moodKey, t, beat, L, capBottom);
      G.restore();
    }
    if (cap && state.mark !== 'highlight' && state.mark !== 'none') drawMark(t, cap, L, beat);
    drawEnding(t, beat);

    // crayon grain over everything
    G.save();
    G.globalAlpha = 0.16;
    G.globalCompositeOperation = 'multiply';
    G.drawImage(grains[f8 % 3], 0, 0, W, H);
    G.restore();
  }

  // Hand-drawn "boil" (tiny jumps 8x a second) plus a little mood motion.
  function characterTransform(mood, t, beat, L, f8) {
    let dx = (hash(f8, 1) - 0.5) * 3, dy = (hash(f8, 2) - 0.5) * 3, rot = (hash(f8, 3) - 0.5) * 0.008, sc = 1;
    const since = t - beat;
    if (mood === 'furious') {
      const shake = since >= 0 && since < 0.45 ? 4 + (1 - since / 0.45) * 10 : 2.5;
      dx += Math.sin(t * 60) * shake;
    } else if (mood === 'freezing') dx += Math.sin(t * 75) * 3.5;
    else if (mood === 'sleepy') rot += Math.sin(t * 1.2) * 0.025;
    else if (mood === 'awkward') dx += Math.sin(t * 2.6) * 5;
    else if (mood === 'in-love') {
      const b = (t % 1.1) / 1.1;
      sc += 0.018 * (b < 0.12 ? Math.sin((b / 0.12) * Math.PI) : b < 0.26 ? 0.6 * Math.sin(((b - 0.12) / 0.14) * Math.PI) : 0);
    } else if (mood === 'side-eye') sc += 0.04 * easeInOut(clamp(since / Math.max(1, state.duration - beat)));
    G.translate(L.cx + dx, H + dy);
    G.rotate(rot);
    G.scale(sc, sc);
    G.translate(-L.cx, -H);
  }

  // Doodles for each mood, placed from the face points. Each one draws itself
  // on (staggered) right after the beat, then idles with a small loop.
  function drawDoodles(mood, t, beat, L, capBottom) {
    const { P, u } = L;
    const start = beat + 0.12;
    const on = (delay) => clamp((t - start - delay) / 0.35);       // draw-on progress
    const since = (delay) => t - start - delay;                    // seconds since it appeared
    const loop = (delay, period, offset = 0) => { const s = since(delay); return s < 0 ? -1 : ((s / period + offset) % 1); };
    const fadeIn = (delay) => clamp(since(delay) / 0.3);
    const lim = (y) => Math.max(y, capBottom + 40);               // never into the caption

    switch (mood) {
      case 'furious':
        for (const side of [-1, 1]) {
          const base = side < 0 ? P.sideL : P.sideR;
          for (const off of [0, 0.5]) {
            const p = loop(0.05, 1.3, off);
            if (p < 0) continue;
            doodle('steam', base[0] + side * (0.1 * u + p * 0.55 * u), lim(base[1] - 0.25 * u - p * 0.5 * u), u * (0.2 + 0.18 * p),
                   { alpha: fadeIn(0.05) * Math.sin(Math.PI * p) * 1.4 });
          }
        }
        doodle('anger', P.eyeR[0] + 0.6 * u, lim(P.eyeR[1] - 1.0 * u), u * 0.2 * (1 + 0.12 * Math.max(0, Math.sin(t * 7))), { prog: on(0.25) });
        break;

      case 'freezing':
        for (const side of [-1, 1]) {
          const base = side < 0 ? P.sideL : P.sideR;
          doodle('shiver', base[0] + side * 0.5 * u + Math.sin(t * 30 + side) * 3, base[1] + 1.55 * u, u * 0.3, { prog: on(side < 0 ? 0 : 0.12), rot: side * 0.15 });
        }
        [[-1.3, 0.55, 0.22], [1.35, 0.3, 0.28], [1.65, 1.3, 0.17]].forEach(([ox, oy, s], i) => {
          doodle('snowflake', P.top[0] + ox * u, lim(P.top[1] + oy * u + Math.sin(t * 1.6 + i) * 8), u * s, { prog: on(0.25 + i * 0.1), rot: t * 0.6 + i });
        });
        break;

      case 'crying':
        for (const side of [-1, 1]) {
          const eye = side < 0 ? P.eyeL : P.eyeR;
          for (const off of [0, 1 / 3, 2 / 3]) {
            const p = loop(0, 1.1, off);
            if (p < 0) continue;
            doodle('tear', eye[0] + side * (0.18 * u + p * 0.3 * u), eye[1] + 0.25 * u + p * p * 1.7 * u, u * 0.11,
                   { alpha: fadeIn(0) * (p < 0.8 ? 1 : (1 - p) / 0.2) });
          }
        }
        break;

      case 'side-eye':
        doodle('glance', P.eyeR[0] + 0.62 * u, P.eyeR[1], u * 0.28, { prog: on(0), flip: -1 });
        doodle('dots', P.eyeR[0] + 0.9 * u, lim(P.eyeR[1] - 0.95 * u), u * 0.14, { prog: clamp(since(0.35) / 0.9) });
        break;

      case 'sleepy':
        for (const off of [0, 1 / 3, 2 / 3]) {
          const p = loop(0, 2.4, off);
          if (p < 0) continue;
          doodle('z', P.sideR[0] + 0.05 * u + p * 0.9 * u + Math.sin(p * 6) * 10, lim(P.sideR[1] - 1.15 * u - p * 1.0 * u), u * (0.12 + p * 0.16),
                 { alpha: fadeIn(0) * Math.sin(Math.PI * p) * 1.5, rot: -0.15 });
        }
        doodle('mugsteam', P.hand[0], P.hand[1] - 0.4 * u, u * 0.28, { prog: on(0.2), t });
        break;

      case 'in-love':
        [[-1.35, 0.9], [1.4, 0.55], [1.15, 1.55]].forEach(([ox, oy], i) => {
          const p = loop(0.1 * i, 2.2, i / 3);
          if (p < 0) return;
          doodle('heart', P.top[0] + ox * u + Math.sin(p * 5 + i) * 8, lim(P.top[1] + oy * u - p * 0.6 * u), u * (0.18 + 0.06 * Math.sin(p * Math.PI)),
                 { alpha: fadeIn(0.1 * i) * Math.min(1, Math.sin(Math.PI * p) * 1.6), rot: (i - 1) * 0.2 });
        });
        break;

      case 'shocked':
        for (const side of [-1, 1]) {
          doodle('bang', P.top[0] + side * 0.45 * u + Math.sin(t * 40) * 2, lim(P.top[1] - 0.4 * u), u * 0.34, { prog: on(side < 0 ? 0 : 0.1), rot: side * 0.25 });
          const eye = side < 0 ? P.eyeL : P.eyeR;
          doodle('shock', eye[0] + side * 0.95 * u, eye[1] - 0.05 * u, u * 0.3, { prog: on(0.2), flip: side < 0 ? 1 : -1 });
        }
        break;

      case 'confident':
        [[P.eyeR[0] + 0.85 * u, P.eyeR[1] - 0.6 * u, 0.26], [P.hand[0] - 0.45 * u, P.hand[1] - 0.5 * u, 0.2], [P.top[0] - 1.2 * u, P.top[1] + 0.9 * u, 0.18]]
          .forEach(([x, y, s], i) => {
            const tw = 0.65 + 0.35 * Math.abs(Math.sin(t * 2.2 + i * 1.7));
            doodle('sparkle', x, lim(y), u * s * 1.3 * tw, { prog: on(i * 0.15), rot: Math.sin(t + i) * 0.2 });
          });
        break;

      case 'awkward': {
        const slide = ((Math.max(0, since(0)) * 0.3) % 1) * 0.25 * u;
        doodle('sweat', P.sideR[0] - 0.2 * u, P.sideR[1] - 0.55 * u + slide, u * 0.19, { prog: on(0) });
        doodle('sweat', P.sideL[0] + 0.05 * u, lim(P.sideL[1] - 0.75 * u), u * 0.1, { prog: on(0.2), rot: -0.3 });
        doodle('sweat', P.sideR[0] + 0.3 * u, lim(P.sideR[1] - 0.95 * u), u * 0.08, { prog: on(0.3), rot: 0.3 });
        break;
      }

      case 'broke':
        [-1, 0, 1].forEach((k, i) => {
          const p = loop(0.05 * i, 1.5, i / 3);
          if (p < 0) return;
          doodle('coin', P.hand[0] + k * 0.5 * u, P.hand[1] + 0.1 * u + p * p * 1.6 * u, u * 0.13,
                 { alpha: fadeIn(0) * (p < 0.85 ? 1 : (1 - p) / 0.15), rot: p * 4 });
        });
        for (const side of [1, -1]) {
          const p = loop(side > 0 ? 0.3 : 1.6, 3.2);
          if (p < 0) continue;
          const x0 = P.hand[0] + side * 0.6 * u, y0 = P.hand[1] - 0.2 * u;
          const x1 = side > 0 ? W - 130 : 130, y1 = capBottom + 110;
          const q = easeInOut(p);
          doodle('bill', x0 + (x1 - x0) * q, y0 + (y1 - y0) * q + Math.sin(p * 9) * 14, u * 0.24,
                 { alpha: Math.sin(Math.PI * p) * 1.4, rot: Math.sin(p * 10) * 0.2, t });
        }
        break;
    }
  }

  // ---------- caption ----------
  function drawCaption(t, cap) {
    const tc = textColor();
    const mc = markColor();
    const times = lineTimes(cap);
    const f8 = Math.floor(t * 8);
    const marked = state.mark !== 'none' && markProgress(t, cap) > (state.mark === 'highlight' ? 0.35 : 0);
    G.save();
    G.font = `700 ${cap.size}px Gaegu, "Comic Sans MS", cursive`;
    G.textBaseline = 'alphabetic';
    let ci = 0;
    cap.lines.forEach((ln, li) => {
      const { at, d } = times[li];
      const edge = ln.x + ((t - at) / d) * (ln.w + 60);    // the writing "pen" position
      for (const w of ln.words) {
        for (const p of w.parts) {
          const col = p.key && marked ? (state.mark === 'highlight' ? INK_ON(mc) : mc) : tc;
          let x = p.x;
          for (const ch of p.t) {
            const cw = G.measureText(ch).width;
            const a = clamp((edge - x) / 50);
            if (a > 0) {
              G.save();
              G.globalAlpha = a;
              G.fillStyle = col;
              const jx = state.wobble ? (hash(ci, f8) - 0.5) * 2.4 : 0;
              const jy = state.wobble ? (hash(ci + 7, f8) - 0.5) * 2.4 : 0;
              const jrot = state.wobble ? (hash(ci + 13, f8) - 0.5) * 0.05 : 0;
              G.translate(x + cw / 2 + jx, ln.y + jy);
              G.rotate(jrot);
              G.fillText(ch, -cw / 2, 0);
              G.restore();
            }
            x += cw;
            ci++;
          }
        }
      }
    });
    G.restore();
  }

  function markProgress(t, cap) {
    const times = lineTimes(cap);
    const written = times[times.length - 1].at + times[times.length - 1].d;
    const at = Math.max(beatTime() + 0.45, written + 0.1);
    return easeOut(clamp((t - at) / 0.45));
  }

  // Underline / circle / highlight / arrow on the key word, drawn on at the beat.
  function drawMark(t, cap, L, beat) {
    if (!cap.keyRects.length) return;
    const prog = markProgress(t, cap);
    if (prog <= 0) return;
    const mc = markColor();
    const saved = jr;
    jr = rng(state.seed * 31 + Math.floor(t * 8));
    const sz = cap.size;
    const rects = state.mark === 'arrow' ? cap.keyRects.slice(-1) : cap.keyRects;   // one arrow only
    rects.forEach((r, i) => {
      const p = clamp(prog * rects.length - i);
      if (p <= 0) return;
      if (state.mark === 'underline') {
        const y = r.y + r.h + sz * 0.05;
        const pts = Array.from({ length: 9 }, (_, k) => [r.x - 12 + (r.w + 24) * k / 8, y + Math.sin(k * 0.9) * 4 - k * 0.8]);
        sketch(pts, { line: sz * 0.09, color: mc, jitter: 2, prog: p });
        if (r.w > 120) sketch(pts.map(([x, yy]) => [x + 20, yy + sz * 0.13]).slice(1, 7), { line: sz * 0.06, color: mc, jitter: 2, prog: clamp(p * 2 - 1), passes: 1 });
      } else if (state.mark === 'circle') {
        const cx = r.x + r.w / 2, cy = r.y + r.h / 2, rx = r.w / 2 + 30, ry = r.h / 2 + 10;
        const pts = Array.from({ length: 30 }, (_, k) => {
          const a = -2.5 + (k / 29) * Math.PI * 2.25, g = 1 + 0.06 * (k / 29);
          return [cx + Math.cos(a) * rx * g, cy + Math.sin(a) * ry * g];
        });
        sketch(pts, { line: sz * 0.075, color: mc, jitter: 2.5, prog: p });
      } else if (state.mark === 'highlight') {
        const x0 = r.x - 14, x1 = r.x - 14 + (r.w + 28) * p;
        sketch([[x0, r.y + 10], [x1, r.y + 4], [x1 + 6, r.y + r.h - 4], [x0 - 4, r.y + r.h + 2]], { closed: true, fill: mc, line: 0 });
      } else if (state.mark === 'arrow' && L) {
        // from beside the character's head to just under the key word
        const right = (W - (r.x + r.w)) < r.x;   // the side with less text in the way
        const side = right ? L.P.sideR : L.P.sideL;
        const sx = clamp(side[0] + (right ? 0.15 : -0.15) * L.u, 90, W - 90), sy = Math.max(side[1] - 1.1 * L.u, cap.bottom + 170);
        const ex = right ? r.x + r.w + 22 : r.x - 22, ey = r.y + r.h * 0.6;
        const cx = right ? Math.min(W - 40, Math.max(ex, sx) + 120) : Math.max(40, Math.min(ex, sx) - 120), cy = (sy + ey) / 2 + 40;
        const pts = Array.from({ length: 14 }, (_, k) => {
          const q = k / 13;
          return [(1 - q) * (1 - q) * sx + 2 * (1 - q) * q * cx + q * q * ex, (1 - q) * (1 - q) * sy + 2 * (1 - q) * q * cy + q * q * ey];
        });
        sketch(pts, { line: sz * 0.075, color: mc, jitter: 2, prog: p });
        if (p > 0.95) {
          const [ax, ay] = pts[13], [bx, by] = pts[11];
          const an = Math.atan2(ay - by, ax - bx), hl = sz * 0.38;
          sketch([[ax + Math.cos(an + 2.6) * hl, ay + Math.sin(an + 2.6) * hl], [ax, ay], [ax + Math.cos(an - 2.6) * hl, ay + Math.sin(an - 2.6) * hl]],
                 { line: sz * 0.075, color: mc, jitter: 1.5 });
        }
      }
    });
    jr = saved;
  }

  function drawEnding(t, beat) {
    const ending = state.ending.trim();
    if (!ending) return;
    const D = state.duration;
    const at = Math.min(D - 0.8, Math.max(beat + 1.8, D - 2.2));
    const p = clamp((t - at) / 0.5);
    if (p <= 0) return;
    G.save();
    G.fillStyle = textColor();
    G.font = '700 64px Gaegu, "Comic Sans MS", cursive';
    const tw = G.measureText(ending).width;
    G.beginPath(); G.rect(W / 2 - tw / 2 - 10, 150, (tw + 20) * easeOut(p), 120); G.clip();   // writes in
    G.fillText(ending, W / 2 - tw / 2, 240);
    G.restore();
  }

  // ---------- preview extras (never in the export) ----------
  function drawGridOverlay() {
    // Instagram's profile grid shows reels cropped to 3:4 from the middle.
    const top = (H - W * 4 / 3) / 2;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.55)';
    ctx.fillRect(0, 0, W, top);
    ctx.fillRect(0, H - top, W, top);
    ctx.setLineDash([24, 18]);
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#fff';
    ctx.strokeRect(3, top, W - 6, H - 2 * top);
    ctx.font = '700 46px Gaegu, cursive';
    ctx.fillStyle = '#fff';
    ctx.fillText('what shows in your grid', 40, top - 30);
    ctx.restore();
  }
  function drawPointMarkers() {
    const c = chars.get(state.charId);
    if (!c) return;
    const L = layout(c);
    const P = { ...L.P };
    if (editor.pts) for (const k of POINT_NAMES) P[k] = [L.x + editor.pts[k][0] * L.s, L.y + editor.pts[k][1] * L.s];
    ctx.save();
    ctx.font = '700 34px Gaegu, cursive';
    POINT_NAMES.forEach((k, i) => {
      const [x, y] = P[k];
      const cur = i === editor.step;
      ctx.fillStyle = cur ? '#ffd84a' : i < editor.step ? '#7ee081' : '#ff4d6d';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(x, y, cur ? 24 : 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.strokeText(k, x + 28, y + 10); ctx.fillText(k, x + 28, y + 10);
    });
    ctx.restore();
  }

  // ---------- playback ----------
  let playStart = performance.now();
  let exporting = false;
  let audioPreview = false;
  const editor = { on: false, step: 0, pts: null };
  function loop(now) {
    if (!exporting) {
      if (editor.on) {
        render(state.duration - 0.2);
        drawPointMarkers();
      } else {
        let t = Math.max(0, (now - playStart) / 1000);
        if (t > state.duration + 1) { playStart = now; t = 0; if (audio && audioPreview) startAudio(); }
        render(Math.min(t, state.duration));
        if (state.grid) drawGridOverlay();
      }
    }
    requestAnimationFrame(loop);
  }
  function replay() {
    playStart = performance.now();
    if (audio) { audioPreview = true; startAudio(); }
  }

  // ---------- audio ----------
  function ensureAudioGraph() {
    if (!audio) return;
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      audioDest = audioCtx.createMediaStreamDestination();
    }
    if (!audio.node) {
      audio.node = audioCtx.createMediaElementSource(audio.el);
      audio.node.connect(audioDest);
      audio.node.connect(audioCtx.destination);
    }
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
    const types = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1', 'video/mp4',
                   'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
    return types.find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || '';
  }
  async function exportVideo() {
    if (exporting) return;
    if (!window.MediaRecorder || !canvas.captureStream) {
      $('status').textContent = 'this browser can\'t record video. try chrome, edge or safari.';
      return;
    }
    if (editor.on) stopEditor();
    exporting = true;
    const btn = $('export');
    btn.disabled = true;
    $('download').hidden = true;
    $('result').hidden = true;
    const stream = canvas.captureStream(FPS);
    if (audio) {
      ensureAudioGraph();
      await audioCtx.resume();
      audioDest.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr));
    }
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
    a.href = url;
    a.download = `reel-${state.charId}-${new Date().toISOString().slice(0, 10)}.${ext}`;
    a.hidden = false;
    const v = $('result');
    v.src = url; v.hidden = false;
    $('status').textContent = ext === 'mp4'
      ? `done! ${(blob.size / 1e6).toFixed(1)} MB mp4, ready for instagram.`
      : 'done! saved as .webm (this browser can\'t make mp4). safari or chrome make mp4 directly.';
    btn.disabled = false;
    exporting = false;
    playStart = performance.now();
  }
  function savePng() {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    render(state.duration - 0.15, c.getContext('2d'));
    c.toBlob((b) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(b);
      a.download = `reel-${state.charId}.png`;
      a.click();
    }, 'image/png');
  }

  // ---------- face point editor ----------
  function startEditor() {
    const c = chars.get(state.charId);
    if (!c) return;
    editor.on = true;
    editor.step = 0;
    editor.pts = JSON.parse(JSON.stringify(pointsOf(c)));
    $('points').textContent = '✓ done';
    $('pointsReset').hidden = false;
    canvas.classList.add('picking');
    editorHint();
  }
  function stopEditor() {
    editor.on = false;
    editor.pts = null;
    $('points').textContent = '📍 fix face points';
    $('pointsReset').hidden = true;
    canvas.classList.remove('picking');
    $('status').textContent = '';
    replay();
  }
  function editorHint() {
    $('status').textContent = `tap ${POINT_HELP[POINT_NAMES[editor.step]]} (${editor.step + 1}/${POINT_NAMES.length})`;
  }
  function editorTap(ev) {
    if (!editor.on) return;
    const c = chars.get(state.charId);
    const r = canvas.getBoundingClientRect();
    const x = ((ev.clientX - r.left) / r.width) * W, y = ((ev.clientY - r.top) / r.height) * H;
    const L = layout(c);
    editor.pts[POINT_NAMES[editor.step]] = [(x - L.x) / L.s, (y - L.y) / L.s];
    savedPoints[c.id] = editor.pts;
    localStorage.setItem('reel-points', JSON.stringify(savedPoints));
    editor.step++;
    if (editor.step >= POINT_NAMES.length) { stopEditor(); $('status').textContent = 'face points saved ✓'; }
    else editorHint();
  }

  // ---------- UI ----------
  const currentMood = () => MOODS[chars.get(state.charId)?.mood || 'shocked'];
  const plain = (s) => s.replace(/\*/g, '');

  function newCaption(r = Math.random) {
    const caps = currentMood().captions.filter((c) => c !== state.caption);
    state.caption = pick(caps, r);
    $('caption').value = state.caption;
    updatePost();
  }
  function updatePost() {
    const m = currentMood();
    $('post').value = `${plain(state.caption)}\n\n${m.post}\n.\n.\n${m.tags.join(' ')} #reels #moodreel`;
  }

  function chipRow(box, items, current, onPick) {
    box.innerHTML = '';
    for (const [value, label] of items) {
      const b = document.createElement('button');
      b.className = 'chip';
      b.type = 'button';
      b.textContent = label;
      b.setAttribute('aria-pressed', String(value === current));
      b.onclick = () => onPick(value);
      box.appendChild(b);
    }
  }
  function swatchRow(box, colors, current, onPick) {
    box.innerHTML = '';
    for (const col of colors) {
      const b = document.createElement('button');
      b.className = 'swatch' + (col === 'auto' ? ' auto' : '');
      b.type = 'button';
      if (col === 'auto') b.textContent = 'auto'; else b.style.background = col;
      b.setAttribute('aria-label', col === 'auto' ? 'automatic colour' : `colour ${col}`);
      b.setAttribute('aria-pressed', String(col === current));
      b.onclick = () => onPick(col);
      box.appendChild(b);
    }
  }

  function buildMoods() {
    const box = $('moods');
    box.innerHTML = '';
    for (const c of chars.values()) {
      const m = MOODS[c.mood];
      const b = document.createElement('button');
      b.className = 'mood';
      b.type = 'button';
      b.setAttribute('aria-pressed', String(c.id === state.charId));
      b.innerHTML = `<img alt="" src="${c.thumb || c.src}"><span>${m.emoji} ${m.label}</span>${c.custom ? '<span class="x">yours</span>' : ''}`;
      b.onclick = () => selectChar(c.id, true);
      box.appendChild(b);
    }
  }
  function buildAll() {
    buildMoods();
    swatchRow($('bgs'), ALL_BGS, state.bg, (c) => { state.bg = c; buildAll(); replay(); });
    chipRow($('lengths'), [[5, '5 s'], [7, '7 s'], [10, '10 s']], state.duration, (v) => { state.duration = v; buildAll(); replay(); });
    chipRow($('modes'), [['story', 'setup → reaction'], ['still', 'all at once']], state.mode, (v) => { state.mode = v; buildAll(); replay(); });
    chipRow($('marks'), [['underline', 'underline'], ['circle', 'circle'], ['highlight', 'highlight'], ['arrow', 'arrow'], ['none', 'none']],
            state.mark, (v) => { state.mark = v; buildAll(); replay(); });
    swatchRow($('markColors'), MARK_COLORS, state.markColor, (c) => { state.markColor = c; buildAll(); replay(); });
    $('beatRow').style.opacity = state.mode === 'story' ? 1 : 0.5;
  }

  function selectChar(id, fresh, r = Math.random) {
    if (editor.on) stopEditor();
    state.charId = id;
    if (fresh) {
      const m = currentMood();
      state.bg = pick(m.bgs, r);
      state.mark = m.mark;
      state.seed = Math.floor(r() * 1e6);
      newCaption(r);
    }
    buildAll();
    replay();
  }
  function randomise() {
    const ids = [...chars.keys()].filter((k) => k !== state.charId);
    selectChar(pick(ids), true);
  }
  function todaysPick() {
    const day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
    const ids = [...chars.keys()];
    selectChar(ids[day % ids.length], true, rng(day));
  }

  // ---------- your characters + doodles (saved in this browser) ----------
  const DB = 'reel-maker';
  function db() {
    return new Promise((res, rej) => {
      const q = indexedDB.open(DB, 2);
      q.onupgradeneeded = () => {
        if (!q.result.objectStoreNames.contains('chars')) q.result.createObjectStore('chars', { keyPath: 'id' });
        if (!q.result.objectStoreNames.contains('doodles')) q.result.createObjectStore('doodles', { keyPath: 'id' });
      };
      q.onsuccess = () => res(q.result);
      q.onerror = () => rej(q.error);
    });
  }
  async function dbAll(store) {
    try {
      const d = await db();
      return await new Promise((res) => {
        const q = d.transaction(store).objectStore(store).getAll();
        q.onsuccess = () => res(q.result || []);
        q.onerror = () => res([]);
      });
    } catch { return []; }
  }
  async function dbDo(store, fn) {
    const d = await db();
    return new Promise((res, rej) => {
      const tx = d.transaction(store, 'readwrite');
      fn(tx.objectStore(store));
      tx.oncomplete = res; tx.onerror = () => rej(tx.error);
    });
  }
  const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });

  // Cut out a white background (flood fill from the edges). For characters the
  // ragged bottom edge is trimmed so the body meets the frame; for doodles the
  // result is trimmed to the drawing.
  function cutOut(img, { trimBottom = true, max = 1400 } = {}) {
    const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * scale), h = Math.round(img.naturalHeight * scale);
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0, w, h);
    const id = g.getImageData(0, 0, w, h), d = id.data;
    const white = new Uint8Array(w * h);
    const rows = new Uint32Array(h);
    for (let i = 0; i < w * h; i++) {
      const r = d[i * 4], gg = d[i * 4 + 1], b = d[i * 4 + 2], a = d[i * 4 + 3];
      const mn = Math.min(r, gg, b), mx = Math.max(r, gg, b);
      if (a < 20 || (mn > 228 && mx - mn < 24)) white[i] = 1; else rows[(i / w) | 0]++;
    }
    let crop = h;
    if (trimBottom) {
      let bottom = h - 1;
      while (bottom > 0 && rows[bottom] < w * 0.25) bottom--;
      crop = Math.max(10, Math.round(bottom - h * 0.025));
    }
    const bg = new Uint8Array(w * h);
    const stack = [];
    const push = (x, y) => { const i = y * w + x; if (white[i] && !bg[i]) { bg[i] = 1; stack.push(i); } };
    for (let x = 0; x < w; x++) { push(x, 0); if (!trimBottom) push(x, h - 1); }
    for (let y = 0; y < crop; y++) { push(0, y); push(w - 1, y); }
    while (stack.length) {
      const i = stack.pop(), x = i % w, y = (i / w) | 0;
      if (x > 0) push(x - 1, y);
      if (x < w - 1) push(x + 1, y);
      if (y > 0) push(x, y - 1);
      if (y < crop - 1) push(x, y + 1);
    }
    let bx0 = w, by0 = h, bx1 = 0, by1 = 0;
    for (let i = 0; i < w * h; i++) {
      const y = (i / w) | 0, x = i % w;
      if (bg[i] || y >= crop) { d[i * 4 + 3] = 0; continue; }
      if ((x > 0 && bg[i - 1]) || (x < w - 1 && bg[i + 1]) || (y > 0 && bg[i - w]) || bg[i + w]) d[i * 4 + 3] = 140;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
    g.putImageData(id, 0, 0);
    const out = document.createElement('canvas');
    if (trimBottom) { out.width = w; out.height = crop; out.getContext('2d').drawImage(c, 0, 0); }
    else {
      if (bx1 < bx0) { bx0 = 0; by0 = 0; bx1 = w - 1; by1 = h - 1; }
      out.width = bx1 - bx0 + 1; out.height = by1 - by0 + 1;
      out.getContext('2d').drawImage(c, -bx0, -by0);
    }
    return new Promise((res) => out.toBlob(res, 'image/png'));
  }

  async function addCharacter(file) {
    const st = $('addStatus');
    st.textContent = 'cutting out the background…';
    try {
      const img = await loadImg(URL.createObjectURL(file));
      const blob = await cutOut(img);
      const mood = $('addMood').value;
      const id = `custom-${Date.now()}`;
      await dbDo('chars', (s) => s.put({ id, mood, blob }));
      const c = await loadChar({ id, mood, src: URL.createObjectURL(blob), custom: true });
      if (!c) throw new Error('load');
      st.textContent = `added to ${MOODS[mood].label}! now tap the face points on the preview so the doodles land in the right places.`;
      selectChar(id, true);
      startEditor();
    } catch {
      st.textContent = 'that picture didn\'t work. try a png or jpg with a white background.';
    }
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
      g.fillStyle = '#7fb6e0';
      g.fillRect(0, 0, 120, 120);
      const prev = G, prevBg = state.bg;
      G = g; state.bg = '#7fb6e0'; jr = rng(5);
      try { doodle(kind, 60, kind === 'mugsteam' ? 62 : 60, kind === 'bill' ? 24 : kind === 'dots' ? 12 : 36, { t: 0.3 }); }
      finally { G = prev; state.bg = prevBg; }
      const mine = myDoodles.has(kind);
      const name = document.createElement('span');
      name.textContent = label;
      cell.append(cv, name);
      const row = document.createElement('div');
      row.className = 'drow';
      const up = document.createElement('label');
      up.className = 'btn tiny file';
      up.innerHTML = `${mine ? '↻ replace' : '+ mine'}<input type="file" accept="image/*">`;
      up.querySelector('input').onchange = (e) => { const f = e.target.files[0]; if (f) addDoodle(kind, f); e.target.value = ''; };
      row.appendChild(up);
      if (mine) {
        const rm = document.createElement('button');
        rm.className = 'btn tiny';
        rm.type = 'button';
        rm.textContent = '✕';
        rm.title = 'go back to the built-in doodle';
        rm.onclick = async () => { await dbDo('doodles', (s) => s.delete(kind)); myDoodles.delete(kind); buildDoodles(); replay(); };
        row.appendChild(rm);
      }
      cell.appendChild(row);
      box.appendChild(cell);
    }
  }
  async function addDoodle(kind, file) {
    try {
      const img = await loadImg(URL.createObjectURL(file));
      const blob = await cutOut(img, { trimBottom: false, max: 600 });
      await dbDo('doodles', (s) => s.put({ id: kind, blob }));
      myDoodles.set(kind, await loadImg(URL.createObjectURL(blob)));
      buildDoodles();
      replay();
    } catch {
      $('status').textContent = 'that doodle didn\'t work. try a png or jpg on white.';
    }
  }

  // ---------- wire up ----------
  function wire() {
    $('play').onclick = () => { if (editor.on) stopEditor(); replay(); };
    $('random').onclick = randomise;
    $('today').onclick = todaysPick;
    $('export').onclick = exportVideo;
    $('png').onclick = savePng;
    $('newcap').onclick = () => { newCaption(); replay(); };
    $('caption').oninput = (e) => { state.caption = e.target.value; updatePost(); };
    $('caption').onchange = replay;
    $('upper').onchange = (e) => { state.upper = e.target.checked; replay(); };
    $('wobble').onchange = (e) => { state.wobble = e.target.checked; };
    $('grid').onchange = (e) => { state.grid = e.target.checked; };
    $('beat').oninput = (e) => { state.beat = clamp(parseFloat(e.target.value) || 1.6, 0.3, 8); };
    $('beat').onchange = replay;
    $('ending').value = state.ending;
    $('ending').oninput = (e) => { state.ending = e.target.value; };
    $('points').onclick = () => (editor.on ? stopEditor() : startEditor());
    $('pointsReset').onclick = () => {
      const c = chars.get(state.charId);
      delete savedPoints[c.id];
      localStorage.setItem('reel-points', JSON.stringify(savedPoints));
      stopEditor();
      $('status').textContent = 'face points reset';
    };
    canvas.addEventListener('pointerdown', editorTap);
    $('copy').onclick = async () => {
      try { await navigator.clipboard.writeText($('post').value); }
      catch { $('post').select(); document.execCommand('copy'); }
      $('copy').textContent = '✓ copied';
      setTimeout(() => ($('copy').textContent = '📋 copy'), 1500);
    };
    $('audio').onchange = (e) => {
      const f = e.target.files[0];
      if (!f) return;
      if (audio) { audio.el.pause(); URL.revokeObjectURL(audio.url); }
      const el = new Audio();
      const url = URL.createObjectURL(f);
      el.src = url;
      audio = { el, url, name: f.name };
      $('audioName').textContent = `🎵 ${f.name}: it plays on replay and goes into the export.`;
      replay();
    };
    const sel = $('addMood');
    for (const [k, m] of Object.entries(MOODS)) {
      const o = document.createElement('option');
      o.value = k; o.textContent = `${m.emoji} ${m.label}`;
      sel.appendChild(o);
    }
    $('addFile').onchange = (e) => { const f = e.target.files[0]; if (f) addCharacter(f); e.target.value = ''; };
  }

  async function init() {
    wire();
    await Promise.all(CHARACTERS.map((c) => loadChar({ ...c, thumb: c.src.replace('.webp', '.thumb.webp') })));
    for (const rec of await dbAll('chars')) {
      if (MOODS[rec.mood]) await loadChar({ id: rec.id, mood: rec.mood, src: URL.createObjectURL(rec.blob), custom: true });
    }
    for (const rec of await dbAll('doodles')) {
      try { myDoodles.set(rec.id, await loadImg(URL.createObjectURL(rec.blob))); } catch {}
    }
    try { await document.fonts.load('700 80px Gaegu'); } catch {}
    capCache.key = '';
    buildDoodles();
    todaysPick();
    requestAnimationFrame(loop);
  }
  init();

  // for testing
  window.__reel = { state, render: (t, g) => render(t, g), chars, selectChar, layout, buildAll };
})();
