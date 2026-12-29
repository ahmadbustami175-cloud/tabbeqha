// قائمة الحساب: الأيقونة بأعلى الموقع، وفيها الدخول و"أفكاري" و"تطبيقاتي" واللغة والمظهر.
// كل كلام الزبائن بينحط بـ textContent، يعني بيضل نص وما بيشتغل ككود.
(() => {
  const btn = document.getElementById('acct'), sheet = matchMedia('(max-width:760px)');
  const STAGES = ['new', 'agreed', 'sample', 'started', 'ready'];
  const PERSON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>';
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(Boolean)); return e; };
  const text = (tag, key, cls = '') => { const e = el(tag, { textContent: T(key), className: cls }); e.dataset.t = key; return e; };
  const button = (key, cls, onclick) => Object.assign(text('button', key, cls), { type: 'button', onclick });
  // user: لسا ما عرفنا (undefined) أو زائر (null) أو مسجّل
  let user = window.currentUser, data = null, failed = false, note = '', asked = 0;
  const remembered = () => { try { return !!localStorage.getItem('signed'); } catch (e) { return false; } };

  // ===== الأيقونة =====
  const letter = () => el('span', { className: 'av-l', textContent: (Array.from((user.displayName || user.email || '?').trim())[0] || '?').toUpperCase() });
  function avatar() {
    if (!user?.photoURL) return user ? letter() : null;
    const img = el('img', { alt: '', referrerPolicy: 'no-referrer', src: user.photoURL });
    img.onerror = () => img.replaceWith(letter());
    return img;
  }
  function icon() {
    const a = avatar();
    if (a) btn.replaceChildren(a); else btn.innerHTML = PERSON;
    btn.setAttribute('aria-label', T('me.title'));
  }

  // ===== اللوحة =====
  const back = el('div', { className: 'me-back', hidden: true });
  const body = el('div', { className: 'me-body' });
  const grab = el('div', { className: 'me-grab', ariaHidden: 'true' });
  const panel = el('div', { id: 'me', className: 'me', hidden: true, tabIndex: -1 }, grab, body);
  panel.setAttribute('role', 'dialog');
  document.body.append(back, panel);

  function choices(label, options, current, choose) {
    const row = el('div', { className: 'me-seg' });
    row.setAttribute('role', 'group'); row.setAttribute('aria-label', T(label));
    for (const [value, name, key] of options) {
      const b = key ? button(key, '', () => choose(value)) : el('button', { type: 'button', textContent: name, lang: value, onclick: () => choose(value) });
      b.dataset.v = value; b.setAttribute('aria-pressed', value === current);
      row.append(b);
    }
    return el('div', { className: 'me-set' }, text('h3', label), row);
  }
  const mode = () => document.getElementById('mode').getAttribute('aria-checked') === 'true' ? 'dark' : 'light';
  const settings = () => el('div', { className: 'me-sets' },
    choices('me.lang', [['ar', 'عربي'], ['en', 'English']], I18N.lang, v => {
      if (v === I18N.lang) return;
      I18N.lang = v; try { localStorage.setItem('lang', v); } catch (e) {}
      redraw();
    }),
    // نفس زر الشمس والقمر، فالاثنين بيتغيروا مع بعض
    choices('me.mode', [['light', '', 'me.light'], ['dark', '', 'me.dark']], mode(), v => { if (v !== mode()) document.getElementById('mode').click(); }));

  function idea(x) {
    const n = STAGES.indexOf(x.status) + 1;
    const bar = el('div', { className: 'me-bar' }, ...STAGES.map((s, i) => el('i', { className: i < n ? 'on' : '' })));
    bar.setAttribute('role', 'img'); bar.setAttribute('aria-label', T('me.step').replace('{n}', n));
    return el('li', {}, el('p', { textContent: x.line, dir: 'auto' }), bar, text('small', 'me.s.' + STAGES[n - 1]));
  }
  function app(x) {
    const when = x.delivered_at ? new Intl.DateTimeFormat(I18N.lang === 'en' ? 'en-GB' : 'ar-JO-u-nu-latn', { dateStyle: 'medium' }).format(new Date(x.delivered_at)) : '';
    const open = /^https?:\/\//i.test(x.url) && Object.assign(text('a', 'me.open', 'me-open'), { href: x.url, target: '_blank', rel: 'noopener noreferrer' });
    return el('li', { className: 'me-app' }, el('div', {}, el('strong', { textContent: x.name, dir: 'auto' }), el('small', { textContent: when })), open);
  }
  const section = (title, items, make, empty) => el('section', {}, text('h3', title), items.length ? el('ul', {}, ...items.map(make)) : text('p', empty, 'me-empty'));
  function mine() {
    if (failed) return el('div', { className: 'me-fail' }, text('p', 'me.fail'), button('me.retry', 'me-btn', load));
    if (!data) {
      const wait = el('div', { className: 'me-wait' }, el('i'), el('i'), el('i'));
      wait.setAttribute('role', 'status'); wait.setAttribute('aria-label', T('me.loading'));
      return wait;
    }
    return el('div', {}, section('me.ideas', data.ideas, idea, 'me.noideas'), section('me.apps', data.apps, app, 'me.noapps'));
  }

  function draw() {
    dispatchEvent(new Event('mine')); // الرئيسية بترسم "أفكارك" من نفس البيانات
    icon();
    panel.setAttribute('aria-label', T('me.title'));
    if (panel.hidden) return;
    // الفوكس بيضل على نفس الزر بعد إعادة الرسم
    const at = document.activeElement, keep = body.contains(at) && (at.dataset.v ? `[data-v="${at.dataset.v}"]` : at.dataset.t ? `[data-t="${at.dataset.t}"]` : '');
    const parts = [];
    if (user) {
      parts.push(el('div', { className: 'me-who' }, el('span', { className: 'me-av' }, avatar()), el('strong', { textContent: user.displayName || user.email, dir: 'auto' })),
        mine(), button('me.new', 'me-btn main', () => { close(); window.openIdea(); }),
        settings(), button('signout', 'me-btn', () => { close(); document.getElementById('signout').click(); }));
    } else if (user === undefined && remembered()) {
      parts.push(mine(), settings());
    } else {
      parts.push(text('p', 'me.guest', 'me-lead'), button('signin', 'me-btn main', () => window.googleSignIn(key => { note = key; draw(); })),
        el('p', { className: 'me-note', textContent: note ? T(note) : '', role: 'status' }), settings());
    }
    body.replaceChildren(...parts);
    if (keep) (body.querySelector(keep) || panel).focus({ preventScroll: true });
  }

  async function load() {
    if (!user) return;
    const who = user, id = ++asked;
    failed = false; draw();
    try {
      await claims();
      const got = await api('GET', 'mine');
      if (id !== asked || user !== who) return;
      data = got;
    } catch (e) {
      if (id !== asked || user !== who) return;
      failed = true;
    }
    draw();
  }

  window.Mine = { load, get: () => ({ user, data, failed, waiting: user === undefined && remembered() }) };

  function place() {
    panel.style.left = panel.style.top = panel.style.maxHeight = '';
    if (sheet.matches) return;
    const r = btn.getBoundingClientRect(), w = panel.offsetWidth;
    panel.style.left = Math.max(10, Math.min(innerWidth - w - 10, r.left + r.width / 2 - w / 2)) + 'px';
    panel.style.top = r.bottom + 8 + 'px';
    panel.style.maxHeight = innerHeight - r.bottom - 18 + 'px';
  }
  function open() {
    note = ''; panel.hidden = back.hidden = false; panel.style.transform = '';
    btn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('me-on');
    draw(); place(); panel.focus({ preventScroll: true });
    if (user) load();
  }
  function close() {
    if (panel.hidden) return;
    panel.hidden = back.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('me-on');
    btn.focus({ preventScroll: true });
  }
  btn.onclick = () => panel.hidden ? open() : close();
  back.onclick = close;
  document.addEventListener('keydown', e => {
    if (panel.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); return close(); }
    if (e.key !== 'Tab') return;
    const all = [...panel.querySelectorAll('button, a[href]')], first = all[0], last = all[all.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  // سحب لتحت على الموبايل
  let from = null, moved = 0;
  panel.addEventListener('touchstart', e => { from = sheet.matches && (panel.scrollTop <= 0 || e.target === grab) ? e.touches[0].clientY : null; moved = 0; }, { passive: true });
  panel.addEventListener('touchmove', e => {
    if (from === null) return;
    moved = e.touches[0].clientY - from;
    if (moved > 0 && e.cancelable) { e.preventDefault(); panel.style.transform = `translateY(${moved}px)`; }
  }, { passive: false });
  const release = () => { if (from !== null && moved > 70) close(); panel.style.transform = ''; from = null; };
  panel.addEventListener('touchend', release);
  panel.addEventListener('touchcancel', release);
  addEventListener('resize', () => { if (!panel.hidden) place(); });

  // ===== ربط فكرة انبعتت بدون دخول =====
  // السر بيضل بهالتبويب بس (sessionStorage)، عشان ما ينربط بحساب حدا تاني بعدين
  const stored = () => { try { return JSON.parse(sessionStorage.getItem('claims')) || []; } catch (e) { return []; } };
  const store = list => { try { sessionStorage.setItem('claims', JSON.stringify(list.slice(-5))); } catch (e) {} };
  let claiming = null;
  function claims() {
    return claiming ||= (async () => {
      for (const c of stored()) {
        try { await api('POST', 'claim', c); }
        catch (e) { if (e.status !== 404) continue; }
        store(stored().filter(x => x.id !== c.id));
      }
    })().finally(() => { claiming = null; });
  }

  // بعد إرسال فكرة بدون دخول
  const follow = document.getElementById('follow'), say = follow.querySelector('p'), go1 = follow.querySelector('button');
  go1.onclick = () => window.googleSignIn(key => { say.dataset.t = key || 'me.follow'; say.textContent = T(say.dataset.t); });
  window.ideaSaved = r => {
    if (!r?.claim) return;
    store([...stored(), { id: r.id, claim: r.claim }]);
    if (window.currentUser) return claims();
    say.dataset.t = 'me.follow'; say.textContent = T('me.follow'); go1.hidden = false; follow.hidden = false;
  };

  addEventListener('user', () => {
    const next = window.currentUser, changed = next?.uid !== user?.uid;
    user = next; note = '';
    if (changed) { data = null; failed = false; asked++; }
    if (user) {
      claims().then(() => {
        if (follow.hidden || window.currentUser !== user) return;
        say.dataset.t = stored().length ? 'me.nolink' : 'me.linked'; say.textContent = T(say.dataset.t); go1.hidden = true;
      });
      load();
    } else follow.hidden = true;
    draw(); if (!panel.hidden) place();
  });
  addEventListener('langchange', () => { draw(); if (!panel.hidden) place(); });
  new MutationObserver(() => { if (!panel.hidden) body.querySelectorAll('.me-seg [data-v="light"], .me-seg [data-v="dark"]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === mode())); })
    .observe(document.getElementById('mode'), { attributes: true, attributeFilter: ['aria-checked'] });
  draw();
})();
