// قسم "جرّب": تطبيق صغير بينكبس جوا التلفون. ولا إشي منه بيتخزن أو بينبعث.
(() => {
  const page = document.querySelector('.try-page'), q = s => page.querySelector(s);
  const phone = q('.ios.try'), screen = q('.ios-screen'), view = q('#scr'), note = q('#trn'), caption = q('#trc');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const img = k => 'images/try/' + k + '.webp';
  const money = n => I18N.lang === 'ar' ? n + '$' : '$' + n;

  // الأسئلة: الاسم، الخيارات، الخيار اللي خلص (إذا في)، واسم السؤال برسالة "اختار ... أول"
  const WAY = ['d.way', ['d.pickup', 'd.delivery'], null, 'd.x.way'];
  const size = (list, off) => ['d.size', list, off, 'd.x.size'];
  const SZ = ['S', 'M', 'L', 'XL'];
  const DATA = {
    shop: { name: 's.shop', sub: 's.new', owner: 'd.orders', ok: 'd.order', got: 'd.gotorder', items: [
      { k: 'shirt', p: 18, q: [size(SZ, 'XL'), WAY] }, { k: 'jeans', p: 25, q: [size(['30', '32', '34', '36'], '30'), WAY] },
      { k: 'jacket', p: 40, q: [size(SZ), WAY] }, { k: 'shoes', p: 35, q: [size(['40', '41', '42', '43'], '41'), WAY] }],
      list: [[3, ['42', 'd.delivery']], [1, ['32', 'd.pickup']]] },
    salon: { name: 'w.salon', sub: 'd.service', owner: 'd.bookings', ok: 's.confirm', got: 'd.gotbook',
      q: [['d.day', ['d.today', 'd.tomorrow', 'd.after'], null, 'd.x.day'], ['d.time', ['10:00', '11:30', '1:00', '2:30', '4:00', '5:30'], '11:30', 'd.x.time']],
      items: [{ k: 'cut', p: 12 }, { k: 'color', p: 45 }, { k: 'style', p: 20 }, { k: 'makeup', p: 30 }],
      list: [[3, ['d.today', '11:30']], [1, ['d.today', '6:00']]] },
    food: { name: 's.food', sub: 'd.eat', owner: 'd.kitchen', ok: 'd.order', got: 'd.gotorder',
      q: [['d.portion', ['d.regular', 'd.large'], null, 'd.x.portion'], WAY],
      items: [{ k: 'burger', p: 6 }, { k: 'shawarma', p: 4 }, { k: 'pizza', p: 8 }, { k: 'salad', p: 5 }],
      list: [[2, ['d.large', 'd.delivery']], [1, ['d.regular', 'd.pickup']]] },
    other: { name: 'd.yourwork', sub: 'd.anyservice', owner: 'd.bookings', ok: 's.confirm', got: 'd.gotbook',
      q: [['d.time', ['d.t1', 'd.t2', 'd.t3'], null, 'd.x.time'], ['d.where', ['d.ours', 'd.yours'], null, 'd.x.where']],
      items: [{ k: 'lesson', p: 10 }, { k: 'gym', p: 8 }, { k: 'clean', p: 25 }, { k: 'photo', p: 40 }],
      list: [[1, ['d.t1', 'd.ours']], [2, ['d.t0', 'd.yours']]] }
  };

  let kind = cur.k, step = 1, item = 0, chosen = [], error = -1, accepted = false, arrived = false, pulsed = false, open = false, timers = [];
  const data = () => DATA[kind], thing = () => data().items[item], questions = () => thing().q || data().q;
  const label = v => STRINGS[v] ? tx(v) : `<span dir="ltr">${v}</span>`;
  const plain = v => STRINGS[v] ? T(v) : v;
  const name = i => 'd.i.' + data().items[i].k;
  const picked = () => chosen.map((c, i) => plain(questions()[i][1][c])).join(I18N.lang === 'ar' ? '، ' : ', ');
  const row = (i, sub, extra, cls = '') => `<div class="li ${cls}"><img src="${img(data().items[i].k)}" alt=""><div>${tx(name(i))}<span class="sm">${sub}</span></div>${extra || `<bdi class="sm">${money(data().items[i].p)}</bdi>`}</div>`;
  const order = fresh => row(item, esc(picked()), accepted ? tx('d.accepted', 'span', 'ok') : `<button type="button" data-a="accept">${tx('d.accept')}</button>`, 'nw' + (fresh ? ' in' : ''));

  const screens = {
    1: back => `<div class="pad">${tx(data().name, 'p', 'h')}${tx(data().sub, 'p', 'sm')}<div class="gd">${data().items.map((o, i) =>
      `<button type="button" class="cd${!i && !pulsed ? ' pu' : ''}" data-a="item" data-i="${i}"><img src="${img(o.k)}" alt=""${back === i ? ' style="view-transition-name:hero"' : ''}><span>${tx(name(i), 'b')}<bdi>${money(o.p)}</bdi></span></button>`).join('')}</div></div>`,
    2: () => `<button type="button" class="bk" data-a="back" data-ta="d.back" aria-label="${esc(T('d.back'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button><img class="hero" src="${img(thing().k)}" alt="${esc(T(name(item)))}" style="view-transition-name:hero"><div class="dt"><div class="pr">${tx(name(item), 'span', 'h')}<strong><bdi>${money(thing().p)}</bdi></strong></div>${questions().map((g, n) =>
      `${tx(g[0], 'p', 'sm')}<div class="op${g[1].length > 4 || g[1][0] === 'd.t1' ? ' t3' : ''}" role="group" aria-label="${esc(T(g[0]))}">${g[1].map((o, i) => `<button type="button" data-a="opt" data-q="${n}" data-i="${i}" aria-pressed="${chosen[n] === i}"${o === g[2] ? ' disabled' : ''}>${label(o)}</button>`).join('')}</div>`).join('')}<p class="er" aria-live="polite">${error < 0 ? '' : esc(T('d.err').replace('{x}', T(questions()[error][3])))}</p><button type="button" class="ct" data-a="ok">${tx(data().ok)}</button></div>`,
    3: () => `<div class="pad">${tx(data().owner, 'p', 'h')}<div class="ls">${arrived ? order() : ''}${data().list.map(([i, v]) => row(i, v.map(x => esc(plain(x))).join(I18N.lang === 'ar' ? '، ' : ', '))).join('')}</div><button type="button" class="re" data-a="again">${tx('d.again')}</button></div>`
  };

  function render(back) {
    view.innerHTML = screens[step](back);
    screen.classList.toggle('ow', step === 3);
    caption.dataset.t = step === 3 ? 'd.mine' : 'd.theirs'; caption.textContent = T(caption.dataset.t);
    q('.tr-end').hidden = step !== 3;
    if (step === 1) pulsed = true;
  }
  const clear = () => { timers.forEach(clearTimeout); timers = []; note.classList.remove('on'); };
  // الصورة بتكبر من البطاقة لصفحة المنتج (View Transitions، إذا المتصفح بيدعمها)
  function move(change, el) {
    if (!document.startViewTransition || calm.matches) return change();
    if (el) el.style.viewTransitionName = 'hero';
    phone.classList.add('vt');
    document.startViewTransition(() => { if (el) el.style.viewTransitionName = ''; change(); }).finished.finally(() => phone.classList.remove('vt'));
  }
  function start(back) { clear(); step = 1; chosen = []; error = -1; arrived = accepted = false; render(back); }
  function owner() {
    step = 3; arrived = accepted = false; render(); view.focus({ preventScroll: true });
    timers.push(setTimeout(() => {
      note.innerHTML = `<img src="${img(thing().k)}" alt=""><span>${tx(data().got, 'b')}${tx(name(item))}${I18N.lang === 'ar' ? '، ' : ', '}${esc(picked())}</span>`;
      note.classList.add('on');
    }, 500));
    timers.push(setTimeout(() => { arrived = true; view.querySelector('.ls').insertAdjacentHTML('afterbegin', order(true)); }, 1100));
    timers.push(setTimeout(() => note.classList.remove('on'), 4500));
  }

  // التلفون بيتحرك لنص الشاشة
  function centre() {
    if (open) return;
    const a = phone.getBoundingClientRect();
    open = true; page.classList.add('open');
    page.scrollTop = 0; fit();
    const b = phone.getBoundingClientRect();
    if (!calm.matches && b.width) phone.animate([{ transformOrigin: '0 0', transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 550, easing: 'cubic-bezier(.23,1,.32,1)' });
  }
  // التلفون مرسوم على عرض 292، ومنصغّره شوي إذا الشاشة صغيرة. النزول بالصفحة بيضل طبيعي.
  function fit() {
    if (!page.clientHeight) return;
    const room = page.clientHeight - (innerWidth <= 760 ? 160 : 110);
    phone.style.zoom = Math.min(1, (page.clientWidth - 24) / 292, Math.max(innerWidth <= 760 ? .9 : .8, room / 604));
  }

  view.addEventListener('click', e => {
    const t = e.target.closest('[data-a]'); if (!t) return;
    const a = t.dataset.a;
    if (a === 'item') { const photo = t.querySelector('img'); centre(); item = +t.dataset.i; chosen = questions().map(() => null); error = -1; move(() => { step = 2; render(); view.focus({ preventScroll: true }); }, photo); }
    else if (a === 'back') move(() => start(item));
    else if (a === 'again') move(() => start());
    else if (a === 'opt') { chosen[t.dataset.q] = +t.dataset.i; error = -1; render(); view.querySelector(`[data-q="${t.dataset.q}"][data-i="${t.dataset.i}"]`).focus({ preventScroll: true }); }
    else if (a === 'ok') { error = chosen.indexOf(null); if (error >= 0) render(); else move(owner); }
    else if (a === 'accept') { accepted = true; t.outerHTML = tx('d.accepted', 'span', 'ok'); }
  });
  page.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => { kind = b.dataset.k; centre(); move(() => start()); }));
  q('.tr-go').onclick = () => {
    const m = document.getElementById('m');
    if (!m.value || m.dataset.auto) { m.value = T('tr.msg.' + kind); m.dataset.auto = 1; }
    go(4);
  };
  // تبديل اللغة أو فتح القسم: منعيد رسم نفس الشاشة
  addEventListener('pick', () => { if (cur.k !== kind) { kind = cur.k; start(); } else render(); note.classList.remove('on'); });
  new ResizeObserver(fit).observe(page);
  render();
})();
