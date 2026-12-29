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
  `create index if not exists requests_uid on requests (uid)`,
  // الصفحة الرئيسية: ألوان وطابع الفكرة، وواتساب بعد الإرسال، ورقم الإرسال (once) عشان المحاولة الثانية ما تكرر الفكرة
  ...['colors text', 'vibe text', 'whatsapp text', 'once text'].map(column => 'alter table requests add column if not exists ' + column),
  `create unique index if not exists requests_once on requests (once)`,
  // معلومات الملفات بس. الملف نفسه بالتخزين الخاص (FILES)، وما إله رابط عام
  `create table if not exists files (id text primary key, request_id integer, name text not null, size integer not null, secret text not null, created_at timestamptz not null default now())`,
  `create index if not exists files_request on files (request_id)`
];
// نفس المفاتيح اللي بـ js/looks.js
const COLORS = ['gold', 'mono', 'green', 'rose', 'red', 'violet', 'any'], VIBES = ['luxe', 'calm', 'bold', 'fun', 'plain'];

// ===== الملفات =====
const FILE_MAX = 10 * 1024 * 1024, FILE_COUNT = 10;
// حدود الخطة المجانية: 1GB تخزين و1000 كتابة باليوم. منوقف قبلها بشوي
const STORE_MAX = 900 * 1024 * 1024, DAY_MAX = 900;
// هدول بس مسموحين. أي إشي بيشتغل (exe, js, html, svg...) مش بالقائمة
const FILE_TYPES = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', heic: 'image/heic', heif: 'image/heif', avif: 'image/avif',
  pdf: 'application/pdf', txt: 'text/plain; charset=utf-8', csv: 'text/csv; charset=utf-8', rtf: 'application/rtf', zip: 'application/zip',
  doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ppt: 'application/vnd.ms-powerpoint', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  mp4: 'video/mp4', mov: 'video/quicktime', mp3: 'audio/mpeg', m4a: 'audio/mp4', wav: 'audio/wav', ogg: 'audio/ogg',
  psd: 'application/octet-stream', ai: 'application/octet-stream', fig: 'application/octet-stream', ttf: 'font/ttf', otf: 'font/otf', woff2: 'font/woff2'
};
const extension = name => (/\.([a-z0-9]{1,8})$/i.exec(name)?.[1] || '').toLowerCase();
// برنامج متخبّي باسم ثاني: بينعرف من أول كم بايت (Windows, Linux, Mac, سكربت)
const runs = b => (b[0] === 0x4d && b[1] === 0x5a) || (b[0] === 0x7f && b[1] === 0x45 && b[2] === 0x4c && b[3] === 0x46) || (b[0] === 0x23 && b[1] === 0x21)
  || ['cffaedfe', 'cefaedfe', 'feedface', 'feedfacf', 'cafebabe'].includes(hex(b.slice(0, 4)));

