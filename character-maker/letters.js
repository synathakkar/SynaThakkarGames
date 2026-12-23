// Letters between strangers: open one from somebody like you, then write one for whoever comes next.
// Letters are kept by /api/letters. Only the character, first name, traits and words are sent.
{
  const $ = id => document.getElementById(id);
  const HANDLE = '@synathakkardesign', LINK = 'synathakkar.space/character-maker';
  const INSTAGRAM = 'https://www.instagram.com/synathakkardesign/';
  const INK = '#231c1e', PAPER = '#fffaf0', RED = '#d9542f', BLUE = '#a9cbe8', YELLOW = '#f7d98b';
  const API = '/api/letters', MAX = 400, MIN = 20, SOMEONE = 'someone';
  const SAMPLES = window.LETTER_SAMPLES; // only in the private preview, where there is no postbox
  const CATS = window.CHARACTER_PARTS.categories;

  // ---------------- a character as 23 letters: version, then part + colour for each ----------------
  const pack = st => '1' + CATS.map(c => (c.options.findIndex(o => o.id === st[c.id].option) + 1).toString(36)
    + ((c.palette || []).indexOf(st[c.id].color) + 1).toString(36)).join('');
  function unpack(code) {
    const st = Maker.defaults();
    CATS.forEach((c, i) => {
      const opt = c.options[parseInt(code[1 + i * 2], 36) - 1], col = (c.palette || [])[parseInt(code[2 + i * 2], 36) - 1];
      st[c.id] = { option: opt ? opt.id : c.allowNone ? null : st[c.id].option, color: col || st[c.id].color };
    });
    return st;
  }
  const me = () => { const st = Maker.state; return { code: pack(st), name: Maker.name, traits: st.traits, sign: st.zodiac }; };
  // the same sum as in api/letters.js
  function alike(a, b) {
    const shared = a.traits.filter(t => b.traits.includes(t)).length, most = Math.max(a.traits.length, b.traits.length, 1);
    let same = 0;
    for (let i = 1; i < 23; i += 2) if (a.code[i] === b.code[i]) same++;
    return Math.round((shared / most * 0.6 + (a.sign && a.sign === b.sign ? 0.15 : 0) + same / 11 * 0.25) * 100);
  }
  function inCommon(a, b) {
    const both = a.traits.filter(t => b.traits.includes(t));
    if (a.sign && a.sign === b.sign) both.push(a.sign);
    return both.length ? 'you both said: ' + both.join(', ') : "you're nothing alike, and they still wrote to you";
  }

  // ---------------- the postbox ----------------
  const memory = key => { try { return JSON.parse(localStorage.getItem(key)) || []; } catch (e) { return []; } };
  const remember = (key, v) => { try { localStorage.setItem(key, JSON.stringify([...memory(key).filter(x => x !== v), v].slice(-60))); } catch (e) { /* private window */ } };
  // One letter per character: it stays theirs to read again until they start a new character.
  const LETTER = 'my-letter';
  let mineNow = null;
  try { mineNow = JSON.parse(localStorage.getItem(LETTER)); } catch (e) { /* private window */ }
  function setMine(l) {
    mineNow = l;
    try { l ? localStorage.setItem(LETTER, JSON.stringify(l)) : localStorage.removeItem(LETTER); } catch (e) { /* private window */ }
    $('letter').textContent = l ? 'read your letter again' : 'open your letter';
  }
  let sampleAt = 0;
  async function call(options, query = '') {
    const r = await fetch(API + query, options);
    const body = await r.json().catch(() => ({ error: 'closed' }));
    if (!r.ok) throw new Error(body.error || 'closed');
    return body;
  }
  const post = (body, key) => call({ method: 'POST', headers: { 'Content-Type': 'application/json', ...(key && { Authorization: 'Bearer ' + key }) }, body: JSON.stringify(body) });
  async function nextLetter() {
    if (SAMPLES) return SAMPLES[sampleAt++ % SAMPLES.length];
    const m = me(), traits = m.traits.map(t => Maker.traits.indexOf(t)).join('.');
    return (await call({}, `?c=${m.code}&t=${traits}&z=${m.sign || ''}&not=${memory('letters').join(',')}&own=${memory('my-sent').join(',')}`)).letter;
  }

  // ---------------- drawing the paper parts ----------------
  const font = px => `700 ${px}px Gaegu, "Comic Sans MS", cursive`;
  function sheet(w, h, colour) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const o = c.getContext('2d');
    o.fillStyle = colour; o.fillRect(0, 0, w, h);
    o.strokeStyle = o.fillStyle = INK;
    o.lineJoin = o.lineCap = 'round';
    return [c, o];
  }
  function fit(o, text, x, y, px, max) {
    o.font = font(px);
    while (o.measureText(text).width > max && px > 20) { px -= 2; o.font = font(px); }
    o.fillText(text, x, y);
  }
  function wrap(o, text, max) {
    const lines = [];
    for (const para of text.split('\n')) {
      let line = '';
      for (let word of para.split(/\s+/)) {
        while (o.measureText(word).width > max) { // one endless word
          let n = word.length;
          while (o.measureText(word.slice(0, n)).width > max) n--;
          if (line) { lines.push(line); line = ''; }
          lines.push(word.slice(0, n)); word = word.slice(n);
        }
        const next = line ? line + ' ' + word : word;
        if (o.measureText(next).width > max) { lines.push(line); line = word; } else line = next;
      }
      lines.push(line);
    }
    return lines;
  }

  async function letterCanvas(l, to) {
    const [c, o] = sheet(1000, 1350, PAPER);
    o.strokeStyle = '#d5e2ec'; o.lineWidth = 3;
    for (let y = 262; y < 1040; y += 66) { o.beginPath(); o.moveTo(70, y); o.lineTo(930, y); o.stroke(); }
    o.strokeStyle = INK;
    Sketch.rect(o, 18, 18, 964, 1314, 8);
    o.textAlign = 'left';
    fit(o, `dear ${to || 'stranger'},`, 78, 150, 82, 840);
    let px = 54, lines;
    do { o.font = font(px); lines = wrap(o, l.text, 844); px -= 2; } while (lines.length * 66 > 792 && px > 34);
    const step = Math.min(66, 792 / lines.length);
    lines.forEach((t, i) => o.fillText(t, 78, 250 + i * step));
    // signed, with their picture taped on
    o.save();
    o.translate(790, 1165); o.rotate(0.05);
    o.fillStyle = '#ffffff'; o.fillRect(-140, -140, 280, 280);
    await Maker.paint(c, unpack(l.code), -126, -126, 252);
    o.lineWidth = 5; o.strokeRect(-140, -140, 280, 280);
    o.fillStyle = '#8fc7b8dd'; o.fillRect(-46, -160, 92, 34);
    o.restore();
    o.fillStyle = INK;
    fit(o, 'from', 78, 1130, 50, 500);
    fit(o, l.name || SOMEONE, 78, 1205, 84, 530);
    fit(o, l.traits.length ? l.traits.join(', ') : 'somewhere out there', 78, 1262, 38, 530);
    return c;
  }

  async function envelopeArt(l, to, letter) {
    const [address, a] = sheet(1100, 700, BLUE);
    // airmail edge
    for (let i = -1; i < 40; i++) {
      a.fillStyle = i % 2 ? RED : PAPER;
      for (const [x, y, w, h] of [[0, 0, 1100, 30], [0, 670, 1100, 30]]) {
        a.save(); a.beginPath(); a.rect(x, y, w, h); a.clip();
        a.beginPath(); a.moveTo(i * 42, y); a.lineTo(i * 42 + 42, y); a.lineTo(i * 42 + 22, y + h); a.lineTo(i * 42 - 20, y + h); a.fill(); a.restore();
      }
    }
    a.fillStyle = INK; a.strokeStyle = INK; a.textAlign = 'left';
    fit(a, 'from: ' + (l.name || SOMEONE), 70, 112, 50, 560);
    fit(a, to || (l.mine ? 'whoever needs it' : 'you, yes you'), 150, 500, 110, 860);
    a.lineWidth = 5; a.beginPath(); a.moveTo(150, 535); a.lineTo(940, 538); a.stroke();
    // the stamp is the writer's character
    a.fillStyle = '#ffffff'; a.fillRect(796, 66, 236, 236);
    a.fillStyle = BLUE;
    for (let i = 0; i <= 10; i++) for (const [x, y] of [[796 + i * 23.6, 66], [796 + i * 23.6, 302], [796, 66 + i * 23.6], [1032, 66 + i * 23.6]]) { a.beginPath(); a.arc(x, y, 7, 0, 7); a.fill(); }
    await Maker.paint(address, unpack(l.code), 814, 84, 200);
    a.lineWidth = 4; a.strokeRect(814, 84, 200, 200);
    // postmark
    a.save(); a.translate(720, 214); a.rotate(-0.2); a.strokeStyle = a.fillStyle = '#1d3f78'; a.lineWidth = 6;
    a.beginPath(); a.arc(0, 0, 88, 0, 7); a.stroke(); a.beginPath(); a.arc(0, 0, 72, 0, 7); a.stroke();
    a.textAlign = 'center';
    if (!(l.pct >= 20)) { a.font = font(36); a.fillText('with', 0, -6); a.fillText('love', 0, 32); }
    else { a.font = font(58); a.fillText(l.pct + '%', 0, 6); a.font = font(30); a.fillText('like you', 0, 38); }
    a.restore();
    a.strokeStyle = INK; a.lineWidth = 12; a.strokeRect(5, 5, 1090, 690);

    const [inside, n] = sheet(1100, 700, YELLOW);
    n.fillStyle = RED;
    for (let y = 0; y < 14; y++) for (let x = 0; x < 20; x++) { n.beginPath(); n.arc(x * 60 + (y % 2) * 30, y * 52 + 10, 8, 0, 7); n.fill(); }
    const [pocket, p] = sheet(1100, 700, BLUE);
    p.lineWidth = 9; p.beginPath(); p.moveTo(0, 0); p.lineTo(470, 400); p.quadraticCurveTo(550, 440, 630, 400); p.lineTo(1100, 0); p.stroke();
    p.lineWidth = 5; p.beginPath(); p.moveTo(12, 690); p.lineTo(440, 385); p.moveTo(1088, 690); p.lineTo(660, 385); p.stroke();
    p.lineWidth = 12; p.strokeRect(4, 4, 1092, 692);
    const [flap, f] = sheet(1100, 440, '#b9d6ee');
    f.lineWidth = 14; f.beginPath(); f.moveTo(0, 4); f.lineTo(1100, 4); f.lineTo(620, 410); f.quadraticCurveTo(550, 462, 480, 410); f.closePath(); f.stroke();
    const [seal, w] = sheet(300, 300, RED);
    w.lineWidth = 8; w.strokeStyle = '#a53c20'; w.beginPath(); w.arc(150, 150, 98, 0, 7); w.stroke();
    w.fillStyle = PAPER; w.beginPath(); w.moveTo(150, 208); w.bezierCurveTo(60, 140, 96, 82, 150, 120); w.bezierCurveTo(204, 82, 240, 140, 150, 208); w.fill();
    const [plain, b] = sheet(1000, 450, '#f3ebdc');
    b.lineWidth = 9; b.strokeRect(4, 4, 992, 442);
    // the outside of the top fold; it is seen folded over, so it is drawn upside down
    const [paper, r] = sheet(1000, 450, '#f3ebdc');
    r.drawImage(plain, 0, 0);
    r.translate(0, 450); r.scale(1, -1);
    r.textAlign = 'center'; r.font = font(120); r.fillText('for you', 500, 215);
    r.fillStyle = RED; r.beginPath(); r.moveTo(500, 350); r.bezierCurveTo(395, 285, 445, 215, 500, 262); r.bezierCurveTo(555, 215, 605, 285, 500, 350); r.fill();
    return { address, inside, pocket, flap, seal, letter, paper, plain };
  }

  // ---------------- screens ----------------
  const box = $('post');
  let stage = null;
  const clear = () => { if (stage) stage.destroy(); stage = null; };
  const close = () => { clear(); box.hidden = true; box.replaceChildren(); };
  // Names and letters come from strangers: they are only ever put in as text, never as HTML.
  function screen(html, texts = {}) {
    clear();
    box.innerHTML = html;
    for (const k in texts) box.querySelector(k).textContent = texts[k];
    box.hidden = false;
    box.scrollTop = 0;
  }
  const on = (id, fn) => { $(id).onclick = fn; };
  const note = (title, text, buttons) => {
    screen(`<div class="panel slim"><h2></h2><p></p>${buttons.map((b, i) => `<button class="${b[2] || 'btn'}" id="n${i}">${b[0]}</button>`).join('')}</div>`, { h2: title, p: text });
    buttons.forEach((b, i) => on('n' + i, b[1]));
  };

  // The 3D part is only fetched when somebody opens a letter. Without it, the letter is simply shown.
  async function show3d(art) {
    try {
      const { createEnvelope } = await import('./envelope.js');
      stage = createEnvelope($('stage3d'), art);
      return stage;
    } catch (e) {
      console.warn('3D is not available here', e);
      art.letter.className = 'flat';
      $('stage3d').replaceChildren(art.letter);
      return null;
    }
  }

  async function openLetter() {
    $('modal').hidden = true;
    screen(`<div class="mail"><p class="say" id="say" role="status">${mineNow ? '' : 'checking the postbox...'}</p><div id="stage3d"></div><div class="under" id="under"></div></div>`);
    const again = !!mineNow;
    let l = mineNow;
    if (!l) try { l = await nextLetter(); } catch (e) {
      return note('the postbox is stuck', 'Your character is safe. Try again in a minute.', [['try again', openLetter, 'btn go'], ['back to drawing', close, 'plain']]);
    }
    if (!l) {
      return note('no letters yet', 'You got here first! Write the letter that somebody else will open.',
        [['write a letter', write, 'btn go'], ['back to drawing', close, 'plain']]);
    }
    const mine = me();
    if (!again) l.pct = alike(mine, l);
    await document.fonts.load(font(60)).catch(() => {});
    const letter = await letterCanvas(l, mine.name);
    const art = await envelopeArt(l, mine.name, letter);
    if (box.hidden) return;
    const env = await show3d(art);
    const read = () => {
      if (!SAMPLES) remember('letters', l.id);
      if (!again) setMine(l);
      $('say').textContent = SAMPLES ? 'a sample letter' : inCommon(mine, l);
      $('under').innerHTML = `<div class="sr" id="words"></div>
        <button class="btn go" id="reply">write one for the next person</button>
        <button class="btn" id="savel">keep it</button>`;
      $('words').textContent = `Letter from ${l.name || SOMEONE}: ${l.text}`;
      on('reply', write);
      on('savel', async e => {
        const b = e.currentTarget, pic = await keepsake(l, letter);
        const blob = await new Promise(r => pic.toBlob(r, 'image/jpeg', 0.93));
        if (await Maker.save(blob, 'a-letter-for-me.jpg')) return;
        note('hold the picture to save it', '', [['back to the letter', openLetter]]);
        const img = new Image();
        img.alt = 'Your letter';
        img.src = pic.toDataURL('image/jpeg', 0.93);
        box.querySelector('p').replaceWith(img);
      });
    };
    if (!env) return read();
    if (again) { env.lay(); return read(); }
    $('say').textContent = `a letter from ${l.name || SOMEONE}, ` + (l.pct >= 20 ? `${l.pct}% like you` : 'your complete opposite');
    await env.arrive();
    if (stage !== env) return;
    $('under').innerHTML = '<button class="btn go" id="open">open it</button>';
    let opening = false;
    const open = async () => {
      if (opening) return;
      opening = true;
      $('under').innerHTML = '';
      $('say').textContent = '';
      await env.open();
      if (stage === env) read();
    };
    on('open', open);
    $('stage3d').onclick = open;
  }

  // ---------------- writing ----------------
  const PROMPTS = ['tell them something you needed to hear once', 'what got you through a bad week?', 'describe a tiny thing that made you smile', 'what would you say to a friend having a hard day?', 'what are you proud of them for, without knowing them?'];
  let draft = '', prompt = Math.floor(Math.random() * PROMPTS.length);
  const WRONG = {
    short: 'write a little more, so they have something to unfold.',
    contact: 'please take out usernames, links and phone numbers. letters stay anonymous.',
    slow: "that's a lot of kindness for one day. come back tomorrow!",
    full: 'the postbox is full right now. try again tomorrow.',
    closed: "the postbox is stuck. your letter is still here, try again in a minute.",
  };
  function write() {
    screen(`<div class="panel writing"><h2>write to a stranger</h2>
      <div class="lined"><p class="dear">dear stranger,</p><textarea id="text" maxlength="${MAX}" aria-label="Your letter"></textarea>
        <div class="sign"><canvas id="signer" width="200" height="200" aria-hidden="true"></canvas><span>from <b id="signed"></b></span><span id="count"></span></div></div>
      <button class="plain small" id="idea">give me another idea</button>
      <p class="fine" id="wrong" role="alert"></p>
      <button class="btn go" id="sealit">seal it and send it</button>
      <p class="fine">The artist reads every letter before it's delivered. Your first name, character and traits go with it, so leave out anything private. Need someone to talk to yourself? <a href="https://findahelpline.com" target="_blank" rel="noopener">findahelpline.com</a></p>
      <button class="plain" id="nowrite">${mineNow ? 'read my letter again' : 'back to drawing'}</button></div>`, { '#signed': Maker.name || SOMEONE });
    const t = $('text');
    t.value = draft;
    t.placeholder = PROMPTS[prompt];
    const count = () => { draft = t.value; $('count').textContent = `${t.value.length}/${MAX}`; $('wrong').textContent = ''; };
    t.oninput = count;
    count();
    Maker.paint($('signer'), Maker.state);
    on('idea', () => { prompt = (prompt + 1) % PROMPTS.length; t.placeholder = PROMPTS[prompt]; if (!t.value) t.focus(); });
    on('nowrite', mineNow ? openLetter : close);
    on('sealit', async e => {
      const b = e.currentTarget, text = t.value.trim();
      if (text.length < MIN) { $('wrong').textContent = WRONG.short; t.focus(); return; }
      b.disabled = true;
      b.textContent = 'sealing...';
      const l = { ...me(), text };
      try {
        if (!SAMPLES) remember('my-sent', (await post(l)).id); // so you never get your own letter
      } catch (err) {
        $('wrong').textContent = WRONG[err.message] || WRONG.closed;
        b.disabled = false;
        b.textContent = 'seal it and send it';
        return;
      }
      draft = '';
      sent({ ...l, mine: true });
    });
  }

  async function sent(l) {
    screen('<div class="mail"><p class="say" id="say" role="status">sealing your letter...</p><div id="stage3d"></div><div class="under" id="under"></div></div>');
    const env = await show3d(await envelopeArt(l, '', await letterCanvas(l, '')));
    if (env) await env.close();
    if (box.hidden) return;
    note("it's on its way", SAMPLES ? "This is the preview, so nothing was really sent. On the real site it goes to you to check first." : "Once it's been read and checked, it goes to somebody who might really need it. Thank you.",
      [['invite a friend to write one', invite, 'btn go'], ['make a new character', () => { close(); Maker.startOver(); }]]);
    const a = document.createElement('a');
    a.className = 'follow'; a.href = INSTAGRAM; a.target = '_blank'; a.rel = 'noopener';
    a.textContent = `follow ${HANDLE}`;
    box.querySelector('.panel').append(a);
  }
  async function invite(e) {
    const b = e.currentTarget, url = 'https://' + LINK + '/', text = 'I made a mini me, and a stranger wrote me a letter. your turn:';
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share({ text, url }); return; } catch (err) { if (err.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(`${text} ${url}`); b.textContent = 'copied, now paste it to a friend'; } catch (err) { b.textContent = LINK; }
  }

  // ---------------- the picture to keep: 1080 x 1920, with room for Instagram's own buttons ----------------
  async function keepsake(l, letter) {
    const [c, o] = sheet(1080, 1920, '#fbd9d2');
    o.fillStyle = '#f0a69c77';
    for (let i = 0; i < 40; i++) { o.fillRect(i * 96, 0, 48, 1920); o.fillRect(0, i * 96, 1080, 48); }
    o.textAlign = 'center';
    o.fillStyle = PAPER; o.fillRect(90, 200, 900, 124); o.fillStyle = INK;
    Sketch.rect(o, 90, 200, 900, 124, 7);
    fit(o, 'a stranger wrote me this', 540, 284, 76, 840);
    o.save();
    o.translate(540, 955); o.rotate(-0.02);
    o.fillStyle = '#1d1d1f33'; o.fillRect(-416, -562, 852, 1150);
    o.imageSmoothingQuality = 'high';
    o.drawImage(letter, -426, -575, 852, 1150);
    o.fillStyle = '#f2c14edd'; o.fillRect(-90, -604, 180, 56);
    o.restore();
    o.fillStyle = PAPER; o.fillRect(90, 1580, 900, 170); o.fillStyle = INK;
    Sketch.rect(o, 90, 1580, 900, 170, 7);
    fit(o, 'get yours: ' + LINK, 540, 1654, 52, 850);
    fit(o, 'art style by ' + HANDLE, 540, 1716, 44, 850);
    return c;
  }

  // ---------------- checking letters: /character-maker/#review ----------------
  function review() {
    screen(`<form class="panel slim" id="keyform"><h2>letters to check</h2><label for="key">your letters password</label>
      <input class="line" id="key" type="password" autocomplete="current-password" required><p class="fine" id="wrong" role="alert"></p><button class="btn go">open</button></form>`);
    $('keyform').onsubmit = async e => {
      e.preventDefault();
      list($('key').value);
    };
  }
  async function list(key, tab = 'waiting') {
    let all;
    try { all = await call({ headers: { Authorization: 'Bearer ' + key } }, '?review=1'); } catch (e) {
      if ($('wrong')) $('wrong').textContent = { key: 'that password is not right.', slow: 'too many tries. wait an hour.' }[e.message] || 'the postbox is not answering.';
      return;
    }
    const draw = () => {
      screen(`<div class="panel wide"><h2>letters to check</h2><div class="row"><button class="btn" id="t-waiting">waiting (${all.waiting.length})</button><button class="btn" id="t-out">out (${all.out.length})</button></div><button class="btn" id="add">+ write a new letter</button><div id="pile"></div><button class="plain" id="shut">close</button></div>`);
      $('t-' + tab).classList.add('go');
      on('t-waiting', () => { tab = 'waiting'; draw(); });
      on('t-out', () => { tab = 'out'; draw(); });
      on('add', () => add(key));
      on('shut', () => { location.hash = ''; close(); });
      if (!all[tab].length) $('pile').textContent = tab === 'waiting' ? 'nothing to check. nice.' : 'no letters are being delivered yet.';
      for (const l of all[tab].slice(0, 60)) {
        const row = document.createElement('article');
        row.innerHTML = `<canvas width="160" height="160"></canvas><div><b></b><p></p><div class="row">${tab === 'waiting' ? '<button class="btn go">deliver</button>' : ''}<button class="btn">delete</button></div></div>`;
        row.querySelector('b').textContent = (l.name || SOMEONE) + (l.traits.length ? ` (${l.traits.join(', ')})` : '');
        row.querySelector('p').textContent = l.text;
        Maker.paint(row.querySelector('canvas'), unpack(l.code));
        const act = ok => async e => {
          const b = e.currentTarget;
          if (!ok && !b.dataset.sure) { // the first tap only asks
            b.dataset.sure = 1;
            b.textContent = 'sure?';
            b.classList.add('go');
            if (bs.length > 1) bs[0].classList.remove('go');
            setTimeout(() => { if (b.disabled) return; delete b.dataset.sure; b.textContent = 'delete'; b.classList.remove('go'); if (bs.length > 1) bs[0].classList.add('go'); }, 4000);
            return;
          }
          row.querySelectorAll('button').forEach(b => { b.disabled = true; });
          try {
            await post({ id: l.id, ok }, key);
            all[tab] = all[tab].filter(x => x !== l);
            if (ok) all.out.unshift(l);
            draw();
          } catch (err) { row.querySelectorAll('button').forEach(b => { b.disabled = false; }); }
        };
        const bs = row.querySelectorAll('button');
        bs[bs.length - 1].onclick = act(false);
        if (tab === 'waiting') bs[0].onclick = act(true);
        $('pile').append(row);
      }
    };
    draw();
  }

  // The owner's own letters, written on the checking page. They go straight out.
  const mineDraft = { text: '', name: '', look: null };
  function add(key) {
    const d = mineDraft;
    screen(`<div class="panel writing"><h2>a new letter</h2>
      <div class="lined"><p class="dear">dear stranger,</p><textarea id="text" maxlength="${MAX}" aria-label="Your letter"></textarea>
        <div class="sign"><canvas id="signer" width="200" height="200" aria-hidden="true"></canvas><button class="plain" id="shuffle">new character</button><span id="count"></span></div></div>
      <label for="from">signed by</label><input class="line" id="from" type="text" maxlength="20" autocomplete="off" placeholder="${SOMEONE}">
      <h3>up to 3 traits, to match it with people</h3><div class="chips" id="picks"></div>
      <p class="fine" id="wrong" role="alert"></p><p class="fine" id="ok" role="status"></p>
      <button class="btn go" id="sendit">send it out</button>
      <button class="plain" id="tolist">back to the letters</button></div>`);
    const t = $('text'), n = $('from');
    const count = () => { d.text = t.value; $('count').textContent = `${t.value.length}/${MAX}`; $('wrong').textContent = ''; if (t.value) $('ok').textContent = ''; };
    const look = st => {
      d.look = st;
      Maker.paint($('signer'), st);
      $('picks').replaceChildren(...Maker.traits.map(name => {
        const b = document.createElement('button'), has = st.traits.includes(name);
        b.className = 'chip';
        b.textContent = name;
        b.setAttribute('aria-pressed', has);
        b.onclick = () => look({ ...st, traits: has ? st.traits.filter(x => x !== name) : [...st.traits, name].slice(-3) });
        return b;
      }));
    };
    t.value = d.text;
    n.value = d.name;
    t.oninput = count;
    n.oninput = () => { d.name = n.value; };
    count();
    look(d.look || Maker.random());
    on('shuffle', () => look({ ...Maker.random(), traits: d.look.traits }));
    on('tolist', () => list(key, 'out'));
    on('sendit', async e => {
      const b = e.currentTarget;
      if (t.value.trim().length < MIN) { $('wrong').textContent = WRONG.short; t.focus(); return; }
      b.disabled = true;
      try {
        await post({ code: pack(d.look), name: n.value.trim(), text: t.value.trim(), traits: d.look.traits, sign: d.look.zodiac }, key);
        t.value = '';
        count();
        look(Maker.random());
        $('ok').textContent = "it's out! write another one?";
      } catch (err) { $('wrong').textContent = WRONG[err.message] || WRONG.closed; }
      b.disabled = false;
    });
  }

  $('letter').onclick = openLetter;
  $('reset').addEventListener('click', () => setMine(null)); // a new character gets a new letter
  setMine(mineNow);
  const route = () => { if (location.hash === '#review' && !SAMPLES) review(); };
  addEventListener('hashchange', route);
  route();
}
