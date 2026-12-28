// قسم "جرّب": تطبيق صغير بينكبس جوا التلفون. ولا إشي منه بيتخزن أو بينبعث.
(() => {
  const page = document.querySelector('.try-page'), q = s => page.querySelector(s);
  const phone = q('.ios.try'), screen = q('.ios-screen'), view = q('#scr'), note = q('#trn'), caption = q('#trc');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  // حالة التلفون: أي شاشة، وشو اختار الزائر
  const s = { kind: cur.k, step: 1, item: 0, chosen: [], error: -1, accepted: false, arrived: false, pulse: true };
  let open = false, timers = [];
  const { questions } = Phones;

  function render(back) {
    view.innerHTML = Phones.html(s, back, true);
    screen.classList.toggle('ow', s.step === 3);
    caption.dataset.t = s.step === 3 ? 'd.mine' : 'd.theirs'; caption.textContent = T(caption.dataset.t);
    q('.tr-end').hidden = s.step !== 3;
    if (s.step === 1) s.pulse = false;
  }
  const clear = () => { timers.forEach(clearTimeout); timers = []; note.classList.remove('on'); };
  // الصورة بتكبر من البطاقة لصفحة المنتج (View Transitions، إذا المتصفح بيدعمها)
  function move(change, el) {
    if (!document.startViewTransition || calm.matches) return change();
    // صورة وحدة بس بتحمل الاسم، وإلا المتصفح بيلغي الحركة وبيطلّع خطأ
    view.querySelectorAll('.cd img').forEach(i => i.style.viewTransitionName = '');
    if (el) el.style.viewTransitionName = 'hero';
    phone.classList.add('vt');
    const vt = document.startViewTransition(() => { if (el) el.style.viewTransitionName = ''; change(); });
    // كبسات ورا بعض بتقطع الحركة: هاد عادي ومش خطأ
    vt.ready.catch(() => {});
    vt.finished.finally(() => { phone.classList.remove('vt'); view.querySelectorAll('.cd img').forEach(i => i.style.viewTransitionName = ''); }).catch(() => {});
  }
  function start(back) { clear(); Object.assign(s, { step: 1, chosen: [], error: -1, arrived: false, accepted: false }); render(back); }
  function owner() {
    Object.assign(s, { step: 3, arrived: false, accepted: false }); render(); view.focus({ preventScroll: true });
    timers.push(setTimeout(() => { note.innerHTML = Phones.note(s); note.classList.add('on'); }, 500));
    timers.push(setTimeout(() => { s.arrived = true; view.querySelector('.ls').insertAdjacentHTML('afterbegin', Phones.order(s, true)); }, 1100));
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
    if (a === 'item') { const photo = t.querySelector('img'); centre(); s.item = +t.dataset.i; s.chosen = questions(s).map(() => null); s.error = -1; move(() => { s.step = 2; render(); view.focus({ preventScroll: true }); }, photo); }
    else if (a === 'back') move(() => start(s.item));
    else if (a === 'again') move(() => start());
    else if (a === 'opt') { s.chosen[t.dataset.q] = +t.dataset.i; s.error = -1; render(); view.querySelector(`[data-q="${t.dataset.q}"][data-i="${t.dataset.i}"]`).focus({ preventScroll: true }); }
    else if (a === 'ok') { s.error = s.chosen.indexOf(null); if (s.error >= 0) render(); else move(owner); }
    else if (a === 'accept') { s.accepted = true; t.outerHTML = tx('d.accepted', 'span', 'ok'); }
  });
  page.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => { s.kind = b.dataset.k; centre(); move(() => start()); }));
  q('.tr-go').onclick = () => {
    const m = document.getElementById('m');
    if (!m.value || m.dataset.auto) { m.value = T('tr.msg.' + s.kind); m.dataset.auto = 1; }
    go(4);
  };
  // تبديل اللغة أو فتح القسم: منعيد رسم نفس الشاشة
  addEventListener('pick', () => { if (cur.k !== s.kind) { s.kind = cur.k; start(); } else render(); note.classList.remove('on'); });
  new ResizeObserver(fit).observe(page);
  render();
})();
