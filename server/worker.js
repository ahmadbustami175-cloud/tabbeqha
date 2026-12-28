// سيرفر صغير على Cloudflare: بيقرأ ADMIN_EMAIL و DATABASE_URL و DIRECT_URL من المتغيرات.
const JWKS = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const PROJECT = 'tabbeqha';
const SCHEMA = [
  `create table if not exists content (key text not null, lang text not null, value text not null, primary key (key, lang))`,
  `create table if not exists projects (id serial primary key, name_ar text not null, name_en text not null default '', desc_ar text not null default '',
     desc_en text not null default '', url text not null default '', image text not null default '', updated_at timestamptz not null default now())`,
  `create table if not exists requests (id serial primary key, name text not null, contact text not null, message text not null,
     status text not null default 'new', created_at timestamptz not null default now())`,
  // أعمدة الحسابات: بتنضاف على الجدول الموجود بدون ما تلمس الطلبات القديمة
  ...['uid text', 'claim text', 'work text', 'need text', 'price text', 'budget text', 'app_name text', 'app_url text', 'delivered_at timestamptz']
    .map(column => 'alter table requests add column if not exists ' + column),
  `create index if not exists requests_uid on requests (uid)`
];
// مراحل الفكرة بالترتيب. الحالات القديمة: "تواصلنا" لسا أول مرحلة، و"خلص" يعني جاهز
const STAGES = ['new', 'agreed', 'sample', 'started', 'ready'];
const stage = status => ({ contacted: 'new', done: 'ready' })[status] || (STAGES.includes(status) ? status : 'new');
const hex = buffer => [...new Uint8Array(buffer)].map(b => b.toString(16).padStart(2, '0')).join('');
const sha = async text => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));

