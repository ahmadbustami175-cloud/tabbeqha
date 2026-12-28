// قسم "جرّب": التلفون ثابت وشاشته بتتبدل مع النزول (scroll-snap عادي)
(() => {
  const page = document.querySelector('.try-page'), q = s => page.querySelector(s);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const stick = q('.tr-stick'), phone = q('.ios.try'), scr = q('#scr'), slot = q('.tr-slot'), area = q('.tr-area');
  const dots = [...page.querySelectorAll('.tr-dots button')];

  // ===== شاشات كل نوع (هلأ الصالون بس) =====
  const svc = (name, mins, price, on) => `<div class="s-svc${on ? ' on' : ''}"><i></i><div>${tx(name)}<small><span dir="ltr">${mins}</span> ${tx('sl.min')}</small></div><b dir="ltr">${price}</b></div>`;
  const chips = (list, on, cls) => `<div class="${cls}">${list.map((v, i) => `<span${i === on ? ' class="on"' : ''}>${v}</span>`).join('')}</div>`;
  const line = (k, v) => `<div class="s-line">${tx(k)}<b>${v}</b></div>`;
  const slotRow = (time, name, what, tag) => `<div class="s-slot${tag === 'sl.new' ? ' new' : ''}"><time dir="ltr">${time}</time><div>${tx(name, 'b')}${tx(what)}</div>${tx(tag, 'em')}</div>`;
  const stories = {
    salon: [
      () => tx('w.salon', 'b', 'ios-title') + chips([tx('sl.hair'), tx('sl.nails'), tx('sl.skin')], 0, 's-cats')
        + svc('w.cut', 30, '10$', true) + svc('w.dye', 90, '35$') + svc('w.style', 45, '15$')
        + tx('s.pick', 'b', 's-h') + chips(['10:00', '11:00', '12:30', '2:00', '3:00', '4:00'], 2, 's-times') + tx('s.confirm', 'div', 'ios-cta'),
      () => '<div class="s-ok"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 10 17.5 19 7"/></svg></div>' + tx('sl.done', 'b', 's-big') + tx('sl.see', 'span', 's-sub')
        + '<div class="s-ticket">' + line('sl.svc', tx('w.cut')) + line('sl.day', tx('sl.date')) + line('sl.time', '<span dir="ltr">12:30</span>') + line('sl.price', '<span dir="ltr">10$</span>') + tx('sl.pay', 'p') + '</div>'
        + tx('sl.cal', 'div', 's-ghost') + tx('sl.edit', 'div', 'ios-cta'),
      () => tx('sl.today', 'b', 'ios-title') + tx('sl.date', 'span', 's-date')
        + '<div class="s-stats"><div><b>4</b>' + tx('sl.booked') + '</div><div><b>1</b>' + tx('sl.new') + '</div><div><b>3</b>' + tx('sl.free') + '</div></div>'
        + slotRow('10:00', 'sl.n1', 'w.dye', 'sl.ok') + slotRow('12:30', 'sl.n2', 'w.cut', 'sl.new') + slotRow('2:00', 'sl.n3', 'w.style', 'sl.ok') + slotRow('4:00', 'sl.n4', 'w.cut', 'sl.ok')
        + '<div class="s-nav">' + tx('sl.tab1', 'span', 'on') + tx('sl.tab2') + tx('sl.tab3') + '</div>'
    ]
  };
  const captions = { salon: ['sl.c1', 'sl.c2', 'sl.c3'] };

  let step = 0, story = null;
  const H = () => page.clientHeight;
  const goTo = n => page.scrollTo({ top: n * H(), behavior: calm.matches ? 'auto' : 'smooth' });

  function show(animate) {
    page.classList.toggle('open', step > 0);
    page.classList.toggle('end', step === 4);
    const s = Math.max(0, Math.min(2, step - 1));
    [...scr.querySelectorAll('.pg')].forEach((p, i) => { p.dataset.at = i === s ? 'now' : i < s ? 'before' : 'after'; p.inert = i !== s; });
    dots.forEach((d, i) => { i === s && step ? d.setAttribute('aria-current', 'step') : d.removeAttribute('aria-current'); });
    if (story) {
      const k = step === 4 ? 'tr.end' : captions[cur.k][s];
      const t = q('#trt'), d = q('#trd');
      t.dataset.t = step === 4 ? k : k + '.t'; t.textContent = T(t.dataset.t);
      d.hidden = step === 4; d.dataset.t = k + '.d'; d.textContent = step === 4 ? '' : T(d.dataset.t);
      dots.forEach((x, i) => x.setAttribute('aria-label', T(captions[cur.k][i] + '.t')));
    }
    place(animate);
  }

  // التلفون إله مقاس ثابت، ومنصغّره ونحرّكه بـ transform عشان يضل كامل
  function place(animate) {
    const box = (step ? area : slot).getBoundingClientRect(), base = stick.getBoundingClientRect(), w = phone.offsetWidth, h = phone.offsetHeight;
    if (!base.width || !w) return;
    const s = Math.min((box.width - 30) / w, (box.height - 6) / h, step ? 1.05 : Math.min(1, 240 / w));
    phone.style.transition = animate ? '' : 'none';
    phone.style.transform = `translate(${box.left - base.left + (box.width - w * s) / 2}px, ${box.top - base.top + (box.height - h * s) / 2}px) scale(${s})`;
  }

  function render() {
    story = stories[cur.k] || null;
    page.classList.toggle('story', !!story);
    scr.classList.toggle('flow', !!story);
    if (story) scr.innerHTML = story.map(f => `<div class="pg">${f()}</div>`).join('');
    else { step = 0; page.scrollTop = 0; }
    show(false);
  }

  let queued = false;
  page.addEventListener('scroll', () => {
    if (queued) return; queued = true;
    requestAnimationFrame(() => { queued = false; const n = story && H() ? Math.round(page.scrollTop / H()) : 0; if (n !== step) { step = n; show(true); } });
  }, { passive: true });
  dots.forEach((d, i) => d.onclick = () => goTo(i + 1));
  page.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => { if (story) { goTo(1); } }));
  q('.tr-go').onclick = () => {
    const m = document.getElementById('m');
    if (!m.value || m.dataset.auto) { m.value = T('other.msg') + T('k.' + cur.k).toLowerCase(); m.dataset.auto = 1; }
    go(3);
  };
  addEventListener('pick', render);
  addEventListener('langchange', () => show(false));
  // بيشتغل كمان لما نرجع للقسم من قسم تاني أو لما يتغيّر المقاس
  new ResizeObserver(() => { if (!H()) return; if (step) page.scrollTop = step * H(); show(false); }).observe(page);
  document.fonts.ready.then(() => show(false));
  render();
})();
