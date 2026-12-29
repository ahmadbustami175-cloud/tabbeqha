// لوحة التحكم. الحماية الحقيقية بالسيرفر (server/worker.js)، مش بهالملف.
const SDK = 'https://www.gstatic.com/firebasejs/13.5.1/';
const $ = id => document.getElementById(id);
const STATUS = { new: 'وصلتنا', agreed: 'اتفقنا', sample: 'النموذج جاهز', started: 'بدأنا الشغل', ready: 'جاهز' };
let all = [], filter = 'all';

const el = (tag, text, cls) => {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  if (cls) e.className = cls;
  return e;
};
const gate = (text, canSignIn) => {
  $('board').hidden = true; $('gate').hidden = false;
  $('gmsg').textContent = text; $('in').hidden = !canSignIn;
};
// رابط واتساب أو إيميل حسب اللي كتبه الزبون
const contactLink = value => {
  const v = value.trim();
  if (/^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/.test(v)) return ['راسله بالإيميل', 'mailto:' + v];
  const digits = v.replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660).replace(/[\s()-]/g, '');
  // واتساب بده رمز الدولة
  if (/^(\+|00)\d{8,15}$/.test(digits)) return ['افتح واتساب', 'https://wa.me/' + digits.replace(/^(\+|00)/, '')];
  return null;
};

