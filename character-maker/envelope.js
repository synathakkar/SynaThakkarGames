// The 3D envelope: it lands, turns over, opens, and the letter unfolds. Played backwards, it seals one.
// Everything is drawn flat (no lights), so it keeps the same inked look as the characters.
import * as THREE from './vendor/three.module.min.js';

const EW = 2.2, EH = 1.4, FLAP = 0.88;       // envelope
const LW = 2, LH = 2.7, FOLD = LH / 3;       // letter, folded in three
const mix = (a, b, t) => a + (b - a) * t;
const part = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const bounce = t => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2);

// art: { address, inside, pocket, flap, seal, letter, paper, plain } - all canvases
export function createEnvelope(holder, art) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  holder.replaceChildren(renderer.domElement);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  const trash = [];
  const keep = x => (trash.push(x), x);
  const texture = c => {
    const t = keep(new THREE.CanvasTexture(c));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return t;
  };
  const tex = Object.fromEntries(Object.entries(art).map(([k, c]) => [k, texture(c)]));
  const skin = (map, side = THREE.FrontSide) => keep(new THREE.MeshBasicMaterial({ map, side }));
  const mesh = (geo, mat, parent, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(keep(geo), mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  // a flat shape whose picture covers a w x h box, with y measured from the box's top edge
  const shaped = (points, w, h) => {
    const g = new THREE.ShapeGeometry(new THREE.Shape(points.map(p => new THREE.Vector2(...p))));
    const pos = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / w + 0.5, 1 + pos.getY(i) / h);
    return g;
  };

  const root = new THREE.Group(), env = new THREE.Group(), letter = new THREE.Group();
  scene.add(root);
  root.add(env, letter);

  // ---- envelope: the address side faces away, the side with the flap faces +z
  const back = mesh(new THREE.PlaneGeometry(EW, EH), skin(tex.address), env, 0, 0, -0.04);
  back.rotation.y = Math.PI;
  mesh(new THREE.PlaneGeometry(EW, EH), skin(tex.inside), env, 0, 0, -0.03);
  const w = EW / 2;
  mesh(shaped([[-w, 0], [-0.16, -0.8], [0, -0.86], [0.16, -0.8], [w, 0], [w, -EH], [-w, -EH]], EW, EH), skin(tex.pocket), env, 0, EH / 2, 0.12);
  const flap = new THREE.Group();
  env.add(flap);
  const tri = shaped([[-w, 0], [w, 0], [0.14, -FLAP + 0.06], [0, -FLAP], [-0.14, -FLAP + 0.06]], EW, FLAP);
  mesh(tri, skin(tex.flap), flap);
  mesh(tri, skin(tex.inside, THREE.BackSide), flap);
  const seal = new THREE.Group();
  seal.position.y = -FLAP + 0.07;
  flap.add(seal); // it stays stuck to the flap when the envelope opens
  const wax = keep(new THREE.MeshBasicMaterial({ color: '#8f2f1c' }));
  const blob = new THREE.Shape();
  for (let i = 0; i <= 40; i++) {
    const a = i / 40 * Math.PI * 2, r = 0.235 + 0.014 * Math.sin(a * 5) + 0.01 * Math.sin(a * 3 + 1);
    blob[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
  }
  mesh(new THREE.ExtrudeGeometry(blob, { depth: 0.05, bevelEnabled: false }), wax, seal);
  const face = new THREE.ShapeGeometry(blob);
  for (let i = 0; i < face.attributes.position.count; i++) face.attributes.uv.setXY(i, face.attributes.position.getX(i) / 0.54 + 0.5, face.attributes.position.getY(i) / 0.54 + 0.5);
  mesh(face, skin(tex.seal), seal, 0, 0, 0.052);

  // ---- letter: three panels, hinged
  const panel = (from, parent, y, outside) => {
    const g = new THREE.PlaneGeometry(LW, FOLD), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setY(i, (from + uv.getY(i)) / 3);
    const front = skin(tex.letter), rear = skin(outside, THREE.BackSide);
    mesh(g, front, parent, 0, y);
    mesh(new THREE.PlaneGeometry(LW, FOLD), rear, parent, 0, y);
    return [front, rear];
  };
  panel(1, letter, 0, tex.plain);
  const top = new THREE.Group(), bottom = new THREE.Group();
  top.position.y = FOLD / 2;
  bottom.position.y = -FOLD / 2;
  letter.add(top, bottom);
  const topSkin = panel(2, top, FOLD / 2, tex.paper), bottomSkin = panel(0, bottom, -FOLD / 2, tex.plain);

  // ---- the whole animation is a handful of numbers, 0 to 1
  const s = { away: 1, flip: 0, stamp: 1, flap: 0, slide: 0, show: 0, unfold: 0, leave: 0 };
  let px = 0, py = 0, tx = 0, ty = 0;

  function pose(time) {
    const still = 1 - s.show * 0.8, bob = calm ? 0 : Math.sin(time / 900) * 0.035 * still;
    px += (tx - px) * 0.08; py += (ty - py) * 0.08;
    root.position.set(s.leave * 2.4, s.away * 4.2 + bob + ease(s.leave) * 4, 0);
    root.rotation.set(py * 0.22 * still, px * 0.35 * still, s.away * 0.5 - s.leave * 0.5 + (1 - s.show) * -0.03);
    env.rotation.y = Math.PI * (1 - s.flip);
    env.position.set(0, -0.5 * s.slide - 4 * ease(s.show), -0.6 * s.show);
    env.visible = s.show < 0.98;
    flap.rotation.x = -s.flap * Math.PI * 0.97;
    flap.position.set(0, EH / 2, mix(0.135, -0.035, part(s.flap, 0.3, 0.7)));
    seal.position.z = 0.012 + (1 - s.stamp) * 1.6;
    const front = 1 - part(s.flap, 0.25, 0.5); // gone before its plain back would show
    seal.visible = s.stamp > 0 && front > 0.01;
    seal.scale.setScalar((1 + (1 - s.stamp) * 0.8) * Math.max(front, 0.01));

    letter.visible = s.flip > 0.95 && s.flap > 0.2;
    const up = env.position.y * (s.show < 0.01 ? 1 : 0) - 0.5 * (s.show < 0.01 ? 0 : 1) * (1 - s.show);
    letter.position.set(0, mix(up + s.slide * 1.72, 0, s.show), mix(0.02, 0.5, s.show));
    const a = (1 - ease(part(s.unfold, 0, 0.62))) * Math.PI * 0.965, b = (1 - ease(part(s.unfold, 0.38, 1))) * Math.PI * 0.985;
    top.rotation.x = a;
    bottom.rotation.x = -b;
    topSkin.forEach(m => m.color.setScalar(1 - 0.22 * Math.sin(a)));
    bottomSkin.forEach(m => m.color.setScalar(1 - 0.3 * Math.sin(b)));

    // keep whatever matters now inside the frame
    const out = Math.max(s.slide, s.flap * 0.75);
    const wide = mix(EW * 1.16, LW * 1.07, s.show), tall = mix(mix(EH * 1.5, 3.5, out), LH * 1.05, s.show);
    const tan = Math.tan(camera.fov * Math.PI / 360);
    camera.position.set(0, mix(0.12 + out * 0.45, 0, s.show), Math.max(tall / 2 / tan, wide / 2 / tan / camera.aspect) + 0.5 * s.show);
  }

  // ---- running it
  let alive = true, jobs = [];
  function size() {
    const r = holder.getBoundingClientRect();
    if (!r.width || !r.height) return;
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height;
    camera.updateProjectionMatrix();
  }
  const watch = new ResizeObserver(size);
  watch.observe(holder);
  size();
  function frame(now) {
    if (!alive) return;
    requestAnimationFrame(frame);
    jobs = jobs.filter(j => {
      j.start ??= now;
      const t = j.ms ? Math.min(1, (now - j.start) / j.ms) : 1;
      s[j.key] = mix(j.from ??= s[j.key], j.to, j.curve(t));
      if (t < 1) return true;
      j.done();
      return false;
    });
    pose(now);
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
  const go = (key, to, ms, curve = ease) => new Promise(done => jobs.push({ key, to, ms: calm ? 0 : ms, curve, done }));

  const lean = e => {
    const r = holder.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
  };
  const level = () => { tx = ty = 0; };
  holder.addEventListener('pointermove', lean);
  holder.addEventListener('pointerleave', level);
  holder.addEventListener('pointerup', level);

  return {
    arrive: () => go('away', 0, 900, bounce),
    async open() {
      await go('flip', 1, 900);
      await go('flap', 0.07, 380); // the seal gives a little first
      await go('flap', 0.045, 160);
      await go('flap', 1, 950);
      await go('slide', 1, 800);
      await go('show', 1, 850);
      await go('unfold', 1, 1300, t => t);
    },
    // an already opened letter, no animation
    lay() { Object.assign(s, { away: 0, flip: 1, flap: 1, slide: 1, show: 1, unfold: 1 }); },
    // starts from an open letter lying in view
    async close() {
      Object.assign(s, { away: 0, flip: 1, stamp: 0, flap: 1, slide: 1, show: 1, unfold: 1 });
      await go('unfold', 1, 500);
      await go('unfold', 0, 1100, t => t);
      await go('show', 0, 800);
      await go('slide', 0, 700);
      await go('flap', 0, 750);
      await go('stamp', 1, 380, t => t * t);
      await go('flip', 0, 900);
      await go('flip', 0, 700);
      await go('leave', 1, 900, t => t * t);
    },
    destroy() {
      alive = false;
      watch.disconnect();
      holder.removeEventListener('pointermove', lean);
      holder.removeEventListener('pointerleave', level);
      holder.removeEventListener('pointerup', level);
      trash.forEach(x => x.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
