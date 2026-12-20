// character maker · reel
// Renders a 1080x1920 mood reel on a canvas: bold background, a caption that
// pops in word by word, the character sliding up from the bottom edge, and a
// hand-drawn effect for the mood. Every frame is a pure function of time, so
// the preview and the exported video are identical.

(() => {
  'use strict';

  const W = 1080, H = 1920, FPS = 30;
  const INK = '#1d1d1f', CREAM = '#fffaf0';
  const $ = (id) => document.getElementById(id);
  const canvas = $('reel');
  const ctx = canvas.getContext('2d');
  let G = ctx;                    // the context the sketch helpers draw on
  let captionBottom = 600;        // where the caption text ends (effects stay below it)

  // ---------- state ----------
  const state = {
    charId: 'shocked',
    caption: '',
    ending: 'your feelings are valid ♡',
    bg: '#7fb6e0',
    duration: 7,
    upper: true,
    seed: 1,
  };
  const chars = new Map();        // id -> {id, mood, src, img, box, custom}
  let audio = null;               // {el, url, name}
  let audioCtx = null, audioDest = null, audioNode = null;

  // ---------- seeded random ----------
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

  // ---------- easing ----------
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const easeOutBack = (x) => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);

  // ---------- grain (three tiles, cycled so the texture "boils" like crayon) ----------
  const grains = [0, 1, 2].map((k) => {
    const c = document.createElement('canvas');
    c.width = 360; c.height = 640;
    const g = c.getContext('2d');
    const d = g.createImageData(c.width, c.height);
    const r = rng(99 + k);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = r() * 255;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
      d.data[i + 3] = 255;
    }
    g.putImageData(d, 0, 0);
    return c;
  });

  // ---------- sketchy drawing helpers ----------
  // Every shape is stroked twice with a little wobble, re-jittered 8 times a
  // second, so lines look hand drawn and gently "boil".
  let jr = rng(1);
  function wob(n) { return (jr() - 0.5) * n; }

  function sketchPath(pts, { closed = false, fill = null, line = 6, jitter = 3, passes = 2, color = INK } = {}) {
    if (fill) {
      G.beginPath();
      pts.forEach(([x, y], i) => (i ? G.lineTo(x, y) : G.moveTo(x, y)));
      if (closed) G.closePath();
      G.fillStyle = fill;
      G.fill();
    }
    if (!line) return;
    G.strokeStyle = color;
    G.lineCap = 'round';
    G.lineJoin = 'round';
    for (let p = 0; p < passes; p++) {
      G.lineWidth = line * (p ? 0.55 : 1);
      G.beginPath();
      const q = pts.map(([x, y]) => [x + wob(jitter), y + wob(jitter)]);
      if (closed) q.push(q[0]);
      G.moveTo(q[0][0], q[0][1]);
      for (let i = 1; i < q.length - 1; i++) {
        const mx = (q[i][0] + q[i + 1][0]) / 2, my = (q[i][1] + q[i + 1][1]) / 2;
        G.quadraticCurveTo(q[i][0], q[i][1], mx, my);
      }
      const last = q[q.length - 1];
      G.lineTo(last[0], last[1]);
      G.stroke();
    }
  }
  function circlePts(cx, cy, rx, ry = rx, n = 14) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return pts;
  }
  function sketchCircle(cx, cy, r, opts) { sketchPath(circlePts(cx, cy, r), { closed: true, ...opts }); }

  function dropPts(x, y, s) {
    // a teardrop, point up, centred on the round part
    return [[x, y - s * 1.6], [x + s * 0.55, y - s * 0.6], [x + s, y + s * 0.1], [x + s * 0.8, y + s * 0.75],
            [x, y + s], [x - s * 0.8, y + s * 0.75], [x - s, y + s * 0.1], [x - s * 0.55, y - s * 0.6]];
  }
  function heartPts(x, y, s) {
    const pts = [];
    for (let i = 0; i < 24; i++) {
      const t = (i / 24) * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      pts.push([x + hx * s / 16, y + hy * s / 16]);
    }
    return pts;
  }
  function starPts(x, y, s) {
    // 4-point sparkle
    const k = s * 0.28;
    return [[x, y - s], [x + k, y - k], [x + s, y], [x + k, y + k], [x, y + s], [x - k, y + k], [x - s, y], [x - k, y - k]];
  }
  function cloudPts(x, y, s) {
    const pts = [];
    const bumps = 7;
    for (let i = 0; i < bumps * 4; i++) {
      const a = (i / (bumps * 4)) * Math.PI * 2;
      const bump = 1 + 0.18 * Math.abs(Math.sin((i / 4) * Math.PI));
      pts.push([x + Math.cos(a) * s * bump, y + Math.sin(a) * s * 0.78 * bump]);
    }
    return pts;
  }

  // ---------- characters ----------
  function measure(img) {
    // the character's visible box (alpha > 0) in image pixels
    const s = 200 / img.naturalWidth;
    const c = document.createElement('canvas');
    c.width = 200; c.height = Math.max(1, Math.round(img.naturalHeight * s));
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0, c.width, c.height);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
      if (d[(y * c.width + x) * 4 + 3] > 40) {
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    return { x0: x0 / s, y0: y0 / s, x1: (x1 + 1) / s, y1: img.naturalHeight };
  }

  function loadChar(c) {
    return new Promise((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => { c.img = img; c.box = measure(img); chars.set(c.id, c); resolve(c); };
      img.onerror = () => resolve(null);
      img.src = c.src;
    });
  }

  // Placement on the 1080x1920 canvas: anchored to the bottom edge, centred on
  // the visible body, about 62% of the height (like the reference posts).
  function layout(c) {
    const b = c.box;
    const bw = b.x1 - b.x0, bh = b.y1 - b.y0;
    const s = Math.min(1190 / bh, 1040 / bw);
    const dw = c.img.naturalWidth * s, dh = c.img.naturalHeight * s;
    const x = W / 2 - (b.x0 + bw / 2) * s;
    const y = H - dh;
    const top = y + b.y0 * s, w = bw * s, h = bh * s;
    return { x, y, dw, dh, s, top, w, h, cx: W / 2,
             // rough face position: upper part of the body box
             fx: W / 2, fy: top + h * 0.27, r: Math.min(w * 0.24, h * 0.17) };
  }

  // ---------- text ----------
  function luminance(hex) {
    const n = parseInt(hex.slice(1), 16);
    const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
      v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
  }
  const textColor = () => (luminance(state.bg) > 0.42 ? INK : CREAM);

  function wrap(text, size, maxW) {
    ctx.font = `700 ${size}px Gaegu, "Comic Sans MS", cursive`;
    const words = text.split(/\s+/).filter(Boolean);
    const lines = [];
    let line = [];
    for (const w of words) {
      const test = [...line, w].join(' ');
      if (line.length && ctx.measureText(test).width > maxW) { lines.push(line); line = [w]; }
      else line.push(w);
    }
    if (line.length) lines.push(line);
    return lines;
  }
  function fitCaption(text) {
    let size = 96;
    let lines = wrap(text, size, 940);
    while ((lines.length > 4 || lines.some((l) => ctx.measureText(l.join(' ')).width > 960)) && size > 52) {
      size -= 4; lines = wrap(text, size, 940);
    }
    return { size, lines };
  }

  // ---------- one frame ----------
  function render(t, target = ctx) {
    const prev = G;
    G = target;
    target.save();
    try { renderFrame(Math.max(0, t), target); }
    catch (e) { console.error(e); }
    finally {
      target.restore();
      // never let a half-drawn frame leave the canvas transparent or blended
      target.setTransform(1, 0, 0, 1, 0, 0);
      target.globalAlpha = 1;
      target.globalCompositeOperation = 'source-over';
      G = prev;
    }
  }
  function renderFrame(t, target) {
    const c = chars.get(state.charId);
    const capText = (state.upper ? state.caption.toUpperCase() : state.caption).trim();
    if (capText) { const f = fitCaption(capText); captionBottom = 300 + f.lines.length * f.size * 1.08 + f.size * 0.3; }
    else captionBottom = 300;
    const mood = MOODS[c ? c.mood : 'shocked'];
    const D = state.duration;
    const g = target;

    g.save();
    g.fillStyle = state.bg;
    g.fillRect(0, 0, W, H);

    // whole-frame punch zoom for "shocked"
    let zoom = 1;
    if (mood.effect === 'pop') {
      const p1 = clamp((t - 0.55) / 0.35), p2 = clamp((t - D * 0.55) / 0.35);
      zoom += 0.07 * Math.sin(p1 * Math.PI) + 0.05 * Math.sin(p2 * Math.PI);
    }
    if (mood.effect === 'sideeye') zoom += 0.05 * easeOutCubic(clamp((t - 1) / (D - 1.5)));
    if (zoom !== 1) { g.translate(W / 2, H * 0.62); g.scale(zoom, zoom); g.translate(-W / 2, -H * 0.62); }

    jr = rng(state.seed * 1000 + Math.floor(t * 8));
    if (c) {
      const L = layout(c);
      drawEffect(mood.effect, 'back', t, L, g);
      drawCharacter(c, L, mood.effect, t, g);
      drawEffect(mood.effect, 'front', t, L, g);
    }
    g.restore();

    drawCaption(t, g);

    // grain over everything (multiplied so colours stay bold)
    g.save();
    g.globalAlpha = 0.12;
    g.globalCompositeOperation = 'multiply';
    g.drawImage(grains[Math.abs(Math.floor(t * 8)) % 3], 0, 0, W, H);
    g.restore();
  }

  function drawCharacter(c, L, effect, t, g) {
    // slide up from below with a little overshoot
    const enter = easeOutBack(clamp(t / 0.7));
    let dy = (1 - enter) * L.dh * 0.75;
    let dx = 0, rot = 0;
    let sx = 1, sy = 1 + 0.012 * Math.sin((t / 2.2) * Math.PI * 2); // breathing

    if (effect === 'shake') {
      const burst = Math.max(0, Math.sin(t * Math.PI / 0.9)) > 0.6 ? 1 : 0.25;
      dx += Math.sin(t * 61) * 9 * burst; dy += Math.cos(t * 47) * 4 * burst;
    } else if (effect === 'shiver') {
      dx += Math.sin(t * 80) * 4.5;
    } else if (effect === 'zzz') {
      rot = Math.sin(t * 1.3) * 0.035;
      sy += 0.01 * Math.sin(t * 2.6);
    } else if (effect === 'hearts') {
      const beat = (t % 1.1) / 1.1;
      const b = beat < 0.12 ? Math.sin((beat / 0.12) * Math.PI) : beat < 0.26 ? 0.6 * Math.sin(((beat - 0.12) / 0.14) * Math.PI) : 0;
      sx += 0.025 * b; sy += 0.025 * b;
    } else if (effect === 'sideeye') {
      rot = -0.03 * easeOutCubic(clamp((t - 0.9) / 0.8));
    } else if (effect === 'sweat') {
      dx += Math.sin(t * 3.1) * 6;
      sx -= 0.01; sy -= 0.01;
    } else if (effect === 'sparkle') {
      dy -= Math.abs(Math.sin(t * 2.4)) * 10;
    } else if (effect === 'coins') {
      rot = Math.sin(t * 2) * 0.012;
    } else if (effect === 'pop') {
      const p = clamp((t - 0.55) / 0.3);
      sy += 0.05 * Math.sin(p * Math.PI);
    } else if (effect === 'tears') {
      dy += Math.abs(Math.sin(t * 9)) * 3;
    }

    g.save();
    g.translate(L.cx + dx, H + dy);
    g.rotate(rot);
    g.scale(sx, sy);
    g.translate(-L.cx, -H);
    g.drawImage(c.img, L.x, L.y, L.dw, L.dh);
    g.restore();
  }

  // Effects. "back" layer is drawn behind the character, "front" over it.
  function drawEffect(effect, layer, t, L, g) {
    const r = rng(state.seed + effect.length * 31);
    const appear = clamp((t - 0.6) / 0.4);
    if (appear <= 0) return;
    g.save();
    g.globalAlpha = appear;
    const R = L.r;

    if (effect === 'shake' && layer === 'front') {
      // steam puffs from both sides of the head + a pulsing anger mark
      for (let side = -1; side <= 1; side += 2) {
        for (let k = 0; k < 3; k++) {
          const p = ((t * 0.9 + k / 3 + (side > 0 ? 0.15 : 0)) % 1);
          const x = L.fx + side * (R * 1.5 + p * 150), y = L.fy - R * 0.3 - p * 200;
          g.globalAlpha = appear * (1 - p);
          sketchPath(cloudPts(x, y, 38 + p * 62), { closed: true, fill: '#ffffff', line: 6 });
        }
      }
      g.globalAlpha = appear;
      const pulse = 1 + 0.18 * Math.max(0, Math.sin(t * 7));
      const ax = L.fx + R * 1.25, ay = L.top + R * 0.25, s = 34 * pulse;
      for (const [qx, qy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        sketchPath([[ax + qx * s * 0.25, ay + qy * s], [ax + qx * s * 0.3, ay + qy * s * 0.3], [ax + qx * s, ay + qy * s * 0.25]],
                   { line: 9, color: '#d62d20', jitter: 2 });
      }
    }

    if (effect === 'shiver') {
      // snowflakes: big ones in front, small ones behind
      const n = layer === 'back' ? 26 : 12;
      for (let i = 0; i < n; i++) {
        const sp = 0.6 + r() * 0.8, x0 = r() * W, ph = r();
        const s = layer === 'back' ? 10 + r() * 10 : 18 + r() * 14;
        const y = ((ph + t * sp * 0.22) % 1) * (H + 100) - 50;
        const x = x0 + Math.sin(t * 1.5 + i) * 30;
        for (let a = 0; a < 3; a++) {
          const ang = a * Math.PI / 3 + t * 0.6;
          sketchPath([[x - Math.cos(ang) * s, y - Math.sin(ang) * s], [x + Math.cos(ang) * s, y + Math.sin(ang) * s]],
                     { line: layer === 'back' ? 4 : 6, color: '#ffffff', jitter: 1.5, passes: 1 });
        }
      }
      if (layer === 'front') {
        // shiver marks by the shoulders
        for (let side = -1; side <= 1; side += 2) {
          const x = L.cx + side * (L.w * 0.52), y = L.top + L.h * 0.62;
          for (let k = 0; k < 3; k++) {
            const yy = y + k * 34;
            sketchPath([[x - 22, yy], [x - 8, yy - 9], [x + 6, yy + 6], [x + 22, yy - 4]], { line: 5, jitter: 2 });
          }
        }
      }
    }

    if (effect === 'tears' && layer === 'front') {
      // tears spraying out of both eyes in arcs
      for (let side = -1; side <= 1; side += 2) {
        for (let k = 0; k < 7; k++) {
          const p = ((t * 1.1 + k / 7) % 1);
          const vx = side * (170 + (k % 3) * 70);
          const x = L.fx + side * R * 0.55 + vx * p;
          const y = L.fy - R * 0.25 - 260 * p + 900 * p * p;
          g.globalAlpha = appear * (p < 0.85 ? 1 : (1 - p) / 0.15);
          sketchPath(dropPts(x, y, 15 + (k % 2) * 6), { closed: true, fill: '#8fd3ff', line: 4, jitter: 1.5 });
        }
      }
    }

    if (effect === 'hearts') {
      const n = layer === 'back' ? 10 : 6;
      for (let i = 0; i < n; i++) {
        const sp = 0.12 + r() * 0.12, ph = r();
        const x0 = layer === 'back' ? 80 + r() * (W - 160) : (i % 2 ? 70 + r() * 170 : W - 70 - r() * 170);
        const p = (ph + t * sp) % 1;
        const y = H + 80 - p * (H + 200);
        const x = x0 + Math.sin(t * 2 + i * 1.7) * 40;
        const s = (layer === 'back' ? 30 : 48) + r() * 22;
        const fill = pick(['#ff6b8b', '#e8364f', '#ffb3c6'], r);
        sketchPath(heartPts(x, y, s), { closed: true, fill, line: 5, jitter: 2 });
      }
    }

    if (effect === 'pop') {
      if (layer === 'back') {
        // burst of rays behind the head
        const grow = easeOutBack(clamp((t - 0.55) / 0.4));
        const n = 18;
        g.globalAlpha = appear * 0.9;
        g.beginPath(); g.rect(0, captionBottom + 30, W, H); g.clip();
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 + 0.1;
          const r0 = R * 2.1, r1 = r0 + (i % 2 ? 170 : 280) * grow;
          sketchPath([[L.fx + Math.cos(a) * r0, L.fy + Math.sin(a) * r0], [L.fx + Math.cos(a) * r1, L.fy + Math.sin(a) * r1]],
                     { line: 10, color: textColor() === INK ? INK : CREAM, jitter: 4, passes: 1 });
        }
      } else {
        // !! marks
        const s = easeOutBack(clamp((t - 0.6) / 0.35));
        for (let side = -1; side <= 1; side += 2) {
          const x = L.fx + side * (R * 1.9), y = L.top - 10;
          g.save(); g.translate(x, y); g.rotate(side * 0.25); g.scale(s, s);
          sketchPath([[0, -70], [-4, 10]], { line: 14, jitter: 2 });
          sketchCircle(-6, 42, 7, { fill: INK, line: 6, jitter: 1 });
          g.restore();
        }
      }
    }

    if (effect === 'sparkle' && layer === 'front') {
      for (let i = 0; i < 9; i++) {
        const a = r() * Math.PI * 2, d = R * (1.9 + r() * 1.4);
        const x = L.fx + Math.cos(a) * d * 1.3, y = L.fy - R * 0.4 + Math.sin(a) * d;
        const tw = Math.max(0, Math.sin(t * (2.5 + r() * 2) + r() * 6));
        if (tw < 0.05) continue;
        sketchPath(starPts(x, y, (40 + r() * 34) * tw), { closed: true, fill: '#ffd84a', line: 5, jitter: 1.5 });
      }
    }

    if (effect === 'sweat' && layer === 'front') {
      // one big drop sliding down the temple, small drops flicking off
      const p = (t * 0.5) % 1;
      const x = L.fx + R * 1.05, y = L.fy - R * 0.7 + p * R * 0.9;
      sketchPath(dropPts(x, y, 26), { closed: true, fill: '#8fd3ff', line: 5, jitter: 1.5 });
      for (let k = 0; k < 4; k++) {
        const q = ((t * 0.8 + k / 4) % 1);
        const side = k % 2 ? 1 : -1;
        const sx = L.fx + side * (R * 1.2 + q * 110), sy = L.top + R * 0.2 - q * 120 + q * q * 160;
        g.globalAlpha = appear * (1 - q);
        sketchPath(dropPts(sx, sy, 12), { closed: true, fill: '#8fd3ff', line: 4, jitter: 1 });
      }
    }

    if (effect === 'zzz' && layer === 'front') {
      for (let k = 0; k < 3; k++) {
        const p = ((t * 0.32 + k / 3) % 1);
        const s = 22 + p * 34;
        const x = L.fx + R * 1.2 + p * 150 + Math.sin(p * 6 + k) * 20, y = L.top + R * 0.5 - p * 230;
        g.globalAlpha = appear * Math.sin(p * Math.PI);
        sketchPath([[x - s, y - s], [x + s, y - s], [x - s, y + s], [x + s, y + s]], { line: 9, jitter: 2,
                    color: textColor() === INK ? INK : CREAM });
      }
    }

    if (effect === 'sideeye' && layer === 'front') {
      // "..." popping in beside the head, then glance lines
      for (let k = 0; k < 3; k++) {
        const on = clamp((t - 1.2 - k * 0.35) / 0.2);
        if (!on) continue;
        sketchCircle(L.fx + R * 1.6 + k * 58, L.top + R * 0.3, 17 * easeOutBack(on), { fill: textColor(), line: 0 });
      }
      const gl = clamp((t - 2.4) / 0.3);
      if (gl > 0) {
        g.globalAlpha = appear * gl;
        for (let k = 0; k < 3; k++) {
          const y = L.fy - R * 0.5 + k * 28;
          sketchPath([[L.fx - R * 1.4, y], [L.fx - R * 1.4 - 60 + k * 10, y + 4]], { line: 7, jitter: 2,
                      color: textColor() === INK ? INK : CREAM });
        }
      }
    }

    if (effect === 'coins') {
      g.beginPath(); g.rect(0, captionBottom + 20, W, H); g.clip();
      if (layer === 'back') {
        // coins raining down
        for (let i = 0; i < 14; i++) {
          const sp = 0.25 + r() * 0.25, ph = r(), x = 40 + r() * (W - 80);
          const y = ((ph + t * sp) % 1) * (H + 120) - 60;
          const squash = Math.abs(Math.cos(t * 3 + i));
          sketchPath(circlePts(x, y, 30, 30 * (0.3 + 0.7 * squash)), { closed: true, fill: '#f5c542', line: 5, jitter: 1.5 });
        }
      } else {
        // banknotes with little wings flying away
        for (let i = 0; i < 3; i++) {
          const p = ((t * 0.28 + i / 3) % 1);
          const lane = [130, W - 130, 130][i];
          const x = lane + Math.sin(p * 8 + i) * 40, y = H - 380 - p * (H - 380 - captionBottom - 60);
          g.globalAlpha = appear * Math.sin(p * Math.PI);
          g.save(); g.translate(x, y); g.rotate(Math.sin(p * 10 + i) * 0.25);
          sketchPath([[-50, -26], [50, -26], [50, 26], [-50, 26]], { closed: true, fill: '#9bd67c', line: 5, jitter: 1.5 });
          sketchCircle(0, 0, 12, { line: 4, jitter: 1 });
          const flap = Math.sin(t * 18 + i) * 14;
          sketchPath([[-46, -20], [-90, -50 - flap], [-70, -14]], { closed: true, fill: '#ffffff', line: 4, jitter: 1 });
          sketchPath([[46, -20], [90, -50 - flap], [70, -14]], { closed: true, fill: '#ffffff', line: 4, jitter: 1 });
          g.restore();
        }
      }
    }
    g.restore();
  }

  function drawCaption(t, g) {
    const text = (state.upper ? state.caption.toUpperCase() : state.caption).trim();
    const color = textColor();
    g.save();
    g.fillStyle = color;
    g.textBaseline = 'alphabetic';
    let lastWord = 0.5;
    if (text) {
      const { size, lines } = fitCaption(text);
      g.font = `700 ${size}px Gaegu, "Comic Sans MS", cursive`;
      const lh = size * 1.08;
      const startY = 300;
      const wr = rng(state.seed * 7);
      let i = 0;
      lines.forEach((words, li) => {
        const full = words.join(' ');
        let x = W / 2 - g.measureText(full).width / 2;
        const y = startY + li * lh + size;
        for (const w of words) {
          const at = 0.5 + i * 0.13;
          lastWord = at;
          const p = clamp((t - at) / 0.22);
          const ww = g.measureText(w).width;
          if (p > 0) {
            const s = easeOutBack(p);
            g.save();
            g.translate(x + ww / 2, y - size * 0.35);
            g.rotate((wr() - 0.5) * 0.06);
            g.scale(s, s);
            g.globalAlpha = clamp(p * 2);
            g.fillText(w, -ww / 2, size * 0.35);
            g.restore();
          } else wr();
          x += ww + g.measureText(' ').width;
          i++;
        }
      });
    }

    // ending line under the caption, near the end
    const ending = state.ending.trim();
    if (ending) {
      const at = Math.max(lastWord + 1.2, state.duration - 2.4);
      const p = clamp((t - at) / 0.4);
      if (p > 0) {
        g.globalAlpha = p;
        const size = 64;
        g.font = `700 ${size}px Gaegu, "Comic Sans MS", cursive`;
        const tw = g.measureText(ending).width;
        g.translate(W / 2, 250 - (1 - easeOutCubic(p)) * 20);
        g.fillText(ending, -tw / 2, -10);
      }
    }
    g.restore();
  }

  // ---------- playback ----------
  let playStart = performance.now();
  let rafId = 0;
  let exporting = false;

  function loop(now) {
    if (!exporting) {
      let t = Math.max(0, (now - playStart) / 1000);
      if (t > state.duration + 1.2) { playStart = now; t = 0; if (audio && audioPreview) startAudio(); }
      render(Math.min(t, state.duration));
    }
    rafId = requestAnimationFrame(loop);
  }
  let audioPreview = false;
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
        const t = (now - t0) / 1000;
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
    const name = `reel-${state.charId}-${new Date().toISOString().slice(0, 10)}.${ext}`;
    const a = $('download');
    a.href = url; a.download = name; a.hidden = false;
    const v = $('result');
    v.src = url; v.hidden = false;
    $('status').textContent = ext === 'mp4'
      ? `done! ${(blob.size / 1e6).toFixed(1)} MB mp4, ready for instagram.`
      : `done! saved as .webm (this browser can't make mp4). safari or chrome make mp4 directly.`;
    btn.disabled = false;
    exporting = false;
    playStart = performance.now();
  }

  function savePng() {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    render(state.duration - 0.2, c.getContext('2d'));
    c.toBlob((b) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(b);
      a.download = `reel-${state.charId}.png`;
      a.click();
    }, 'image/png');
  }

  // ---------- UI ----------
  function currentMood() { return MOODS[chars.get(state.charId)?.mood || 'shocked']; }

  function newCaption(r = Math.random) {
    const caps = currentMood().captions.filter((c) => c !== state.caption);
    state.caption = pick(caps, r);
    $('caption').value = state.caption;
    updatePost();
  }
  function updatePost() {
    const m = currentMood();
    $('post').value = `${state.caption}\n\n${m.post}\n.\n.\n${m.tags.join(' ')} #reels #moodreel`;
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
  function buildBgs() {
    const box = $('bgs');
    box.innerHTML = '';
    for (const col of ALL_BGS) {
      const b = document.createElement('button');
      b.className = 'swatch';
      b.type = 'button';
      b.style.background = col;
      b.title = col;
      b.setAttribute('aria-label', `background ${col}`);
      b.setAttribute('aria-pressed', String(col === state.bg));
      b.onclick = () => { state.bg = col; buildBgs(); replay(); };
      box.appendChild(b);
    }
  }
  function buildLengths() {
    const box = $('lengths');
    box.innerHTML = '';
    for (const s of [5, 7, 10]) {
      const b = document.createElement('button');
      b.className = 'chip';
      b.type = 'button';
      b.textContent = `${s} s`;
      b.setAttribute('aria-pressed', String(s === state.duration));
      b.onclick = () => { state.duration = s; buildLengths(); replay(); };
      box.appendChild(b);
    }
  }

  function selectChar(id, fresh, r = Math.random) {
    state.charId = id;
    if (fresh) {
      const m = currentMood();
      state.bg = pick(m.bgs, r);
      state.seed = Math.floor(r() * 1e6);
      newCaption(r);
    }
    buildMoods(); buildBgs();
    replay();
  }

  function randomise() {
    const ids = [...chars.keys()].filter((k) => k !== state.charId);
    selectChar(pick(ids), true);
  }
  function todaysPick() {
    // walks through every character once before repeating, one per day
    const day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
    const ids = [...chars.keys()];
    const r = rng(day);
    selectChar(ids[day % ids.length], true, r);
  }

  // ---------- custom characters (IndexedDB) ----------
  const DB = 'reel-maker', STORE = 'chars';
  function db() {
    return new Promise((res, rej) => {
      const q = indexedDB.open(DB, 1);
      q.onupgradeneeded = () => q.result.createObjectStore(STORE, { keyPath: 'id' });
      q.onsuccess = () => res(q.result);
      q.onerror = () => rej(q.error);
    });
  }
  async function dbAll() {
    try {
      const d = await db();
      return await new Promise((res) => {
        const q = d.transaction(STORE).objectStore(STORE).getAll();
        q.onsuccess = () => res(q.result || []);
        q.onerror = () => res([]);
      });
    } catch { return []; }
  }
  async function dbPut(rec) {
    const d = await db();
    return new Promise((res, rej) => {
      const tx = d.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(rec);
      tx.oncomplete = res; tx.onerror = () => rej(tx.error);
    });
  }

  // Cut out a white background: flood-fill near-white pixels from the top and
  // side edges, and trim the ragged bottom edge so the body meets the frame.
  function cutOut(img) {
    const scale = Math.min(1, 1400 / img.naturalWidth);
    const w = Math.round(img.naturalWidth * scale), h = Math.round(img.naturalHeight * scale);
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0, w, h);
    const id = g.getImageData(0, 0, w, h), d = id.data;
    const white = new Uint8Array(w * h);
    const rows = new Uint32Array(h);
    for (let i = 0; i < w * h; i++) {
      const r = d[i * 4], gg = d[i * 4 + 1], b = d[i * 4 + 2];
      const mn = Math.min(r, gg, b), mx = Math.max(r, gg, b);
      if (mn > 228 && mx - mn < 24) white[i] = 1; else rows[(i / w) | 0]++;
    }
    let bottom = h - 1;
    while (bottom > 0 && rows[bottom] < w * 0.25) bottom--;
    const crop = Math.max(10, Math.round(bottom - h * 0.025));
    const bg = new Uint8Array(w * h);
    const stack = [];
    const push = (x, y) => { const i = y * w + x; if (white[i] && !bg[i]) { bg[i] = 1; stack.push(i); } };
    for (let x = 0; x < w; x++) push(x, 0);
    for (let y = 0; y < crop; y++) { push(0, y); push(w - 1, y); }
    while (stack.length) {
      const i = stack.pop(), x = i % w, y = (i / w) | 0;
      if (x > 0) push(x - 1, y);
      if (x < w - 1) push(x + 1, y);
      if (y > 0) push(x, y - 1);
      if (y < crop - 1) push(x, y + 1);
    }
    for (let i = 0; i < w * h; i++) {
      const y = (i / w) | 0;
      if (bg[i] || y >= crop) d[i * 4 + 3] = 0;
      else {
        // soften the edge: pixels next to background get partial alpha
        const x = i % w;
        if ((x > 0 && bg[i - 1]) || (x < w - 1 && bg[i + 1]) || (y > 0 && bg[i - w]) || bg[i + w]) d[i * 4 + 3] = 140;
      }
    }
    g.putImageData(id, 0, 0);
    const out = document.createElement('canvas');
    out.width = w; out.height = crop;
    out.getContext('2d').drawImage(c, 0, 0);
    return new Promise((res) => out.toBlob(res, 'image/png'));
  }

  async function addCharacter(file) {
    const st = $('addStatus');
    st.textContent = 'cutting out the background…';
    try {
      const img = await new Promise((res, rej) => {
        const i = new Image();
        i.onload = () => res(i); i.onerror = rej;
        i.src = URL.createObjectURL(file);
      });
      const blob = await cutOut(img);
      const mood = $('addMood').value;
      const id = `custom-${Date.now()}`;
      await dbPut({ id, mood, blob });
      const c = await loadChar({ id, mood, src: URL.createObjectURL(blob), custom: true });
      if (!c) throw new Error('load');
      st.textContent = `added to ${MOODS[mood].label}! it's saved in this browser.`;
      selectChar(id, true);
    } catch (e) {
      st.textContent = 'that picture didn\'t work. try a png or jpg with a white background.';
    }
  }

  // ---------- wire up ----------
  function wire() {
    $('play').onclick = replay;
    $('random').onclick = randomise;
    $('today').onclick = todaysPick;
    $('export').onclick = exportVideo;
    $('png').onclick = savePng;
    $('newcap').onclick = () => { newCaption(); replay(); };
    $('caption').oninput = (e) => { state.caption = e.target.value; updatePost(); };
    $('caption').onchange = replay;
    $('upper').onchange = (e) => { state.upper = e.target.checked; replay(); };
    $('ending').value = state.ending;
    $('ending').oninput = (e) => { state.ending = e.target.value; };
    $('copy').onclick = async () => {
      try { await navigator.clipboard.writeText($('post').value); $('copy').textContent = '✓ copied'; }
      catch { $('post').select(); document.execCommand('copy'); $('copy').textContent = '✓ copied'; }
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
      $('audioName').textContent = `🎵 ${f.name} — it plays on replay and goes into the export.`;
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
    buildLengths();
    await Promise.all(CHARACTERS.map((c) => loadChar({ ...c, thumb: c.src.replace('.webp', '.thumb.webp') })));
    for (const rec of await dbAll()) {
      if (MOODS[rec.mood]) await loadChar({ id: rec.id, mood: rec.mood, src: URL.createObjectURL(rec.blob), custom: true });
    }
    try { await document.fonts.load('700 80px Gaegu'); } catch {}
    todaysPick();
    rafId = requestAnimationFrame(loop);
  }
  init();

  // for testing
  window.__reel = { state, render: (t) => render(t), chars, selectChar };
})();