class Fail extends Error { constructor(status, code) { super(code); this.status = status; } }
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const bytes = b64 => Uint8Array.from(atob(b64.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const part = s => JSON.parse(new TextDecoder().decode(bytes(s)));

let keys = null, keysAt = 0;
async function publicKey(kid) {
  if (!keys || Date.now() - keysAt > 3600e3 || !keys.some(k => k.kid === kid)) {
    keys = (await (await fetch(JWKS)).json()).keys; keysAt = Date.now();
  }
  return keys.find(k => k.kid === kid);
}

// مين الزبون؟ من توكن Firebase الموقّع من Google بس. أي رقم حساب بييجي من المتصفح ما إله قيمة
export async function verify(request) {
  try {
    const [h, p, sig] = (request.headers.get('authorization') || '').replace(/^Bearer /, '').split('.');
    const head = part(h), c = part(p), now = Date.now() / 1000;
    if (head.alg !== 'RS256') return null;
    const jwk = await publicKey(head.kid);
    const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    if (!await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, bytes(sig), new TextEncoder().encode(h + '.' + p))) return null;
    const ok = c.aud === PROJECT && c.iss === 'https://securetoken.google.com/' + PROJECT && c.exp > now && c.iat < now + 300 && typeof c.sub === 'string' && !!c.sub
      && c.firebase?.sign_in_provider === 'google.com' && c.email_verified === true;
    return ok ? c : null;
  } catch (e) { return null; }
}
// صاحب الموقع بس: إيميله هو ADMIN_EMAIL (إعداد سري بـ Cloudflare)
export async function isAdmin(request, env) {
  const c = await verify(request);
  return !!c && !!env.ADMIN_EMAIL && String(c.email).toLowerCase() === env.ADMIN_EMAIL.trim().toLowerCase();
}

const str = (v, max, required) => {
  if (v === undefined || v === null) v = '';
  if (typeof v !== 'string' || v.length > max || (required && !v.trim())) throw new Fail(400, 'bad_input');
  return v.trim();
};
async function body(request) {
  const text = await request.text();
  if (text.length > 900000) throw new Fail(413, 'too_large');
  try { const b = JSON.parse(text); if (b && typeof b === 'object') return b; } catch (e) {}
  throw new Fail(400, 'bad_input');
}
function project(b) {
  const url = str(b.url, 500), image = str(b.image, 800000);
  if (url && !/^https?:\/\//i.test(url)) throw new Fail(400, 'bad_url');
  if (image && !/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/]+=*$/.test(image)) throw new Fail(400, 'bad_image');
  return [str(b.name_ar, 80, true), str(b.name_en, 80), str(b.desc_ar, 600), str(b.desc_en, 600), url, image];
}

export function makeWorker(connect) {
  return {
    async fetch(request, env) {
      const { pathname } = new URL(request.url), method = request.method;
      if (!pathname.startsWith('/api/')) {
        const page = await env.ASSETS.fetch(request);
        // لوحة صاحب الموقع: ممنوع محركات البحث تفهرسها
        if (!/^\/admin(\.html)?\/?$/.test(pathname)) return page;
        const hidden = new Response(page.body, page);
        hidden.headers.set('x-robots-tag', 'noindex, nofollow');
        hidden.headers.set('cache-control', 'no-store');
        return hidden;
      }
      // فحص سريع: بيقول إذا المتغيرات موجودة، بدون ما يعرض قيمها
      if (pathname === '/api/ping') return json({ ok: true, DATABASE_URL: !!env.DATABASE_URL, DIRECT_URL: !!env.DIRECT_URL, ADMIN_EMAIL: !!env.ADMIN_EMAIL });

      const db = async (text, params = []) => {
        if (!env.DATABASE_URL) throw new Fail(503, 'no_database');
        const run = connect(env.DATABASE_URL);
        try { return await run(text, params); } catch (e) {
          if (e.code !== '42P01' && e.code !== '42703') throw e; // جدول أو عمود لسا مش معمول
          const direct = connect(env.DIRECT_URL || env.DATABASE_URL);
          for (const q of SCHEMA) await direct(q, []);
          return run(text, params);
        }
      };
      const guard = async () => { if (!await isAdmin(request, env)) throw new Fail(403, 'forbidden'); };
      const customer = async () => { const c = await verify(request); if (!c) throw new Fail(401, 'sign_in'); return c.sub; };
      const [, , name, id] = pathname.split('/');
      const num = () => { if (!/^\d{1,9}$/.test(id || '')) throw new Fail(404, 'not_found'); return Number(id); };

      try {
        if (name === 'me' && method === 'GET') return json({ admin: await isAdmin(request, env) });
        if (name === 'public' && method === 'GET') {
          const content = { ar: {}, en: {} };
          for (const r of await db('select key, lang, value from content')) if (content[r.lang]) content[r.lang][r.key] = r.value;
          const projects = await db(`select id, name_ar, name_en, desc_ar, desc_en, url, image <> '' as has_image,
            floor(extract(epoch from updated_at) * 1000)::text as v from projects order by id`);
          return json({ content, projects });
        }
        if (name === 'image' && method === 'GET') {
          const [row] = await db('select image from projects where id = $1', [num()]);
          if (!row?.image) throw new Fail(404, 'not_found');
          const [meta, data] = row.image.split(',');
          return new Response(bytes(data), { headers: { 'content-type': meta.slice(5).split(';')[0], 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' } });
        }
        if (name === 'content' && method === 'PUT') {
          await guard();
          const b = await body(request), key = str(b.key, 60, true), value = str(b.value, 600);
          if (!['ar', 'en'].includes(b.lang)) throw new Fail(400, 'bad_input');
          if (value) await db('insert into content (key, lang, value) values ($1, $2, $3) on conflict (key, lang) do update set value = excluded.value', [key, b.lang, value]);
          else await db('delete from content where key = $1 and lang = $2', [key, b.lang]);
          return json({ ok: true });
        }
        if (name === 'projects') {
          await guard();
          if (method === 'POST' && !id) {
            await db('insert into projects (name_ar, name_en, desc_ar, desc_en, url, image) values ($1,$2,$3,$4,$5,$6)', project(await body(request)));
            return json({ ok: true }, 201);
          }
          if (method === 'PUT') {
            // صورة فاضية = خلّي الصورة القديمة
            await db(`update projects set name_ar=$1, name_en=$2, desc_ar=$3, desc_en=$4, url=$5, image=coalesce(nullif($6,''), image), updated_at=now() where id=$7`,
              [...project(await body(request)), num()]);
            return json({ ok: true });
          }
          if (method === 'DELETE') { await db('delete from projects where id = $1', [num()]); return json({ ok: true }); }
        }
        // أفكار وتطبيقات صاحب التوكن بس
        if (name === 'mine' && method === 'GET') {
          const uid = await customer();
          const rows = await db('select id, message, status, app_name, app_url, delivered_at, created_at from requests where uid = $1 order by created_at desc, id desc limit 100', [uid]);
          return json({
            ideas: rows.map(r => ({ id: r.id, line: r.message.split('\n')[0].slice(0, 140), status: stage(r.status), created_at: r.created_at })),
            apps: rows.filter(r => r.app_url).map(r => ({ id: r.id, name: r.app_name, url: r.app_url, delivered_at: r.delivered_at }))
          });
        }
        // ربط فكرة انبعتت بدون دخول: بدها السر اللي رجع لنفس المتصفح وقت الإرسال
        if (name === 'claim' && method === 'POST') {
          const uid = await customer(), b = await body(request), claim = str(b.claim, 64, true);
          if (!Number.isInteger(b.id) || b.id < 1 || b.id > 999999999) throw new Fail(400, 'bad_input');
          const done = await db(`update requests set uid = $1, claim = null where id = $2 and claim = $3 and uid is null
            and created_at > now() - interval '7 days' returning id`, [uid, b.id, await sha(claim)]);
          if (!done.length) throw new Fail(404, 'not_found');
          return json({ ok: true });
        }
        if (name === 'requests') {
          if (method === 'POST' && !id) {
            const b = await body(request);
            const values = [str(b.name, 100, true), str(b.contact, 100, true), str(b.message, 3000, true),
              ...[b.work, b.need, b.price, b.budget].map(v => str(v, 100) || null)];
            const uid = (await verify(request))?.sub || null;
            const claim = uid ? null : hex(crypto.getRandomValues(new Uint8Array(24)));
            const [row] = await db('insert into requests (name, contact, message, work, need, price, budget, uid, claim) values ($1,$2,$3,$4,$5,$6,$7,$8,$9) returning id',
              [...values, uid, claim && await sha(claim)]);
            return json(claim ? { ok: true, id: row.id, claim } : { ok: true, id: row.id }, 201);
          }
          await guard();
          if (method === 'GET' && !id) {
            const rows = await db(`select id, name, contact, message, status, created_at, work, need, price, budget, app_name, app_url, delivered_at,
              uid is not null as linked from requests order by created_at desc, id desc limit 500`);
            return json(rows.map(r => ({ ...r, status: stage(r.status) })));
          }
          if (method === 'PATCH') {
            const b = await body(request);
            if (b.status !== undefined) {
              if (!STAGES.includes(b.status)) throw new Fail(400, 'bad_input');
              await db('update requests set status = $1 where id = $2', [b.status, num()]);
            } else {
              const appName = str(b.app_name, 80), url = str(b.app_url, 500);
              if (url && !/^https?:\/\/[^\s]+$/i.test(url)) throw new Fail(400, 'bad_url');
              if (!!url !== !!appName) throw new Fail(400, 'bad_input');
              await db(`update requests set app_name = $1, app_url = $2,
                delivered_at = case when $2::text is null then null else coalesce(delivered_at, now()) end where id = $3`, [appName || null, url || null, num()]);
            }
            return json({ ok: true });
          }
          if (method === 'DELETE') { await db('delete from requests where id = $1', [num()]); return json({ ok: true }); }
        }
        throw new Fail(404, 'not_found');
      } catch (e) {
        if (e instanceof Fail) return json({ error: e.message }, e.status);
        console.error(e.message);
        return json({ error: 'server' }, 500);
      }
    }
  };
}
