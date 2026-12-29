// الصفحة الرئيسية: مربع الفكرة، والتلفون اللي بيمشي معها، وشاشة "وصلتنا"، و"أفكارك وتطبيقاتك".
// كل كلام الزائر بينحط بـ textContent، يعني بيضل نص وما بيشتغل ككود.
(() => {
  const el = id => document.getElementById(id);
  const page = document.querySelector('.home'), welcome = el('welcome');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const { colors: COLORS, vibes: VIBES } = LOOKS;
  const lang = () => I18N.lang === 'en' ? 1 : 0;
  const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(k => k || k === '')); return e; };

  const form = el('hf'), box = form, text = el('ht'), more = el('hmo'), contact = el('hc'), note = el('her'), sendBtn = el('hsd'), done = el('hdn'), grid = el('hgp');
  const fresh = () => ({ color: null, vibe: null, work: null, need: null, auto: false, once: crypto.randomUUID?.() || String(Math.random()).slice(2) + Date.now() });
  let S = fresh(), files = [], busy = false, sentId = null, sentLook = null, upload = false;

  // ===== شو نوع الشغل؟ من كلام الزائر =====
  // أول إشي بيطابق: اللي طلبه بالاسم (الأغلى أول)، وبعده نوع شغله. إذا ما طابق إشي، ما منعطي رقم
  const NEEDS = [
    ['accounts', /حسابات|حساب لكل|تسجيل دخول|مشترك|اشتراك|عضوي|أعضاء|\baccounts\b|\bmember(s|ship)?\b|\blog ?in\b|\bsubscri/i],
    ['booking', /حجز|حجوزات|موعد|مواعيد|\bbook(ing|ings)?\b|\bappointments?\b|\breserv/i],
    ['catalog', /منيو|كتالوج|متجر|\bmenu\b|\bcatalog(ue)?\b/i],
    ['page', /تعريف|صفحة (وحدة|واحدة|هبوط)|\blanding\b|\bportfolio\b|\bintro page\b|\bone[- ]page\b/i],
    ['booking', /صالون|حلاق|عياد|\bsalon\b|\bbarber|\bclinic\b/i],
    ['catalog', /مطعم|كافيه|(^|[^\u0621-\u064A])(و|ل|ب|ال|لل|بال|وال)?محل(ي|ات|نا)?(?![\u0621-\u064A])|\b(shop|store|restaurant)\b|\bcaf[eé]/i]
  ];
  const KINDS = [
    ['food', /مطعم|منيو|كافيه|قهوة|برغر|برجر|بيتزا|شاورما|\bmenu\b|\brestaurant\b|\bcaf[eé]|\bburger|\bpizza\b/i],
    ['other', /عياد|طبيب|دكتور|فندق|درس|دروس|مدرس|نادي|\bclinic\b|\bdoctor|\bhotel\b|\blessons?\b|\bgym\b/i],
    ['salon', /صالون|حلاق|حجز|\bsalon\b|\bbarber|\bhair|\bbook(ing)?\b/i],
    ['shop', /ملابس|كتالوج|متجر|(^|[^\u0621-\u064A])(و|ل|ب|ال|لل|بال|وال)?محل(ي|ات|نا)?(?![\u0621-\u064A])|\bclothes\b|\bclothing\b|\bcatalog|\b(shop|store)\b/i]
  ];
  const match = (list, t) => list.find(([, re]) => re.test(t))?.[0] || null;
  // اختياره بالحاسبة أقوى من الكلام. "شيء آخر" يعني ما في سعر
  const need = () => S.need ? (S.need === 'other' ? null : S.need) : match(NEEDS, text.value);
  const kind = () => match(KINDS, text.value) || S.work || 'other';

  // ===== التلفون =====
  const PHOTO = { food: 'burger', salon: 'cut', shop: 'jacket', other: 'lesson' };
  const IDLE = [['food', 'gold', 'luxe'], ['salon', 'green', 'calm'], ['shop', 'red', 'bold'], ['other', 'rose', 'fun']];
  let turn = 0;
  const phone = el('hph');
  function preview() {
    const idle = !grid.classList.contains('on'), [k, c, v] = sentLook ? [sentLook.kind, sentLook.color, sentLook.vibe] : idle ? IDLE[turn % 4] : [kind(), S.color, S.vibe];
    const p = COLORS[c]?.bg ? COLORS[c] : COLORS.mono, look = VIBES[v] || VIBES.plain;
    phone.style.cssText = `--b:${p.bg};--f:${p.fg};--a:${p.ac};--o:${p.on};--r:${look.round}`;
    phone.innerHTML = `<img src="images/try/${PHOTO[k]}.webp" alt=""><div class="h-scr"><p class="h-name" style="font-family:${look.font},Alexandria,sans-serif;font-weight:${look.weight}">${esc(T('h.k.' + k))}</p><p class="h-ds">${esc(T('h.d.' + k))}</p><div class="h-r"><i></i><i></i><i></i></div><div class="h-c">${esc(T('h.c.' + k))}</div></div>`;
  }
  setInterval(() => {
    if (page.hidden || !welcome.hidden || document.hidden || calm.matches || grid.classList.contains('on')) return;
    phone.classList.add('h-sw');
    setTimeout(() => { turn++; preview(); phone.classList.remove('h-sw'); }, 300);
  }, 3200);

  // ===== الحفظ: اللي كتبه ما بيضيع إذا سكّر الصفحة (الملفات بس ما بتنحفظ) =====
  const DRAFT = 'idea';
  const keep = () => { if (!sentLook) try { localStorage.setItem(DRAFT, JSON.stringify({ ...S, text: text.value, contact: contact.value })); } catch (e) {} };
  const forget = () => { try { localStorage.removeItem(DRAFT); } catch (e) {} };
  function restore() {
    let d = null; try { d = JSON.parse(localStorage.getItem(DRAFT)); } catch (e) {}
    if (!d || typeof d !== 'object') return;
    for (const k of ['work', 'need', 'once']) if (typeof d[k] === 'string') S[k] = d[k];
    if (COLORS[d.color]) S.color = d.color;
    if (VIBES[d.vibe]) S.vibe = d.vibe;
    S.auto = !!d.auto;
    text.value = String(d.text || '').slice(0, 3000); contact.value = String(d.contact || '').slice(0, 100);
  }

  // ===== المربع =====
  const say = (key, warn, fill) => {
    note.dataset.t = key; note.textContent = fill ? T(key).replace('{n}', fill[0]).replace('{m}', fill[1]) : T(key);
    if (fill) delete note.dataset.t; // فيها أرقام، فتبديل اللغة ما بيكتب فوقها
    note.classList.toggle('w', !!warn);
  };
  const quiet = () => { delete note.dataset.t; note.textContent = ''; note.classList.remove('w'); };
  const guest = () => !window.currentUser;
  function chips(host, list, key, inner) {
    host.replaceChildren(...Object.entries(list).map(([k, v]) => {
      const b = make('button', { type: 'button', className: 'h-p' + (key === 'vibe' ? ' v' : '') }, inner(v), v.name[lang()]);
      b.dataset.v = k; b.setAttribute('aria-pressed', S[key] === k);
      if (key === 'vibe') { b.style.fontFamily = v.font + ',Alexandria,sans-serif'; b.style.fontWeight = v.weight; }
      b.onclick = () => { S[key] = k; host.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); say('f.note'); sync(); };
      return b;
    }));
  }
  function swatch(v) {
    if (!v.bg) return '';
    const i = make('i', { ariaHidden: 'true' });
    for (const c of [v.bg, v.ac]) { const dot = make('b'); dot.style.background = c; i.append(dot); }
    return i;
  }
  const grow = () => { text.style.height = 'auto'; if (text.scrollHeight) text.style.height = text.scrollHeight + 'px'; };
  // اختياراته من "جرّب" أو الحاسبة
  function picked() {
    const names = [S.work && T('k.' + S.work), S.need && T('calc.w.' + S.need)].filter(Boolean);
    el('hpk').hidden = !names.length;
    el('hpkt').textContent = names.length ? T('h.picked') + ' ' + names.join(I18N.lang === 'ar' ? '، ' : ', ') : '';
  }
  function sync() {
    const t = text.value.trim(), on = !!sentLook || t.length > 3 || files.length > 0; // بعد الإرسال التلفون بيضل على فكرته
    grid.classList.toggle('on', on); more.inert = !on; el('hex').hidden = on;
    el('hcw').hidden = !guest();
    el('hs1').textContent = !S.color ? T('h.must') : S.color === 'any' ? T('h.ours') : COLORS[S.color].name[lang()];
    el('hs2').textContent = S.vibe ? VIBES[S.vibe].name[lang()] : T('h.must');
    sendBtn.classList.toggle('no', !!missing());
    // الاتجاه حسب كلامه، والمثال الفاضي حسب لغة الموقع
    for (const f of [text, contact]) f.dir = f.value ? 'auto' : '';
    picked(); preview(); keep();
  }
  // رقم مع رمز الدولة أو إيميل، وإلا بيرجع سبب الرفض
  const latin = v => v.replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, d => d.charCodeAt(0) - 0x6f0);
  function reach(value) {
    const v = value.trim(), d = latin(v).replace(/[\s()./-]/g, '');
    if (!v) return { error: 'h.e.contact' };
    if (/^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]{2,}$/.test(v)) return { value: v, email: true };
    if (/^(\+|00)[1-9]\d{7,14}$/.test(d)) return { value: '+' + d.replace(/^(\+|00)/, '') };
    if (/^[1-9]\d{10,14}$/.test(d)) return { value: '+' + d };
    return { error: /^\d{7,11}$/.test(d) ? 'h.e.code' : 'h.e.bad' };
  }
  // أول إشي ناقص: الرسالة، ووين بيروح المؤشر
  function missing() {
    if (text.value.trim().length < 4) return ['h.e.text', text];
    if (!S.color) return ['h.e.color', el('hpl').firstElementChild];
    if (!S.vibe) return ['h.e.vibe', el('hvb').firstElementChild];
    const c = guest() && reach(contact.value);
    return c && c.error ? [c.error, contact] : null;
  }

  text.oninput = () => { S.auto = false; grow(); say('f.note'); sync(); };
  contact.oninput = () => { say('f.note'); sync(); };
  el('hpkx').onclick = () => { S.work = S.need = null; sync(); text.focus({ preventScroll: true }); };
  el('hex').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    text.value = T(b.dataset.t.replace('h.x', 'h.f')) + ' '; S.auto = false; grow(); sync(); caret();
  };
  function caret() { text.focus({ preventScroll: true }); text.setSelectionRange(text.value.length, text.value.length); }

  // ===== الملفات =====
  const MAX = 10, BIG = 10 * 1024 * 1024;
  const ALLOWED = /\.(jpe?g|png|webp|gif|hei[cf]|avif|pdf|txt|csv|rtf|zip|docx?|xlsx?|pptx?|mp[34]|mov|m4a|wav|ogg|psd|ai|fig|[to]tf|woff2)$/i;
  const add = el('hab'), menu = el('hmn');
  const pickFiles = el('hfi'), pickFolder = el('hfd');
  // اختيار فولدر: على الكمبيوتر بس (الموبايل بيقول إنه بيدعمه وما بيزبط)
  const folderOk = 'webkitdirectory' in HTMLInputElement.prototype && matchMedia('(hover:hover) and (pointer:fine)').matches;
  menu.querySelector('[data-f="d"]').hidden = !folderOk;
  function toggle(open, back) {
    menu.hidden = !open; add.setAttribute('aria-expanded', open);
    if (open) menu.querySelector('button').focus({ preventScroll: true }); else if (back) add.focus({ preventScroll: true });
  }
  add.onclick = () => toggle(menu.hidden);
  menu.onclick = e => {
    const k = e.target.closest('button')?.dataset.f; if (!k) return;
    toggle(false, true);
    if (k === 'd') return pickFolder.click();
    pickFiles.accept = k === 'i' ? 'image/*' : ''; pickFiles.click();
  };
  menu.onkeydown = e => {
    const all = [...menu.querySelectorAll('button:not([hidden])')], i = all.indexOf(document.activeElement);
    if (e.key === 'Escape') { e.preventDefault(); toggle(false, true); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); all[(i + (e.key === 'ArrowDown' ? 1 : all.length - 1)) % all.length].focus(); }
  };
  document.addEventListener('pointerdown', e => { if (!menu.hidden && !e.target.closest('#hmn, #hab')) toggle(false); });
  el('hft').addEventListener('focusout', e => { if (!menu.hidden && e.relatedTarget && !e.relatedTarget.closest('#hmn, #hab')) toggle(false); });

  // الصور بتصغر قبل الرفع. إذا المتصفح ما بيعرف يفتحها، بتضل زي ما هي
  async function shrink(file) {
    if (!/^image\/(jpeg|png|webp|avif|hei[cf])$/.test(file.type)) return file;
    try {
      const img = await createImageBitmap(file), k = Math.min(1, 1800 / Math.max(img.width, img.height));
      if (k === 1 && file.size < 400e3) return file;
      const c = make('canvas', { width: Math.round(img.width * k), height: Math.round(img.height * k) });
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); img.close();
      const as = (type, q) => new Promise(r => c.toBlob(r, type, q));
      let out = await as('image/webp', .82), end = 'webp';
      if (out?.type !== 'image/webp') { if (file.type === 'image/png') return file; out = await as('image/jpeg', .85); end = 'jpg'; }
      return out && out.size < file.size ? new File([out], file.name.replace(/\.[^.]+$/, '') + '.' + end, { type: out.type }) : file;
    } catch (e) { return file; }
  }
  let adding = Promise.resolve();
  const addFiles = list => adding = adding.then(async () => {
    const real = list.filter(([, name]) => !/(^|\/)(\.|Thumbs\.db$|desktop\.ini$)/i.test(name));
    if (!real.length || busy) return;
    if (files.length + real.length > MAX) return say('h.e.count', true, [files.length + real.length, MAX]);
    if (real.some(([f]) => /^image\//.test(f.type) && f.size > 1e6)) say('h.prep');
    let wrong = null;
    for (const [raw, path] of real) {
      if (!ALLOWED.test(path)) { wrong = ['h.e.type', path.split('/').pop()]; continue; }
      const file = await shrink(raw);
      if (file.size > BIG) { wrong = ['h.e.size', path.split('/').pop()]; continue; }
      if (!file.size) continue;
      const name = file === raw ? path : path.replace(/[^/]*$/, file.name);
      files.push({ file, name, url: /^image\/(jpeg|png|webp|gif|avif)$/.test(file.type) ? URL.createObjectURL(file) : '' });
    }
    if (wrong) { say(wrong[0], true, [wrong[1], '']); } else say('f.note');
    drawFiles();
  }).catch(() => say('h.e.read', true));
  function drawFiles() {
    el('hfl').replaceChildren(...files.map(f => {
      const x = make('button', { type: 'button', textContent: '×' }), short = f.name.split('/').pop();
      x.setAttribute('aria-label', T('h.remove') + ' ' + short);
      x.onclick = () => { if (busy) return; files = files.filter(y => y !== f); if (f.url) URL.revokeObjectURL(f.url); drawFiles(); (el('hfl').querySelector('button') || add).focus({ preventScroll: true }); };
      return make('div', { className: f.url ? 'im' : '' }, f.url ? make('img', { src: f.url, alt: short }) : make('span', { textContent: short, dir: 'auto', title: f.name }), x);
    }));
    sync();
  }
  pickFiles.onchange = () => { addFiles([...pickFiles.files].map(f => [f, f.name])); pickFiles.value = ''; };
  pickFolder.onchange = () => { addFiles([...pickFolder.files].map(f => [f, f.webkitRelativePath || f.name])); pickFolder.value = ''; };
  // السحب: ملفات أو فولدر
  async function walk(entry, path) {
    if (entry.isFile) return [[await new Promise((a, b) => entry.file(a, b)), path + entry.name]];
    const reader = entry.createReader(), out = [];
    for (;;) {
      const part = await new Promise((a, b) => reader.readEntries(a, b));
      if (!part.length) return out;
      for (const e of part) { out.push(...await walk(e, path + entry.name + '/')); if (out.length > 200) return out; }
    }
  }
  const carries = e => upload && [...(e.dataTransfer?.types || [])].includes('Files');
  // ملف مرمي برّا المربع ما بيفتح مكان الموقع
  for (const type of ['dragover', 'drop']) page.addEventListener(type, e => { if ([...(e.dataTransfer?.types || [])].includes('Files')) e.preventDefault(); });
  box.addEventListener('dragover', e => { if (carries(e)) box.classList.add('dr'); });
  box.addEventListener('dragleave', e => { if (!box.contains(e.relatedTarget)) box.classList.remove('dr'); });
  box.addEventListener('drop', async e => {
    box.classList.remove('dr'); if (!carries(e)) return;
    const entries = [...e.dataTransfer.items].map(i => i.webkitGetAsEntry?.()).filter(Boolean), plain = [...e.dataTransfer.files].map(f => [f, f.name]);
    try { addFiles(entries.length ? (await Promise.all(entries.map(x => walk(x, '')))).flat() : plain); } catch (err) { say('h.e.read', true); }
  });
  // زر "ضيف" بيطلع بس إذا السيرفر قال إنه التخزين مربوط
  addEventListener('uploads', () => { upload = window.canUpload === true; add.hidden = !upload; });

  async function sendFiles() {
    for (const [i, f] of files.entries()) {
      if (f.id) continue; // انرفع بالمحاولة اللي قبل
      say('h.up', false, [i + 1, files.length]);
      const res = await fetch('/api/files', { method: 'POST', headers: { 'content-type': 'application/octet-stream', 'x-file-name': encodeURIComponent(f.name) }, body: f.file, signal: AbortSignal.timeout(90000) });
      if (!res.ok) throw Object.assign(new Error('upload'), { key: { 415: 'h.e.type', 413: 'h.e.size', 507: 'h.e.full', 503: 'h.e.full' }[res.status], name: f.name.split('/').pop() });
      Object.assign(f, await res.json());
    }
  }

  // ===== الإرسال =====
  // الإيميل بالعربي دايماً، لأنه إلك مش للزائر. JSON مش FormData: معها أسماء الخانات العربية بتوصل مخربطة
  function mail(fields) {
    const body = JSON.stringify({ access_key: WEB3FORMS_KEY, ...Object.fromEntries(Object.entries(fields).filter(([, v]) => v)) });
    return fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' }, body, keepalive: true, signal: AbortSignal.timeout(15000) }).then(r => r.json()).then(j => { if (j.success !== true) throw new Error('mail'); });
  }
  const state = on => { busy = on; form.setAttribute('aria-busy', on); sendBtn.dataset.t = on ? 'f.sending' : 'tab.send'; sendBtn.textContent = T(sendBtn.dataset.t); text.readOnly = contact.readOnly = on; };
  form.onsubmit = async e => {
    e.preventDefault();
    if (busy) return;
    const gap = missing();
    if (gap) { say(gap[0], true); gap[1].focus(); return; }
    const user = window.currentUser, to = user ? { value: user.email, email: true } : reach(contact.value), n = need(), price = window.ideaPrice(n);
    const message = text.value.trim().slice(0, 3000);
    const idea = { name: user?.displayName || '', contact: user ? '' : to.value, message, colors: S.color, vibe: S.vibe, once: S.once,
      work: S.work ? STRINGS['k.' + S.work][0] : '', need: n ? STRINGS['calc.w.' + n][0] : '', price: price ? price.mail : 'بدون سعر محدد',
      budget: (/(?:ميزانيتي|My budget)\s*:\s*(.{1,60})/.exec(message)?.[1] || '').trim() };
    state(true); say('f.sending');
    try {
      let saved = null;
      for (let again = 0; ; again++) {
        await sendFiles();
        try { saved = await api('POST', 'requests', { ...idea, files: files.map(f => ({ id: f.id, secret: f.secret })) }); break; } catch (err) {
          // الملفات انمسحت من السيرفر (مرّ وقت طويل): منرفعها من جديد مرة وحدة
          if (err.status === 409 && !again) { files.forEach(f => { delete f.id; delete f.secret; }); continue; }
          if (files.length) throw err;
          break;
        }
      }
      const letter = () => mail({ subject: 'فكرة جديدة من طبّقها', from_name: 'طبّقها', name: idea.name || 'زائر', email: to.email ? to.value : '', message, 'طريقة الرد': to.value,
        'الألوان': COLORS[S.color].name[0], 'الطابع': VIBES[S.vibe].name[0], 'السعر اللي طلعله': idea.price, 'شو بده': idea.need, 'شغله': idea.work, 'ميزانيته': idea.budget,
        'الملفات': files.map(f => f.name).join('، '), 'لوحة التحكم': location.origin + '/admin' + (saved ? ' (طلب رقم ' + saved.id + ')' : '') });
      // محفوظة عندك: الإيميل بينبعث وراها. مش محفوظة: ما منقول "وصلتنا" إلا إذا الإيميل وصل
      if (saved) letter().catch(() => letter()).catch(() => {}); else await letter();
      arrived(saved, n);
    } catch (err) {
      state(false);
      err.key ? say(err.key, true, [err.name, '']) : say('f.fail', true);
    }
  };

  // ===== وصلتنا =====
  function price() {
    if (!sentLook) return;
    const p = window.ideaPrice(sentLook.need);
    el('hpn').textContent = p ? p.name + T('h.about') : T('h.special');
    el('hpp').textContent = p ? p.from : T('h.quote');
  }
  function arrived(saved, n) {
    state(false); sentId = saved?.id || null; sentLook = { need: n, kind: kind(), color: S.color, vibe: S.vibe };
    files.forEach(f => f.url && URL.revokeObjectURL(f.url));
    forget(); S = fresh(); files = []; text.value = contact.value = '';
    price();
    el('hwf').hidden = guest() || !sentId; el('hwa').value = ''; el('hwk').disabled = false;
    form.hidden = true; done.hidden = false; quiet();
    done.focus({ preventScroll: true }); page.scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' });
    chipsDraw(); drawFiles();
    if (saved) window.ideaSaved?.(saved);
    if (window.currentUser) window.Mine.load();
  }
  function again(focus) {
    done.hidden = true; form.hidden = false; el('follow').hidden = true; sentId = sentLook = null;
    say('f.note'); drawFiles(); grow();
    if (focus) caret();
  }
  el('hag').onclick = () => again(true);
  el('hwf').onsubmit = async e => {
    e.preventDefault();
    const w = reach(el('hwa').value), b = el('hwk');
    if (w.error || w.email) { say(w.error === 'h.e.code' ? 'h.e.code' : 'h.wa.bad', true); return el('hwa').focus(); }
    b.disabled = true;
    try {
      await api('PATCH', 'mine/' + sentId, { whatsapp: w.value });
      say('h.wa.ok', true);
      mail({ subject: 'واتساب لطلب رقم ' + sentId, from_name: 'طبّقها', name: window.currentUser?.displayName || 'زائر', email: window.currentUser?.email, message: 'صاحب الطلب رقم ' + sentId + ' بيفضّل الرد على واتساب: ' + w.value }).catch(() => {});
    } catch (err) { b.disabled = false; say('h.wa.fail', true); }
  };

  // ===== أي زر "ابعت فكرتك" بالموقع =====
  // work و need: اختياراته من "جرّب" أو الحاسبة. budget: كبس "ميزانيتك أقل؟"
  window.openIdea = ({ work, need: wants, budget } = {}) => {
    if (!welcome.hidden) el('skip').click();
    if (cur.p !== 0) go(0);
    if (busy) return; // عم نبعت: ما منغيّر إشي بالنص
    if (!done.hidden) again(false);
    const chosen = window.choices?.() || {};
    work = work || chosen.work; wants = wants || chosen.need;
    if (work) S.work = work;
    if (wants) S.need = wants;
    // كلامه ما منلمسه. بس إذا المربع فاضي (أو فيه جملتنا الجاهزة) منعبّيه من اختياراته
    if ((work || wants) && (!text.value.trim() || S.auto)) {
      const w = S.work ? ' ' + T('h.for.' + S.work) : '';
      text.value = S.need && S.need !== 'other' ? T('h.want.' + S.need) + w + '.' : T('tr.msg.' + (S.work || 'other'));
      S.auto = true;
    }
    if (budget && !text.value.includes(T('h.budget'))) { text.value = text.value.trimEnd() + '\n' + T('h.budget') + ' '; S.auto = false; }
    grow(); say('f.note'); sync(); page.scrollTop = 0; caret();
  };
  document.addEventListener('click', e => { if (e.target.closest('[data-idea]')) window.openIdea(); });

  // ===== أفكارك وتطبيقاتك: نفس بيانات قائمة الحساب =====
  const STAGES = ['new', 'agreed', 'sample', 'started', 'ready'], mine = el('hmy');
  let tab = 0;
  const words = (tag, key, cls = '') => { const e = make(tag, { textContent: T(key), className: cls }); e.dataset.t = key; return e; };
  const press = (key, cls, onclick) => Object.assign(words('button', key, cls), { type: 'button', onclick });
  function cover(name, color, vibe) {
    const top = make('div', { className: 'h-t' }, make('span', { textContent: name, dir: 'auto' })), p = COLORS[color], v = VIBES[vibe];
    if (p?.bg) { top.style.background = p.bg; top.style.color = p.ac; }
    if (v) { top.style.fontFamily = v.font + ',Alexandria,sans-serif'; top.style.fontWeight = v.weight; }
    return top;
  }
  function ideaCard(x) {
    const n = STAGES.indexOf(x.status) + 1, bar = make('div', { className: 'h-br' }, ...STAGES.map((s, i) => make('i', { className: i < n ? 'y' : '' })));
    bar.setAttribute('role', 'img'); bar.setAttribute('aria-label', T('me.step').replace('{n}', n));
    const list = make('div', { className: 'h-files' }, ...(x.files || []).map(f => {
      const b = make('button', { type: 'button', textContent: f.name.split('/').pop(), dir: 'auto' });
      b.onclick = async () => { b.disabled = true; try { await window.saveFile(f); } catch (e) { b.textContent = T('h.nofile'); } b.disabled = false; };
      return b;
    }));
    return make('li', { className: 'h-k' }, cover(x.line, x.colors, x.vibe), make('div', { className: 'h-d' }, bar, words('small', 'h.s.' + x.status), x.files?.length ? list : null));
  }
  function appCard(x, ideas) {
    const from = ideas.find(i => i.id === x.id) || {};
    const when = x.delivered_at ? T('h.got.on') + ' ' + new Intl.DateTimeFormat(I18N.lang === 'en' ? 'en-GB' : 'ar-JO-u-nu-latn', { day: 'numeric', month: 'long' }).format(new Date(x.delivered_at)) : '';
    const open = /^https?:\/\//i.test(x.url) && Object.assign(words('a', 'me.open', 'h-gb'), { href: x.url, target: '_blank', rel: 'noopener noreferrer' });
    return make('li', { className: 'h-k' }, cover(x.name, from.colors, from.vibe), make('div', { className: 'h-d h-rw' }, make('small', { textContent: when }), open || null));
  }
  function drawMine() {
    const { user, data, failed, waiting } = window.Mine.get(), out = [];
    if (!user && !waiting) {
      const status = make('p', { className: 'h-sm' }); status.setAttribute('role', 'status');
      out.push(words('h2', 'h.join', 'h-join'), press('signin', 'h-gb', () => window.googleSignIn(key => { status.textContent = key ? T(key) : ''; })), status);
      mine.className = 'h-my out'; return mine.replaceChildren(...out);
    }
    mine.className = 'h-my';
    const tabs = make('div', { className: 'h-tb' }, ...['h.ideas', 'h.apps'].map((k, i) => {
      const b = press(k, '', () => { tab = i; drawMine(); mine.querySelectorAll('.h-tb button')[i].focus({ preventScroll: true }); });
      b.setAttribute('aria-pressed', tab === i); return b;
    }));
    out.push(tabs);
    if (failed) out.push(words('p', 'me.fail'), press('me.retry', 'h-gb', window.Mine.load));
    else if (!data) { const w = make('div', { className: 'h-gr h-wait' }, make('i'), make('i'), make('i')); w.setAttribute('role', 'status'); w.setAttribute('aria-label', T('me.loading')); out.push(w); }
    else {
      const list = tab ? data.apps : data.ideas;
      out.push(list.length ? make('ul', { className: 'h-gr' }, ...list.map(x => tab ? appCard(x, data.ideas) : ideaCard(x))) : words('p', tab ? 'me.noapps' : 'h.first', 'h-empty'));
    }
    mine.replaceChildren(...out);
  }
  addEventListener('mine', drawMine);

  // خطوط الطوابع بالإنجليزي من Google Fonts (الملفات اللي بالموقع عربي بس)
  function latinFonts() {
    if (I18N.lang !== 'en' || el('hfonts')) return;
    document.head.append(make('link', { id: 'hfonts', rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Baloo+Bhaijaan+2:wght@700&family=El+Messiri:wght@600&family=Lalezar&display=swap' }));
  }
  function chipsDraw() { chips(el('hpl'), COLORS, 'color', swatch); chips(el('hvb'), VIBES, 'vibe', () => ''); }
  // دخل أو طلع: خانة "وين نرد عليك؟" بتطلع أو بتختفي
  addEventListener('user', () => { sync(); if (!done.hidden) el('hwf').hidden = guest() || !sentId; });
  addEventListener('langchange', () => {
    latinFonts(); chipsDraw(); if (!busy) drawFiles(); else sync(); price(); drawMine(); grow();
    if (!note.dataset.t && done.hidden && !busy) say('f.note');
    // الجملة الجاهزة بتتبدّل مع اللغة. كلام الزائر لأ
    if (S.auto) { const p = { work: S.work, need: S.need }, w = p.work ? ' ' + T('h.for.' + p.work) : ''; text.value = p.need && p.need !== 'other' ? T('h.want.' + p.need) + w + '.' : T('tr.msg.' + (p.work || 'other')); sync(); }
  });
  let wide = 0;
  new ResizeObserver(() => { if (form.clientWidth !== wide) { wide = form.clientWidth; grow(); } }).observe(form);

  latinFonts(); restore(); chipsDraw(); say('f.note'); grow(); sync(); drawMine();
})();
