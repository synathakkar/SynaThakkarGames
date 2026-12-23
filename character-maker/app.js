(() => {
  'use strict';

  const P = window.CHARACTER_PARTS;
  const SIZE = P.size;
  const PAPER = '#fbeadb'; // soft cream paper
  const FONT = 'Gaegu';
  const INK = '#231c1e';
  const cats = P.categories;
  const catById = Object.fromEntries(cats.map(c => [c.id, c]));
  const zIndex = Object.fromEntries(P.zOrder.map((z, i) => [z, i]));

  // "About me" bits for the card. \uFE0E keeps the zodiac symbols as plain text, not emoji.
  const ZODIAC = [['aries', '\u2648'], ['taurus', '\u2649'], ['gemini', '\u264A'], ['cancer', '\u264B'], ['leo', '\u264C'], ['virgo', '\u264D'],
    ['libra', '\u264E'], ['scorpio', '\u264F'], ['sagittarius', '\u2650'], ['capricorn', '\u2651'], ['aquarius', '\u2652'], ['pisces', '\u2653']]
    .map(([id, sym]) => ({ id, sym: sym + '\uFE0E' }));
  const TRAITS = ['snack goblin', 'chronically online', 'main character', 'plant parent', 'sleepy forever', 'chaos gremlin',
    'overthinker', 'cat person', 'dog person', 'coffee addict', 'night owl', 'drama queen', 'bookworm', 'gamer', 'big hugger', 'always late'];
  const MAX_TRAITS = 3;
  const TAG_COLORS = ['#f6d9a8', '#f4b6c2', '#b9dcf2', '#c7e6b4', '#d9c6ef'];

  const $ = id => document.getElementById(id);
  const canvas = $('canvas');
  const ctx = canvas.getContext('2d');

  // ---------------- state ----------------
  const defaults = () => ({
    ...Object.fromEntries(cats.map(c => [c.id, {
      option: c.defaultOption,
      color: c.defaultColor || (c.palette && c.palette[0]) || null,
    }])),
    zodiac: null,
    traits: [],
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
  const imgCache = new Map(); // src -> promise
  const ready = new Map();    // src -> loaded image, so drawing never has to wait halfway
  function loadImg(src) {
    if (!imgCache.has(src)) {
      imgCache.set(src, new Promise(res => {
        // a dropped connection shouldn't leave a hole in the picture: try a couple more times
        const attempt = n => {
          const img = new Image();
          img.onload = () => { ready.set(src, img); res(img); };
          img.onerror = () => {
            if (n < 2) { setTimeout(attempt, 400 * (n + 1), n + 1); return; }
            console.warn('Missing sprite:', src);
            imgCache.delete(src);
            res(null);
          };
          img.src = src;
        };
        attempt(0);
      }));
    }
    return imgCache.get(src);
  }

  // Work canvases are shared: drawing runs start to finish without pausing, so nothing overlaps.
  const spare = new Map();
  function scratch(name, size) {
    const key = name + size;
    if (!spare.has(key)) {
      const c = document.createElement('canvas');
      c.width = c.height = size;
      spare.set(key, c);
    }
    const c = spare.get(key), x = c.getContext('2d');
    x.globalCompositeOperation = 'source-over';
    x.globalAlpha = 1;
    x.clearRect(0, 0, size, size);
    return c;
  }

  // Recolour a white "fill" sprite. The most recent ones are kept, up to a fixed amount of memory.
  const TINT_BUDGET = 16e6; // pixels
  const tintCache = new Map();
  let tintUsed = 0;
  function tinted(img, l, size) {
    const key = l.fill + '|' + l.z + '|' + l.color + '|' + size;
    let c = tintCache.get(key);
    if (c) { tintCache.delete(key); tintCache.set(key, c); return c; }
    c = document.createElement('canvas');
    c.width = c.height = size;
    const x = c.getContext('2d');
    x.drawImage(img, 0, 0, size, size);
    if (l.z === 'scene') {
      x.globalCompositeOperation = 'multiply'; // backgrounds keep their own light and dark areas
      x.fillStyle = l.color;
      x.fillRect(0, 0, size, size);
      x.globalCompositeOperation = 'destination-in';
      x.drawImage(img, 0, 0, size, size);
    } else {
      x.globalCompositeOperation = 'source-in';
      x.fillStyle = l.color;
      x.fillRect(0, 0, size, size);
    }
    x.globalCompositeOperation = 'source-over';
    Sketch.finish(x, { img, src: l.fill, z: l.z }, size, l.color, scratch('shade', size)); // shadow side, streaks, hair strands
    tintCache.set(key, c);
    tintUsed += size * size;
    while (tintUsed > TINT_BUDGET && tintCache.size > 1) {
      const [k, old] = tintCache.entries().next().value;
      tintCache.delete(k);
      tintUsed -= old.width * old.height;
      old.width = old.height = 0; // hands the memory back straight away on phones
    }
    return c;
  }

  // ---------------- composing ----------------
  // A placement is { sx, sy, x, y }: scale the 1000px sprite, then move it.
  const placeAt = (sx, sy, ax, ay, dx = 0, dy = 0) => ({ sx, sy, x: ax * (1 - sx) + dx, y: ay * (1 - sy) + dy });
  const then = (p, q) => ({ sx: p.sx * q.sx, sy: p.sy * q.sy, x: p.x * q.sx + q.x, y: p.y * q.sy + q.y });
  const HERE = { sx: 1, sy: 1, x: 0, y: 0 };
  // Bigger head, smaller shoulders, shorter neck.
  const HEAD_POSE = placeAt(1.15, 1.15, 500, 585, 0, 75);
  const BODY_POSE = placeAt(0.9, 0.9, 500, 1000);
  // Hair, ears and hats are drawn for the round head. head.fitX says how much wider or narrower
  // this head is, head.hatY how much lower its top sits, so they can follow it.
  // hat.fit = { sx, sy, base, dy }: resize a hat around its brim and nudge it up or down.
  function poseFor(z, head, hat, ears) {
    if (z === 'scene' || z === 'item') return HERE;
    if (z === 'body' || z === 'neck' || z === 'shirt') return BODY_POSE;
    const fx = (head && head.fitX) || 1, top = (head && head.hatY) || 0;
    if (z === 'hairBack' || z === 'hairFront' || z === 'ears') {
      const f = (z === 'ears' && ears && ears.fit) || {};
      return then(placeAt(fx, f.sy || 1, 500, f.base || 400, 0, top), HEAD_POSE);
    }
    if (z === 'hat') {
      const f = (hat && hat.fit) || {}, hx = 1 + (fx - 1) * 0.6;
      return then(placeAt((f.sx || 1) * hx, f.sy || 1, 500, f.base || 300, 0, top + (f.dy || 0)), HEAD_POSE);
    }
    return HEAD_POSE;
  }
  function place(target, img, size, p, dy = 0) {
    const k = size / SIZE;
    target.imageSmoothingQuality = 'high';
    target.drawImage(img, p.x * k, (p.y + dy) * k, size * p.sx, size * p.sy);
  }

  // Where a hat's brim ends or a hairstyle starts, column by column (see shapes.js). Used to tuck
  // hair, ears and the top of the head under a hat, and the scalp under hair.
  const SHAPES = window.CHARACTER_SHAPES;
  function edgeOf(layers, side) {
    const cols = new Map();
    let pose = null;
    for (const l of layers) {
      const e = SHAPES.edges[l.fill];
      if (!e) continue;
      pose = l.pose;
      e.y.forEach((y, i) => {
        if (y === null) return;
        const x = e.x + i * 4, was = cols.get(x);
        cols.set(x, was === undefined ? y : side === 'top' ? Math.min(was, y) : Math.max(was, y));
      });
    }
    if (!cols.size) return null;
    return [...cols].sort((a, b) => a[0] - b[0]).map(([x, y]) => [(x * pose.sx + pose.x) / SIZE, (y * pose.sy + pose.y) / SIZE]);
  }
  // Rubs out everything above that edge. `inset` keeps the cut safely hidden behind the line.
  function eraseAbove(x, pts, size, inset, wholeWidth) {
    x.save();
    x.globalCompositeOperation = 'destination-out';
    x.beginPath();
    const m = inset * size / SIZE, a = pts[0], b = pts[pts.length - 1];
    const from = wholeWidth ? 0 : a[0] * size, to = wholeWidth ? size : b[0] * size;
    x.moveTo(from, 0);
    x.lineTo(from, a[1] * size + m);
    for (const [px, py] of pts) x.lineTo(px * size, py * size + m);
    x.lineTo(to, b[1] * size + m);
    x.lineTo(to, 0);
    x.closePath();
    x.fill();
    x.restore();
  }

  // Rosy cheeks on everyone, mixed from the skin colour so they suit every tone.
  const CHEEKS = 'assets/sprites/face/blush-fill.png';

  // Returns the list of layers to draw, sorted bottom -> top.
  function layersFor(st, onlyCat) {
    const out = [];
    let order = 0;
    const push = (layers, color, cat) => layers.forEach(l => out.push({ ...l, color, cat, pose: HERE, order: order++ }));
    const skin = st[P.base.colorFrom].color;
    if (!onlyCat) push(P.base.layers, skin);
    if (!onlyCat && st.face.option !== 'blush') push([{ z: 'eyes', fill: CHEEKS }], Sketch.mix(skin, '#f2553d', 0.42));
    const hat = catById.hat && catById.hat.options.find(o => o.id === st.hat.option);
    const head = !onlyCat && catById.head && catById.head.options.find(o => o.id === st.head.option);
    for (const c of cats) {
      if (onlyCat && c.id !== onlyCat) continue;
      const opt = c.options.find(o => o.id === st[c.id].option);
      if (!opt) continue;
      // A hat that covers the top of the head hides ears that sit up there.
      if (!onlyCat && opt.top && hat && hat.coversTop) continue;
      let color = c.colorFrom ? st[c.colorFrom].color : st[c.id].color;
      if (!onlyCat && opt.id === 'blush') color = Sketch.mix(skin, color, 0.55); // sits in the skin, not on top of it
      // a party hat sits right where a bun or mohawk would be, so it takes its place
      const layers = !onlyCat && hat && hat.tuck && opt.knot ? opt.layers.filter(l => l.z !== opt.knot) : opt.layers;
      push(layers, color || '#ffffff', c.id);
    }
    if (!onlyCat) {
      const ears = catById.ears.options.find(o => o.id === st.ears.option);
      const headFill = head && head.layers.find(l => l.fill);
      for (const l of out) {
        l.pose = poseFor(l.z, head, hat, ears);
        // cheeks move in on narrow faces so they don't spill off the edge
        if (l.fill === CHEEKS && head && head.fitX < 1) l.pose = then(placeAt(head.fitX, 1, 500, 0), HEAD_POSE);
        if (l.z === 'neck' && headFill) l.castBy = headFill.fill; // the chin throws a shadow on the neck
      }
      // coversTop hats hide everything above the brim
      const hatLayers = hat && hat.coversTop ? out.filter(l => l.z === 'hat') : null;
      const hair = catById.hair.options.find(o => o.id === st.hair.option);
      const cap = hair && !hair.partial ? out.filter(l => l.z === 'hairFront') : null;
      for (const l of out) {
        if (hatLayers && ['ears', 'head', 'hairBack', 'hairFront'].includes(l.z)) l.underHat = hatLayers;
        if (cap && l.z === 'head') l.underHair = cap; // no scalp poking out past the hair
      }
    }
    return out.sort((a, b) => (zIndex[a.z] - zIndex[b.z]) || (a.order - b.order));
  }

  async function preload(layers) {
    await Promise.all(layers.flatMap(l => [l.fill, l.art, l.line, l.castBy].filter(Boolean).map(loadImg)));
  }

  // Background doodles: a deeper tone on light backgrounds, a lighter one on dark.
  const doodle = c => (Sketch.lum(c) > 120 ? Sketch.deepen(c) : Sketch.mix(c, '#fbeadb', 0.35));

  function chinShadow(target, size, l, neckImg) {
    const headImg = ready.get(l.castBy);
    if (!headImg) return;
    const c = scratch('chin', size), x = c.getContext('2d');
    place(x, neckImg, size, l.pose);
    x.globalCompositeOperation = 'source-in';
    place(x, headImg, size, HEAD_POSE, 35);
    x.fillStyle = Sketch.shade(l.color, 0.42);
    x.fillRect(0, 0, size, size);
    target.drawImage(c, 0, 0);
  }

  function drawLayer(target, size, l) {
    const fill = ready.get(l.fill), art = ready.get(l.art), line = ready.get(l.line);
    if (fill) place(target, tinted(fill, l, size), size, l.pose);
    if (fill && l.castBy) chinShadow(target, size, l, fill);
    if (art) place(target, art, size, l.pose);
    if (line) place(target, Sketch.line(line, size, l.line, l.z === 'scene' ? doodle(l.color) : null), size, l.pose);
  }

  // Needs preload(layers) first. Never waits, so two quick clicks can't mix their pictures.
  function draw(target, size, layers) {
    for (const l of layers) {
      if (!l.underHat && !l.underHair) { drawLayer(target, size, l); continue; }
      const c = scratch('layer', size), x = c.getContext('2d');
      drawLayer(x, size, l);
      const hat = l.underHat && edgeOf(l.underHat, 'bottom');
      if (hat) eraseAbove(x, hat, size, -2, true);
      const hair = l.underHair && edgeOf(l.underHair, 'top');
      if (hair) eraseAbove(x, hair, size, 2, false);
      target.drawImage(c, 0, 0);
    }
  }

  let renderToken = 0;
  async function render() {
    const token = ++renderToken;
    const layers = layersFor(state);
    await preload(layers);
    if (token !== renderToken) return;
    const off = scratch('page', SIZE), o = off.getContext('2d');
    o.fillStyle = PAPER;
    o.fillRect(0, 0, SIZE, SIZE);
    draw(o, SIZE, layers);
    ctx.drawImage(off, 0, 0);
    $('loading').classList.add('done');
  }

  // ---------------- thumbnails ----------------
  const THUMB_WORK = 300;
  function cropFor(cat, opt, pad) {
    const b = SHAPES.boxes[cat + opt], k = THUMB_WORK / SIZE;
    if (!b) return [0, 0, THUMB_WORK];
    const side = Math.max(b[2] - b[0], b[3] - b[1]) * k + pad * 2;
    return [(b[0] + b[2]) / 2 * k - side / 2, (b[1] + b[3]) / 2 * k - side / 2, side];
  }

  let thumbToken = 0, thumbsFor = '';
  async function renderThumbs() {
    const c = catById[current];
    // Thumbnails only change with the part or its colour, so leave them alone otherwise.
    const key = current + '|' + colorFor(c);
    if (key === thumbsFor) return;
    thumbsFor = key;
    const token = ++thumbToken;
    await preload(c.options.flatMap(o => o.layers));
    if (token !== thumbToken) return;
    for (const btn of $('options').querySelectorAll('canvas[data-opt]')) {
      const st = { ...state, [c.id]: { ...state[c.id], option: btn.dataset.opt } };
      await new Promise(r => setTimeout(r)); // let clicks and scrolling through between thumbnails
      if (token !== thumbToken) return;
      const work = scratch('thumb', THUMB_WORK);
      draw(work.getContext('2d'), THUMB_WORK, layersFor(st, c.id));
      const [sx, sy, side] = cropFor(c.id, btn.dataset.opt, 10);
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
      box.scrollLeft = box.scrollTop = 0;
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
    // Colour only tints fill layers. Hide the swatches when no option in this part can take
    // colour (e.g. eyes), and grey them out when the chosen option has nothing to tint.
    const takesColour = o => o && o.layers.some(l => l.fill);
    const anyColour = c.options.some(takesColour);
    const pal = anyColour ? owner.palette : null;
    box.classList.toggle('empty', !pal);
    document.querySelector('.swatch-lbl').hidden = !pal;
    if (!pal) return;
    const sel = c.options.find(o => o.id === state[c.id].option) || c.options[0];
    const off = !takesColour(sel);
    box.classList.toggle('off', off);
    box.title = off ? "This one can't be recoloured" : '';
    for (const col of pal) {
      const b = document.createElement('button');
      b.className = 'sw';
      b.style.background = col;
      b.setAttribute('role', 'option');
      b.setAttribute('aria-label', 'colour ' + col);
      b.setAttribute('aria-selected', state[owner.id].color === col);
      b.disabled = off;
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

  function chip(html, pressed, onClick) {
    const b = document.createElement('button');
    b.className = 'chip';
    b.innerHTML = html;
    b.setAttribute('aria-pressed', pressed);
    b.addEventListener('click', onClick);
    return b;
  }

  function buildAbout() {
    $('zodiac').replaceChildren(...ZODIAC.map(z => chip(`<span class="sym" aria-hidden="true">${z.sym}</span>${z.id}`, state.zodiac === z.id,
      () => commit(s => { s.zodiac = s.zodiac === z.id ? null : z.id; }))));
    $('traits').replaceChildren(...TRAITS.map(t => chip(t, state.traits.includes(t), () => commit(s => {
      if (s.traits.includes(t)) s.traits = s.traits.filter(x => x !== t);
      else s.traits = [...s.traits, t].slice(-MAX_TRAITS); // a 4th pick replaces the oldest
    }))));
  }

  function refresh() {
    for (const t of $('tabs').children) t.setAttribute('aria-selected', t.dataset.cat === current);
    showTab();
    $('optLabel').textContent = catById[current].label + ':';
    buildOptions();
    buildSwatches();
    buildAbout();
    $('undo').disabled = history.length === 0;
    render();
    renderThumbs();
  }

  // On phones the parts sit in one swipeable row: keep the chosen one in view, and fade the edge
  // only while there is more to swipe to.
  let shownTab = null;
  function showTab() {
    if (shownTab === current) return;
    shownTab = current;
    const row = $('tabs'), t = [...row.children].find(b => b.dataset.cat === current);
    row.scrollLeft += t.getBoundingClientRect().left - row.getBoundingClientRect().left - (row.clientWidth - t.offsetWidth) / 2;
    tabEdge();
  }
  function tabEdge() {
    const row = $('tabs');
    row.classList.toggle('end', row.scrollLeft + row.clientWidth >= row.scrollWidth - 4);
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
  function shuffle(s) {
    for (const c of cats) {
      const noneP = c.allowNone ? (NONE_CHANCE[c.id] ?? 0.3) : 0;
      s[c.id] = {
        option: Math.random() < noneP ? null : pick(c.options).id,
        // mostly natural skin tones (the first six), with the odd blue or green friend
        color: !c.palette ? null : pick(c.id === 'head' && Math.random() < 0.8 ? c.palette.slice(0, 6) : c.palette),
      };
    }
    s.zodiac = pick(ZODIAC).id;
    s.traits = [...TRAITS].sort(() => Math.random() - 0.5).slice(0, 2 + Math.floor(Math.random() * 2));
    return s;
  }
  const randomise = () => commit(shuffle);

  // ---------------- saving ----------------
  const charName = () => $('name').value.trim();

  // Lays the trait tags out in centred rows; returns the rows.
  function tagRows(o, maxW) {
    const rows = [[]];
    let w = 0;
    for (const t of state.traits) {
      const tw = o.measureText(t).width + 56;
      if (rows[rows.length - 1].length && w + 18 + tw > maxW) { rows.push([]); w = 0; }
      w += (rows[rows.length - 1].length ? 18 : 0) + tw;
      rows[rows.length - 1].push({ t, tw });
    }
    return state.traits.length ? rows : [];
  }

  // The saved picture is a little character card: name, portrait, zodiac and trait tags.
  async function finalImage() {
    await render(); // make sure the on-screen canvas is up to date
    try { await document.fonts.load(`700 80px ${FONT}`); } catch (e) { /* falls back */ }
    const W = 1000;
    const tagFont = `700 42px ${FONT}, "Comic Sans MS", cursive`;
    const measure = document.createElement('canvas').getContext('2d');
    measure.font = tagFont;
    const rows = tagRows(measure, W - 180);
    const zodiac = ZODIAC.find(z => z.id === state.zodiac);
    const extra = (zodiac ? 80 : 0) + rows.length * 84 + (zodiac || rows.length ? 30 : 0);
    const H = 1160 + extra;
    const out = document.createElement('canvas');
    out.width = W; out.height = H;
    const o = out.getContext('2d');
    o.fillStyle = PAPER;
    o.fillRect(0, 0, W, H);
    o.strokeStyle = INK;
    o.lineJoin = 'round';
    Sketch.rect(o, 22, 22, W - 44, H - 44, 8);
    Sketch.rect(o, 42, 42, W - 84, H - 84, 3.5);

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
    Sketch.rect(o, px, py, ps, ps, 8);

    let y = py + ps + 50;
    if (zodiac) {
      o.textAlign = 'center';
      o.fillStyle = INK;
      o.font = `700 54px ${FONT}, "Comic Sans MS", cursive`;
      o.fillText(`${zodiac.sym} ${zodiac.id.toUpperCase()} ${zodiac.sym}`, W / 2, y + 44);
      y += 80;
    }
    o.font = tagFont;
    o.textBaseline = 'middle';
    let n = 0;
    for (const row of rows) {
      const rw = row.reduce((a, r) => a + r.tw, 0) + 18 * (row.length - 1);
      let x = (W - rw) / 2;
      for (const { t, tw } of row) {
        const h = 64, tilt = (n % 2 ? 1 : -1) * 0.025;
        o.save();
        o.translate(x + tw / 2, y + h / 2);
        o.rotate(tilt);
        o.beginPath();
        if (o.roundRect) o.roundRect(-tw / 2, -h / 2, tw, h, h / 2);
        else { // older iPhones and iPads
          o.arc(tw / 2 - h / 2, 0, h / 2, -Math.PI / 2, Math.PI / 2);
          o.arc(-tw / 2 + h / 2, 0, h / 2, Math.PI / 2, Math.PI * 1.5);
          o.closePath();
        }
        o.fillStyle = TAG_COLORS[n % TAG_COLORS.length];
        o.fill();
        o.lineWidth = 5; o.strokeStyle = INK; o.stroke();
        o.fillStyle = INK; o.textAlign = 'center';
        o.fillText(t, 0, 2);
        o.restore();
        x += tw + 18; n++;
      }
      y += 84;
    }
    o.fillStyle = INK;
    o.textAlign = 'center';
    o.textBaseline = 'alphabetic';
    o.font = `700 36px ${FONT}, "Comic Sans MS", cursive`;
    o.fillText('art style by @synathakkardesign', W / 2, H - 66);
    return out;
  }

  const fileName = () => (charName().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'my-character') + '.png';

  let currentBlob = null;
  const wantsShare = file => !!(navigator.canShare && navigator.canShare({ files: [file] }) && matchMedia('(pointer: coarse)').matches);

  async function openSave() {
    const out = await finalImage();
    const pic = new Image();
    pic.alt = 'Your finished character card';
    try { pic.src = out.toDataURL('image/png'); $('result').replaceChildren(pic); } catch (e) { $('result').replaceChildren(out); }
    currentBlob = null;
    $('download').disabled = true;
    $('download').textContent = 'Download';
    $('modal').hidden = false;
    $('back').focus();
    try {
      currentBlob = await new Promise(r => out.toBlob(r, 'image/png'));
    } catch (e) { // opened straight from a folder: browsers only allow saving by hand there
      $('download').textContent = 'Right-click to save';
      return;
    }
    const file = new File([currentBlob], fileName(), { type: 'image/png' });
    $('download').textContent = wantsShare(file) ? 'Save to Photos' : 'Download';
    $('download').disabled = false;
  }

  // Phones get their own share sheet (Photos, Instagram, WhatsApp...), computers a download.
  // Resolves to false when the browser allows neither.
  async function savePicture(blob, name) {
    const file = new File([blob], name, { type: blob.type });
    if (wantsShare(file)) {
      try { await navigator.share({ files: [file] }); return true; } catch (e) { if (e.name === 'AbortError') return true; }
    }
    if (/Instagram|FBAN|FBAV/.test(navigator.userAgent)) return false; // their built-in browsers ignore downloads
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    return true;
  }

  async function download() {
    if (currentBlob && !await savePicture(currentBlob, fileName())) $('download').textContent = 'Hold picture to save';
  }

  // ---------------- wire up ----------------
  $('tabs').addEventListener('scroll', tabEdge, { passive: true });
  addEventListener('resize', tabEdge);
  $('prev').addEventListener('click', () => step(-1));
  $('next').addEventListener('click', () => step(1));
  $('random').addEventListener('click', randomise);
  $('reset').addEventListener('click', () => commit(s => Object.assign(s, defaults())));
  $('name').addEventListener('keydown', e => { if (e.key === 'Enter' && charName()) finishStep('about'); });
  $('undo').addEventListener('click', () => { if (history.length) { state = JSON.parse(history.pop()); refresh(); } });
  // Finishing: the name gets a step of its own, then traits and star sign, then the card.
  function finishStep(step) {
    $('finish').hidden = !step;
    $('stepName').hidden = step !== 'name';
    $('stepAbout').hidden = step !== 'about';
    $('finish').scrollTop = 0;
    if (step === 'name') {
      $('meet').getContext('2d').drawImage(canvas, 0, 0, 480, 480);
      if (matchMedia('(pointer: fine)').matches) $('name').focus(); // on phones the keyboard would cover the picture
    }
    if (step === 'about') $('aboutTitle').textContent = charName() ? `what's ${charName()} like?` : 'what are they like?';
  }
  function showName() {
    $('named').textContent = charName() ? `that's me!` : 'skip the name';
    $('named').classList.toggle('go', !!charName());
    $('nametag').textContent = charName() || 'name me!';
  }
  $('name').addEventListener('input', showName);
  $('save').addEventListener('click', () => finishStep('name'));
  $('nametag').addEventListener('click', () => finishStep('name'));
  $('keep').addEventListener('click', () => finishStep(null));
  $('named').addEventListener('click', () => finishStep('about'));
  $('unname').addEventListener('click', () => finishStep('name'));
  $('card').addEventListener('click', () => { finishStep(null); openSave(); });
  $('download').addEventListener('click', download);
  $('back').addEventListener('click', () => { $('modal').hidden = true; });
  $('modal').addEventListener('click', e => { if (e.target === $('modal')) $('modal').hidden = true; });
  document.addEventListener('keydown', e => {
    const open = [...document.querySelectorAll('.over')].find(o => !o.hidden);
    if (open) { if (e.key === 'Escape' && open.id !== 'post') open.hidden = true; return; }
    if (e.target.closest('input, textarea')) return; // typing a name shouldn't flip parts
    if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'ArrowRight') step(1);
    else if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); $('undo').click(); }
  });

  // What the other scripts on the page may use.
  window.Maker = {
    get state() { return JSON.parse(JSON.stringify(state)); },
    get name() { return charName(); },
    defaults, random: () => shuffle(defaults()), traits: TRAITS,
    startOver() { $('reset').click(); $('name').value = ''; showName(); }, save: savePicture, sharesFiles: wantsShare,
    // Draws any character onto any canvas; paper = null leaves the background see-through.
    async paint(target, st, x = 0, y = 0, size = target.width, paper = PAPER) {
      const layers = layersFor(st);
      await preload(layers);
      const off = scratch('page', SIZE), o = off.getContext('2d');
      if (paper) { o.fillStyle = paper; o.fillRect(0, 0, SIZE, SIZE); }
      draw(o, SIZE, layers);
      const t = target.getContext('2d');
      t.imageSmoothingQuality = 'high';
      t.drawImage(off, x, y, size, size);
    },
  };

  buildTabs();
  showName();
  refresh();
})();
