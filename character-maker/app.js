(() => {
  'use strict';

  const P = window.CHARACTER_PARTS;
  const SIZE = P.size;
  const PAPER = '#fbf6ea';
  const FONT = 'Gaegu';
  const STATS = [['cute', 'cuteness'], ['chaos', 'chaos'], ['brains', 'brains']];
  const STAT_MAX = 8;
  const INK = '#1d1d1f';
  const cats = P.categories;
  const catById = Object.fromEntries(cats.map(c => [c.id, c]));
  const zIndex = Object.fromEntries(P.zOrder.map((z, i) => [z, i]));

  const $ = id => document.getElementById(id);
  const canvas = $('canvas');
  const ctx = canvas.getContext('2d');

  // ---------------- state ----------------
  const defaults = () => ({
    ...Object.fromEntries(cats.map(c => [c.id, {
      option: c.defaultOption,
      color: c.defaultColor || (c.palette && c.palette[0]) || null,
    }])),
    stats: { cute: 6, chaos: 3, brains: 4 },
  });
  let state = defaults();
  let current = cats[0].id;
  const history = [];

  function commit(mutator) {
    history.push(JSON.stringify(state));
    if (history.length > 60) history.shift();
    mutator(state);
    refresh();
  }

  const colorFor = c => (c.colorFrom ? state[c.colorFrom].color : state[c.id].color) || '#ffffff';

  // ---------------- images ----------------
  const imgCache = new Map();
  function loadImg(src) {
    if (!imgCache.has(src)) {
      imgCache.set(src, new Promise(res => {
        const img = new Image();
        img.onload = () => res(img);
        img.onerror = () => { console.warn('Missing sprite:', src); res(null); };
        img.src = src;
      }));
    }
    return imgCache.get(src);
  }

  // Recolour a white "fill" sprite: multiply keeps any grey shading the artist drew.
  const tintCache = new Map();
  function tinted(img, color, size) {
    const key = img.src + '|' + color + '|' + size;
    let c = tintCache.get(key);
    if (c) { tintCache.delete(key); tintCache.set(key, c); return c; }
    c = document.createElement('canvas');
    c.width = c.height = size;
    const x = c.getContext('2d');
    x.drawImage(img, 0, 0, size, size);
    x.globalCompositeOperation = 'multiply';
    x.fillStyle = color;
    x.fillRect(0, 0, size, size);
    x.globalCompositeOperation = 'destination-in';
    x.drawImage(img, 0, 0, size, size);
    tintCache.set(key, c);
    if (tintCache.size > 120) tintCache.delete(tintCache.keys().next().value);
    return c;
  }

  // ---------------- composing ----------------
  // Returns the list of layers to draw, sorted bottom -> top.
  function layersFor(st, onlyCat) {
    const out = [];
    let order = 0;
    const push = (layers, color, lineOpacity) => layers.forEach(l => out.push({ ...l, color, lineOpacity, order: order++ }));
    if (!onlyCat) push(P.base.layers, st[P.base.colorFrom].color, 1);
    const hat = catById.hat && catById.hat.options.find(o => o.id === st.hat.option);
    for (const c of cats) {
      if (onlyCat && c.id !== onlyCat) continue;
      const opt = c.options.find(o => o.id === st[c.id].option);
      if (!opt) continue;
      // A hat that covers the top of the head hides ears that sit up there.
      if (!onlyCat && opt.top && hat && hat.coversTop) continue;
      const color = c.colorFrom ? st[c.colorFrom].color : st[c.id].color;
      push(opt.layers, color || '#ffffff', c.lineOpacity);
    }
    return out.sort((a, b) => (zIndex[a.z] - zIndex[b.z]) || (a.order - b.order));
  }

  async function preload(layers) {
    await Promise.all(layers.flatMap(l => [l.fill, l.line].filter(Boolean).map(loadImg)));
  }

  async function draw(target, size, layers) {
    await preload(layers);
    for (const l of layers) {
      if (l.fill) {
        const img = await loadImg(l.fill);
        if (img) target.drawImage(tinted(img, l.color, size), 0, 0, size, size);
      }
      if (l.line) {
        const img = await loadImg(l.line);
        if (img) {
          target.globalAlpha = l.lineOpacity;
          target.drawImage(img, 0, 0, size, size);
          target.globalAlpha = 1;
        }
      }
    }
  }

  let renderToken = 0;
  async function render() {
    const token = ++renderToken;
    const layers = layersFor(state);
    await preload(layers);
    if (token !== renderToken) return;
    const off = document.createElement('canvas');
    off.width = off.height = SIZE;
    const o = off.getContext('2d');
    o.fillStyle = PAPER;
    o.fillRect(0, 0, SIZE, SIZE);
    await draw(o, SIZE, layers);
    if (token !== renderToken) return;
    ctx.clearRect(0, 0, SIZE, SIZE);
    ctx.drawImage(off, 0, 0);
    $('loading').classList.add('done');
  }

  // ---------------- thumbnails ----------------
  const THUMB_WORK = 300;
  function cropToContent(src, pad) {
    const w = src.width;
    const data = src.getContext('2d').getImageData(0, 0, w, w).data;
    let x0 = w, y0 = w, x1 = -1, y1 = -1;
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 20) {
        if (x < x0) x0 = x; if (x > x1) x1 = x;
        if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    if (x1 < 0) return [0, 0, w];
    const side = Math.max(x1 - x0, y1 - y0) + pad * 2;
    return [(x0 + x1) / 2 - side / 2, (y0 + y1) / 2 - side / 2, side];
  }

  let thumbToken = 0;
  async function renderThumbs() {
    const token = ++thumbToken;
    const c = catById[current];
    for (const btn of $('options').querySelectorAll('canvas[data-opt]')) {
      const st = { ...state, [c.id]: { ...state[c.id], option: btn.dataset.opt } };
      const work = document.createElement('canvas');
      work.width = work.height = THUMB_WORK;
      await draw(work.getContext('2d'), THUMB_WORK, layersFor(st, c.id));
      if (token !== thumbToken) return;
      const [sx, sy, side] = c.id === 'scene' ? [0, 0, THUMB_WORK] : cropToContent(work, 10);
      const t = btn.getContext('2d');
      t.clearRect(0, 0, btn.width, btn.height);
      t.drawImage(work, sx, sy, side, side, 0, 0, btn.width, btn.height);
    }
  }

  // ---------------- UI ----------------
  function buildTabs() {
    const tabs = $('tabs');
    tabs.innerHTML = '';
    for (const c of cats) {
      const b = document.createElement('button');
      b.className = 'tab';
      b.textContent = c.label;
      b.setAttribute('role', 'tab');
      b.dataset.cat = c.id;
      b.addEventListener('click', () => { current = c.id; refresh(); });
      tabs.appendChild(b);
    }
  }

  let builtFor = null;
  function buildOptions() {
    const c = catById[current];
    const box = $('options');
    if (builtFor !== current) {
      builtFor = current;
      box.innerHTML = '';
      const ids = (c.allowNone ? [null] : []).concat(c.options.map(o => o.id));
      for (const id of ids) {
        const b = document.createElement('button');
        b.className = 'opt';
        b.setAttribute('role', 'option');
        b.dataset.opt = id === null ? '' : id;
        b.setAttribute('aria-label', id === null ? 'none' : id);
        if (id === null) {
          b.innerHTML = '<span class="none">none</span>';
        } else {
          const cv = document.createElement('canvas');
          cv.width = cv.height = 150;
          cv.dataset.opt = id;
          b.appendChild(cv);
        }
        b.addEventListener('click', () => {
          const v = b.dataset.opt || null;
          if (state[c.id].option !== v) commit(s => { s[c.id] = { ...s[c.id], option: v }; });
        });
        box.appendChild(b);
      }
    }
    for (const b of box.children) {
      const sel = (b.dataset.opt || null) === state[c.id].option;
      b.setAttribute('aria-selected', sel);
    }
  }

  function buildSwatches() {
    const c = catById[current];
    const box = $('swatches');
    box.innerHTML = '';
    const owner = c.colorFrom ? catById[c.colorFrom] : c;
    const pal = owner.palette;
    box.classList.toggle('empty', !pal);
    document.querySelector('.swatch-lbl').hidden = !pal;
    if (!pal) return;
    for (const col of pal) {
      const b = document.createElement('button');
      b.className = 'sw';
      b.style.background = col;
      b.setAttribute('role', 'option');
      b.setAttribute('aria-label', 'colour ' + col);
      b.setAttribute('aria-selected', state[owner.id].color === col);
      b.addEventListener('click', () => {
        // Picking a colour while this part is "none" switches on its first option,
        // so the colour has something to show on (e.g. scene -> plain background).
        const needsOption = state[c.id].option === null && c.options.length;
        if (state[owner.id].color === col && !needsOption) return;
        commit(s => {
          s[owner.id] = { ...s[owner.id], color: col };
          if (needsOption) s[c.id] = { ...s[c.id], option: c.options[0].id };
        });
      });
      box.appendChild(b);
    }
  }

  function buildStats() {
    const box = $('stats');
    box.innerHTML = '';
    for (const [key, label] of STATS) {
      const row = document.createElement('div');
      row.className = 'stat';
      const name = document.createElement('div');
      name.className = 'lbl';
      name.textContent = label + ':';
      const bar = document.createElement('div');
      bar.className = 'bar';
      bar.setAttribute('role', 'group');
      bar.setAttribute('aria-label', label);
      for (let i = 1; i <= STAT_MAX; i++) {
        const cell = document.createElement('button');
        cell.className = 'cell';
        cell.setAttribute('aria-label', `${label} ${i} of ${STAT_MAX}`);
        cell.setAttribute('aria-pressed', i <= state.stats[key]);
        cell.addEventListener('click', () => {
          const v = state.stats[key] === i ? i - 1 : i; // tap the last filled cell to lower it
          commit(s => { s.stats = { ...s.stats, [key]: v }; });
        });
        bar.appendChild(cell);
      }
      row.append(name, bar);
      box.appendChild(row);
    }
  }

  function refresh() {
    for (const t of $('tabs').children) t.setAttribute('aria-selected', t.dataset.cat === current);
    $('optLabel').textContent = catById[current].label + ':';
    buildStats();
    buildOptions();
    buildSwatches();
    $('undo').disabled = history.length === 0;
    render();
    renderThumbs();
  }

  function step(dir) {
    const c = catById[current];
    const ids = (c.allowNone ? [null] : []).concat(c.options.map(o => o.id));
    const i = ids.indexOf(state[c.id].option);
    const next = ids[(i + dir + ids.length) % ids.length];
    commit(s => { s[c.id] = { ...s[c.id], option: next }; });
  }

  const pick = a => a[Math.floor(Math.random() * a.length)];
  const NONE_CHANCE = { head: 0, eyes: 0, mouth: 0.05, nose: 0.15, hair: 0.12, shirt: 0.1, ears: 0.55, face: 0.4, hat: 0.45, item: 0.55, scene: 0.1 };
  function randomise() {
    commit(s => {
      for (const c of cats) {
        const noneP = c.allowNone ? (NONE_CHANCE[c.id] ?? 0.3) : 0;
        s[c.id] = {
          option: Math.random() < noneP ? null : pick(c.options).id,
          color: c.palette ? pick(c.palette) : null,
        };
      }
      s.stats = Object.fromEntries(STATS.map(([k]) => [k, 1 + Math.floor(Math.random() * STAT_MAX)]));
    });
  }

  // ---------------- saving ----------------
  const charName = () => $('name').value.trim();

  // The saved picture is a little character card: name, portrait and stats.
  async function finalImage() {
    await render(); // make sure the on-screen canvas is up to date
    try { await document.fonts.load(`700 80px ${FONT}`); } catch (e) { /* falls back */ }
    const W = 1000, H = 1380;
    const out = document.createElement('canvas');
    out.width = W; out.height = H;
    const o = out.getContext('2d');
    o.fillStyle = PAPER;
    o.fillRect(0, 0, W, H);
    o.strokeStyle = INK;
    o.lineJoin = 'round';
    o.lineWidth = 10; o.strokeRect(22, 22, W - 44, H - 44);
    o.lineWidth = 4;  o.strokeRect(42, 42, W - 84, H - 84);

    o.fillStyle = INK;
    o.textAlign = 'center';
    o.textBaseline = 'alphabetic';
    const title = (charName() || 'a little me').toUpperCase();
    let fs = 96;
    o.font = `700 ${fs}px ${FONT}, "Comic Sans MS", cursive`;
    while (o.measureText(title).width > W - 200 && fs > 40) { fs -= 4; o.font = `700 ${fs}px ${FONT}, "Comic Sans MS", cursive`; }
    o.fillText(title, W / 2, 150);
    o.lineWidth = 6; o.lineCap = 'round';
    o.beginPath(); o.moveTo(W / 2 - 120, 176); o.quadraticCurveTo(W / 2, 186, W / 2 + 120, 174); o.stroke();

    const px = 90, py = 210, ps = 820;
    o.drawImage(canvas, px, py, ps, ps);
    o.lineWidth = 10; o.strokeRect(px, py, ps, ps);

    let y = py + ps + 60;
    o.textAlign = 'left';
    o.font = `700 46px ${FONT}, "Comic Sans MS", cursive`;
    for (const [key, label] of STATS) {
      o.fillStyle = INK;
      o.fillText(label.toUpperCase() + ':', px, y + 36);
      const bx = 400, bw = W - 90 - bx, bh = 46, cw = bw / STAT_MAX;
      for (let i = 0; i < STAT_MAX; i++) {
        o.fillStyle = i < state.stats[key] ? '#5d5a55' : '#fffdf6';
        o.fillRect(bx + i * cw, y, cw, bh);
      }
      o.lineWidth = 4;
      for (let i = 1; i < STAT_MAX; i++) { o.beginPath(); o.moveTo(bx + i * cw, y); o.lineTo(bx + i * cw, y + bh); o.stroke(); }
      o.lineWidth = 6; o.strokeRect(bx, y, bw, bh);
      y += 80;
    }
    return out;
  }

  const fileName = () => (charName().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'my-character') + '.png';

  let currentBlob = null;
  const wantsShare = file => !!(navigator.canShare && navigator.canShare({ files: [file] }) && matchMedia('(pointer: coarse)').matches);

  async function openSave() {
    const out = await finalImage();
    out.setAttribute('role', 'img');
    out.setAttribute('aria-label', 'Your finished character');
    $('result').replaceChildren(out);
    currentBlob = null;
    $('download').disabled = true;
    $('download').textContent = 'Download';
    $('modal').hidden = false;
    $('back').focus();
    currentBlob = await new Promise(r => out.toBlob(r, 'image/png'));
    const file = new File([currentBlob], fileName(), { type: 'image/png' });
    $('download').textContent = wantsShare(file) ? 'Save to Photos' : 'Download';
    $('download').disabled = false;
  }

  async function download() {
    if (!currentBlob) return;
    const file = new File([currentBlob], fileName(), { type: 'image/png' });
    if (wantsShare(file)) {
      try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(currentBlob);
    a.download = fileName();
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  // ---------------- wire up ----------------
  $('prev').addEventListener('click', () => step(-1));
  $('next').addEventListener('click', () => step(1));
  $('random').addEventListener('click', randomise);
  $('reset').addEventListener('click', () => commit(s => Object.assign(s, defaults())));
  $('name').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });
  $('undo').addEventListener('click', () => { if (history.length) { state = JSON.parse(history.pop()); refresh(); } });
  $('save').addEventListener('click', openSave);
  $('download').addEventListener('click', download);
  $('back').addEventListener('click', () => { $('modal').hidden = true; });
  $('modal').addEventListener('click', e => { if (e.target === $('modal')) $('modal').hidden = true; });
  document.addEventListener('keydown', e => {
    if (!$('modal').hidden) { if (e.key === 'Escape') $('modal').hidden = true; return; }
    if (e.target.closest('input, textarea')) return; // typing a name shouldn't flip parts
    if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'ArrowRight') step(1);
    else if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); $('undo').click(); }
  });

  buildTabs();
  refresh();
})();