try {
  const [app, a] = await Promise.all(['app', 'auth'].map(n => import(SDK + 'firebase-' + n + '.js')));
  const auth = a.getAuth(app.initializeApp(window.FIREBASE_CONFIG));
  auth.languageCode = 'ar';
  window.getToken = async () => auth.currentUser ? auth.currentUser.getIdToken() : null;

  const fail = () => { $('msg').textContent = 'ما زبطت العملية. تأكد من الإنترنت وجرّب كمان.'; };

  const draw = () => {
    $('filters').replaceChildren(...['all', ...Object.keys(STATUS)].map(k => {
      const n = k === 'all' ? all.length : all.filter(r => r.status === k).length;
      const b = el('button', (k === 'all' ? 'الكل' : STATUS[k]) + ' (' + n + ')');
      b.type = 'button'; b.setAttribute('aria-pressed', k === filter);
      b.onclick = () => { filter = k; draw(); };
      return b;
    }));
    const rows = all.filter(r => filter === 'all' || r.status === filter);
    $('msg').textContent = rows.length ? '' : 'ما في طلبات هون.';
    $('list').replaceChildren(...rows.map(r => {
      const li = el('li'), actions = el('div', '', 'row');
      // طريقة الرد: واتساب اللي انضاف بعد الإرسال أول، وبعده اللي بالفكرة نفسها
      for (const link of [r.whatsapp, r.contact].map(v => v && contactLink(v)).filter(Boolean)) {
        const go = el('a', link[0], 'act');
        go.href = link[1]; go.target = '_blank'; go.rel = 'noopener';
        actions.append(go);
      }
      const stages = el('div', '', 'row');
      stages.setAttribute('role', 'group'); stages.setAttribute('aria-label', 'حالة الطلب');
      stages.append(...Object.entries(STATUS).map(([v, t]) => {
        const b = el('button', t);
        b.type = 'button'; b.setAttribute('aria-pressed', v === r.status);
        b.onclick = () => api('PATCH', 'requests/' + r.id, { status: v }).then(() => { r.status = v; draw(); }, fail);
        return b;
      }));
      // التطبيق الجاهز: اسمه ورابطه، وبيطلع للزبون بـ"تطبيقاتي"
      const field = (label, value, props) => {
        const input = Object.assign(el('input'), { value: value || '' }, props);
        const box = el('label', label); box.append(input);
        return [box, input];
      };
      const [nameBox, appName] = field('اسم التطبيق', r.app_name, { maxLength: 80 });
      const [urlBox, appUrl] = field('رابط التطبيق', r.app_url, { type: 'url', maxLength: 500, dir: 'ltr', placeholder: 'https://' });
      const save = el('button', 'احفظ التطبيق', 'main'), said = el('span', r.linked ? '' : 'هالطلب مش مربوط بحساب، فالزبون ما بيشوفه بالموقع.', 'hint');
      const app = el('form', '', 'app');
      app.noValidate = true; said.setAttribute('role', 'status');
      app.append(nameBox, urlBox, save, said);
      app.onsubmit = e => {
        e.preventDefault();
        const name = appName.value.trim(), url = appUrl.value.trim();
        if (!name !== !url || (url && !/^https?:\/\/\S+$/i.test(url))) { said.textContent = 'عبّي الاسم والرابط مع بعض، والرابط ببلش بـ https://'; return; }
        api('PATCH', 'requests/' + r.id, { app_name: name, app_url: url })
          .then(() => { r.app_name = name; r.app_url = url; said.textContent = url ? 'انحفظ.' : 'انشال التطبيق.'; }, () => { said.textContent = 'ما انحفظ. جرّب كمان.'; });
      };
      const calc = [['شغله', r.work], ['شو بده', r.need], ['السعر', r.price], ['ميزانيته', r.budget]].filter(x => x[1]);
      const picked = el('dl', '', 'calc');
      for (const [k, v] of calc) picked.append(el('dt', k), el('dd', v));
      const color = LOOKS.colors[r.colors], vibe = LOOKS.vibes[r.vibe];
      if (color) {
        const dd = el('dd');
        for (const c of [color.bg, color.ac].filter(Boolean)) { const dot = el('i', '', 'sw'); dot.style.background = c; dd.append(dot); }
        dd.append(color.name[0]); picked.append(el('dt', 'الألوان'), dd);
      }
      if (vibe) picked.append(el('dt', 'الطابع'), el('dd', vibe.name[0]));
      if (r.whatsapp) picked.append(el('dt', 'واتساب'), Object.assign(el('dd', r.whatsapp), { dir: 'ltr', style: 'text-align:right' }));
      // الملفات الخاصة: بتنزل بالتوكن تبعك
      const files = el('div', '', 'row files');
      files.append(...(r.files || []).map(f => {
        const size = f.size < 1048576 ? Math.max(1, Math.round(f.size / 1024)) + 'KB' : (f.size / 1048576).toFixed(1) + 'MB';
        const b = Object.assign(el('button'), { type: 'button', title: f.name });
        b.append(el('bdi', f.name.split('/').pop()), ' ', el('bdi', size));
        b.onclick = () => { b.disabled = true; saveFile(f).catch(() => { $('msg').textContent = 'ما انفتح الملف ' + f.name + '. جرّب كمان.'; }).finally(() => { b.disabled = false; }); };
        return b;
      }));
      files.hidden = !files.children.length;
      const del = el('button', 'حذف', 'del');
      del.type = 'button';
      del.onclick = () => {
        if (!confirm('تحذف طلب ' + (r.name || r.contact) + '؟ ما بيرجع بعد الحذف' + (r.files?.length ? '، وملفاته بتنحذف معه.' : '.'))) return;
        api('DELETE', 'requests/' + r.id).then(() => { all = all.filter(x => x !== r); draw(); }, fail);
      };
      actions.append(del);
      const when = r.created_at ? new Date(r.created_at).toLocaleString('ar', { dateStyle: 'medium', timeStyle: 'short' }) : '';
      li.append(el('h2', r.name || 'زائر بدون اسم'), el('time', when), Object.assign(el('div', r.contact, 'contact'), { dir: 'ltr' }), el('p', r.message, 'text'), picked, files, stages, app, actions);
      return li;
    }));
  };

  a.onAuthStateChanged(auth, async user => {
    $('out').hidden = !user;
    all = []; $('list').replaceChildren();
    if (!user) return gate('هاي الصفحة لصاحب الموقع.', true);
    gate('عم نجيب الطلبات...');
    try {
      const rows = await api('GET', 'requests');
      if (auth.currentUser !== user) return;
      all = rows;
      $('gate').hidden = true; $('board').hidden = false;
      draw();
    } catch (err) {
      gate(err.status === 403 ? 'هاد الحساب ما إله صلاحية. اخرج وادخل بحسابك.' : 'ما قدرنا نجيب الطلبات. حدّث الصفحة وجرّب كمان.');
    }
  });
  $('in').onclick = () => a.signInWithPopup(auth, new a.GoogleAuthProvider()).catch(err => {
    if (err.code !== 'auth/popup-closed-by-user') $('gmsg').textContent = 'ما زبط الدخول. جرّب كمان مرة.';
  });
  $('out').onclick = () => a.signOut(auth);
} catch (e) {
  gate('ما قدرنا نحمّل اللوحة. حدّث الصفحة وجرّب كمان.');
}
