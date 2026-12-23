// The postbox for the character maker's letters (a Vercel function).
// GET  ?c=&t=&z=&not=&own=   one approved letter, picked for how alike the two characters are. Somebody who has
//      read them all (not) gets an earlier one again, but never one they wrote themselves (own).
// POST {code,name,text,traits,sign}   a new letter: it waits until it has been checked
// With "Authorization: Bearer <LETTERS_ADMIN_KEY>":
// GET  ?review=1          the letters waiting, and the ones being delivered
// POST {code,name,text,traits,sign}   the owner's own letter: delivered straight away
// POST {id, ok}           ok true = deliver it, ok false = delete it
//
// Needs a Redis store connected to the project (Upstash, from Vercel's Storage tab) and
// an environment variable LETTERS_ADMIN_KEY.
const crypto = require('crypto');

const TRAITS = ['snack goblin', 'chronically online', 'main character', 'plant parent', 'sleepy forever', 'chaos gremlin',
  'overthinker', 'cat person', 'dog person', 'coffee addict', 'night owl', 'drama queen', 'bookworm', 'gamer', 'big hugger', 'always late'];
const SIGNS = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'];
const CODE = /^1[0-9a-z]{22}$/;
const DAY = 86400;

const sha = s => crypto.createHash('sha256').update(String(s)).digest('hex');

async function redis(...command) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error('no storage connected');
  const r = await fetch(url, { method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: JSON.stringify(command) });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}

const pairs = flat => { const out = []; for (let i = 0; i < (flat || []).length; i += 2) out.push([flat[i], flat[i + 1]]); return out; };
const letters = flat => pairs(flat).map(([id, json]) => ({ id, ...JSON.parse(json) }));

// Counts tries per visitor. The address is only kept as a scrambled code, and only until the time is up.
async function tooMany(req, what, max, seconds) {
  const ip = req.headers['x-real-ip'] || String(req.headers['x-forwarded-for'] || '').split(',')[0] || 'unknown';
  const key = `limit:${what}:${sha(ip + (process.env.LETTERS_ADMIN_KEY || '')).slice(0, 24)}`;
  const n = await redis('INCR', key);
  if (n === 1) await redis('EXPIRE', key, seconds);
  return n > max;
}

function isAdmin(req) {
  const key = process.env.LETTERS_ADMIN_KEY, given = /^Bearer (.+)$/.exec(req.headers.authorization || '');
  return !!(key && key.length >= 8 && given && crypto.timingSafeEqual(Buffer.from(sha(given[1])), Buffer.from(sha(key))));
}

// How alike two characters are, 0 to 1. letters.js shows the same sum as a percentage.
function alike(a, b) {
  const shared = a.traits.filter(t => b.traits.includes(t)).length;
  const most = Math.max(a.traits.length, b.traits.length, 1);
  let same = 0;
  for (let i = 1; i < 23; i += 2) if (a.code[i] === b.code[i]) same++;
  return shared / most * 0.6 + (a.sign && a.sign === b.sign ? 0.15 : 0) + same / 11 * 0.25;
}

const clean = (s, max) => String(s == null ? '' : s).normalize('NFC').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').trim().slice(0, max);
const CONTACT = /https?:|www\.|@|\b[\w-]+\.(com|net|org|io|co|me|in|gg|ly|app|link|xyz)\b|(\d[\s().-]*){7,}|\b(instagram|insta|snapchat|snap|telegram|whatsapp|discord|tiktok|onlyfans)\b/i;

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const send = (status, body) => res.status(status).json(body);
  try {
    const q = req.query || {};
    if (req.method === 'GET' && q.review) {
      if (await tooMany(req, 'review', 120, 3600)) return send(429, { error: 'slow' });
      if (!isAdmin(req)) return send(401, { error: 'key' });
      const [waiting, out] = await Promise.all([redis('HGETALL', 'letters:waiting'), redis('HGETALL', 'letters:out')]);
      const newest = (a, b) => b.at - a.at;
      return send(200, { waiting: letters(waiting).sort(newest), out: letters(out).sort(newest) });
    }
    if (req.method === 'GET') {
      if (await tooMany(req, 'read', 200, 3600)) return send(429, { error: 'slow' });
      const me = {
        code: CODE.test(q.c) ? q.c : '1' + '0'.repeat(22),
        traits: String(q.t || '').split('.').map(i => TRAITS[i]).filter(Boolean),
        sign: SIGNS.includes(q.z) ? q.z : null,
      };
      const ids = s => String(s || '').split(',').filter(Boolean).slice(-200);
      const read = ids(q.not), own = new Set(ids(q.own));
      const all = letters(await redis('HRANDFIELD', 'letters:out', 150, 'WITHVALUES')).filter(l => !own.has(l.id));
      if (!all.length) return send(200, { letter: null });
      let found = all.filter(l => !read.includes(l.id));
      if (found.length) found.sort((a, b) => alike(b, me) - alike(a, me));
      else { // nothing new: a random earlier one, but not the one they had last
        const last = read[read.length - 1];
        found = all.filter(l => l.id !== last);
        if (!found.length) found = all;
        found = [found[Math.floor(Math.random() * found.length)]];
      }
      const { id, code, name, text, traits, sign } = found[0];
      return send(200, { letter: { id, code, name, text, traits, sign } });
    }
    if (req.method !== 'POST') return send(405, { error: 'method' });
    const b = typeof req.body === 'object' && req.body ? req.body : {};

    if (b.id !== undefined) {
      if (await tooMany(req, 'review', 120, 3600)) return send(429, { error: 'slow' });
      if (!isAdmin(req)) return send(401, { error: 'key' });
      const id = String(b.id);
      if (b.ok === true) {
        const json = await redis('HGET', 'letters:waiting', id);
        if (json) await redis('HSET', 'letters:out', id, json);
      } else await redis('HDEL', 'letters:out', id);
      await redis('HDEL', 'letters:waiting', id);
      return send(200, { ok: true });
    }

    const text = clean(b.text, 400).replace(/\n{3,}/g, '\n\n'), name = clean(b.name, 20).replace(/\n/g, ' ');
    if (!CODE.test(b.code) || text.length < 20) return send(400, { error: 'short' });
    const owner = !!req.headers.authorization;
    if (owner) {
      if (await tooMany(req, 'review', 120, 3600)) return send(429, { error: 'slow' });
      if (!isAdmin(req)) return send(401, { error: 'key' });
    } else {
      if (CONTACT.test(text) || CONTACT.test(name)) return send(400, { error: 'contact' });
      if (await tooMany(req, 'write', 20, DAY)) return send(429, { error: 'slow' });
      if (await redis('HLEN', 'letters:waiting') >= 2000) return send(503, { error: 'full' });
    }
    const id = crypto.randomBytes(9).toString('base64url');
    const traits = Array.isArray(b.traits) ? TRAITS.filter(t => b.traits.includes(t)).slice(0, 3) : [];
    await redis('HSET', owner ? 'letters:out' : 'letters:waiting', id, JSON.stringify({ at: Date.now(), code: b.code, name, text, traits, sign: SIGNS.includes(b.sign) ? b.sign : null }));
    return send(200, { ok: true, id });
  } catch (e) {
    console.error(e);
    return send(503, { error: 'closed' });
  }
};