// رقم أو إيميل منقدر نرد عليه
const latin = v => v.replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, d => d.charCodeAt(0) - 0x6f0);
const isEmail = v => /^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]{2,}$/.test(v);
const isPhone = v => /^\+?\d{8,15}$/.test(latin(v).replace(/[\s()./-]/g, ''));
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
      if (pathname === '/api/ping') return json({ ok: true, DATABASE_URL: !!env.DATABASE_URL, DIRECT_URL: !!env.DIRECT_URL, ADMIN_EMAIL: !!env.ADMIN_EMAIL, FILES: !!env.FILES });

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
          // زر "ضيف" بيطلع بس إذا التخزين مربوط
          return json({ content, projects, files: !!env.FILES });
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
          const rows = await db('select id, message, status, app_name, app_url, delivered_at, created_at, colors, vibe from requests where uid = $1 order by created_at desc, id desc limit 100', [uid]);
          const files = await db('select f.id, f.request_id, f.name, f.size from files f join requests r on r.id = f.request_id where r.uid = $1 order by f.created_at, f.id', [uid]);
          return json({
            ideas: rows.map(r => ({ id: r.id, line: r.message.split('\n')[0].slice(0, 140), status: stage(r.status), created_at: r.created_at, colors: r.colors, vibe: r.vibe,
              files: files.filter(f => f.request_id === r.id).map(({ id, name, size }) => ({ id, name, size })) })),
            apps: rows.filter(r => r.app_url).map(r => ({ id: r.id, name: r.app_name, url: r.app_url, delivered_at: r.delivered_at }))
          });
        }
        // واتساب بعد الإرسال: لصاحب الفكرة بس
        if (name === 'mine' && method === 'PATCH') {
          const uid = await customer(), whatsapp = str((await body(request)).whatsapp, 30, true);
          if (!isPhone(whatsapp)) throw new Fail(400, 'bad_phone');
          const done = await db('update requests set whatsapp = $1 where id = $2 and uid = $3 returning id', [whatsapp, num(), uid]);
          if (!done.length) throw new Fail(404, 'not_found');
          return json({ ok: true });
        }
        if (name === 'files') {
          if (!env.FILES) throw new Fail(503, 'no_storage');
          // الرفع قبل إرسال الفكرة. بيرجع سر، وبس اللي معه السر بيقدر يربط الملف بفكرته
          if (method === 'POST' && !id) {
            if (Number(request.headers.get('content-length')) > FILE_MAX) throw new Fail(413, 'too_large');
            let title = '';
            try { title = decodeURIComponent(request.headers.get('x-file-name') || ''); } catch (e) {}
            title = title.replace(/[\u0000-\u001f\u007f\u200e\u200f\u202a-\u202e\u2066-\u2069<>:"|?*\\]/g, '').trim();
            title = [...title].slice(-150).join('');
            if (!title || !FILE_TYPES[extension(title)]) throw new Fail(415, 'bad_type');
            const data = await request.arrayBuffer();
            if (!data.byteLength) throw new Fail(400, 'bad_input');
            if (data.byteLength > FILE_MAX) throw new Fail(413, 'too_large');
            if (runs(new Uint8Array(data, 0, Math.min(8, data.byteLength)))) throw new Fail(415, 'bad_type');
            // ملفات انرفعت وما انبعتت فكرتها: بتنمسح بعد يوم
            const old = await db(`delete from files where id in (select id from files where request_id is null and created_at < now() - interval '1 day' limit 20) returning id`);
            for (const f of old) await env.FILES.delete('f/' + f.id);
            const [used] = await db(`select coalesce(sum(size), 0)::text as total, count(*) filter (where created_at > now() - interval '1 day')::text as today from files`);
            if (Number(used.total) + data.byteLength > STORE_MAX || Number(used.today) >= DAY_MAX) throw new Fail(507, 'storage_full');
            const file = hex(crypto.getRandomValues(new Uint8Array(16))), secret = hex(crypto.getRandomValues(new Uint8Array(24)));
            await env.FILES.put('f/' + file, data);
            try { await db('insert into files (id, name, size, secret) values ($1, $2, $3, $4)', [file, title, data.byteLength, await sha(secret)]); }
            catch (e) { await env.FILES.delete('f/' + file); throw e; }
            return json({ id: file, secret }, 201);
          }
          // فتح ملف: صاحب الموقع أو صاحب الفكرة بس. لغيرهم كأنه مش موجود
          if (method === 'GET' && /^[0-9a-f]{32}$/.test(id || '')) {
            const uid = await customer();
            const [row] = await db('select f.name, r.uid from files f join requests r on r.id = f.request_id where f.id = $1', [id]);
            if (!row || (row.uid !== uid && !await isAdmin(request, env))) throw new Fail(404, 'not_found');
            const data = await env.FILES.get('f/' + id, 'arrayBuffer');
            if (!data) throw new Fail(404, 'not_found');
            return new Response(data, { headers: { 'content-type': FILE_TYPES[extension(row.name)] || 'application/octet-stream', 'content-disposition': `attachment; filename*=UTF-8''${encodeURIComponent(row.name).replace(/'/g, '%27')}`,
              'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'; sandbox" } });
          }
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
            const b = await body(request), who = await verify(request), uid = who?.sub || null;
            // المسجّل: منرد على إيميله الموثّق من Google. غيره لازم يكتب واتساب أو إيميل
            const contact = str(b.contact, 100) || who?.email || '';
            if (!isEmail(contact) && !isPhone(contact)) throw new Fail(400, 'no_contact');
            const one = (v, list) => { v = str(v, 20) || null; if (v && !list.includes(v)) throw new Fail(400, 'bad_input'); return v; };
            const once = str(b.once, 64) || null;
            const values = [str(b.name, 100) || String(who?.name || '').slice(0, 100), contact, str(b.message, 3000, true),
              ...[b.work, b.need, b.price, b.budget].map(v => str(v, 100) || null), one(b.colors, COLORS), one(b.vibe, VIBES), once];
            // الملفات: لازم كلها تكون مرفوعة ومعها سرها قبل ما نقبل الفكرة
            const files = Array.isArray(b.files) ? b.files : [];
            if (files.length > FILE_COUNT) throw new Fail(400, 'too_many');
            const ids = files.map(f => str(f?.id, 32, true));
            if (ids.length) {
              const found = await db(`select f.id, f.secret from files f left join requests r on r.id = f.request_id
                where f.id = any($1::text[]) and (f.request_id is null or r.once = $2)`, [ids, once]);
              for (const f of files) if (found.find(x => x.id === f.id)?.secret !== await sha(str(f.secret, 64, true))) throw new Fail(409, 'files_gone');
            }
            const claim = uid ? null : hex(crypto.getRandomValues(new Uint8Array(24)));
            const [row] = await db(`insert into requests (name, contact, message, work, need, price, budget, colors, vibe, once, uid, claim) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
              on conflict (once) do update set name = excluded.name, contact = excluded.contact, message = excluded.message, work = excluded.work, need = excluded.need, price = excluded.price,
                budget = excluded.budget, colors = excluded.colors, vibe = excluded.vibe, uid = coalesce(requests.uid, excluded.uid),
                claim = case when coalesce(requests.uid, excluded.uid) is null then excluded.claim end
              returning id, uid`, [...values, uid, claim && await sha(claim)]);
            if (ids.length) await db('update files set request_id = $1 where id = any($2::text[])', [row.id, ids]);
            return json(claim && !row.uid ? { ok: true, id: row.id, claim } : { ok: true, id: row.id }, 201);
          }
          await guard();
          if (method === 'GET' && !id) {
            const rows = await db(`select id, name, contact, message, status, created_at, work, need, price, budget, app_name, app_url, delivered_at, colors, vibe, whatsapp,
              uid is not null as linked from requests order by created_at desc, id desc limit 500`);
            const files = await db('select id, request_id, name, size from files where request_id is not null order by created_at, id');
            return json(rows.map(r => ({ ...r, status: stage(r.status), files: files.filter(f => f.request_id === r.id) })));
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
          if (method === 'DELETE') {
            const files = await db('delete from files where request_id = $1 returning id', [num()]);
            if (env.FILES) for (const f of files) await env.FILES.delete('f/' + f.id);
            await db('delete from requests where id = $1', [num()]);
            return json({ ok: true });
          }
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
