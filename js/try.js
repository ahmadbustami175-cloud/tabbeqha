// قسم "جرّب": التلفون ثابت وشاشته بتتبدل مع النزول (scroll-snap عادي)
(() => {
  const page = document.querySelector('.try-page'), q = s => page.querySelector(s);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const stick = q('.tr-stick'), phone = q('.ios.try'), scr = q('#scr'), slot = q('.tr-slot'), area = q('.tr-area');
  const dots = [...page.querySelectorAll('.tr-dots button')];

  // ===== شاشات كل نوع =====
  // رسومات المنتجات والأطباق (SVG من رسمنا، مش صور)
  const art = {
    shirt: 'M8 4 3 7l2 4 2-1v10h10V10l2 1 2-4-5-3c-1 3-7 3-8 0z',
    shoe: 'M2 16V9l5 1c1 3 4 3 6 2l3 3c4 0 6 1 6 4v1H2z',
    bag: 'M5 8h14l1 13H4zM8 8a4 4 0 0 1 8 0h-2a2 2 0 0 0-4 0z',
    cap: 'M3 16c0-12 16-12 16-2l4 3H3z',
    dress: 'M9 3h2c0 2 2 2 2 0h2l-1 6 5 12H5l5-12z',
    glass: 'M2 9h8a4 4 0 0 1-8 1zM14 9h8v1a4 4 0 0 1-8-1zM10 10h4v1h-4z',
    burger: 'M3 10c1-8 17-8 18 0zM3 12h18v3H3zM3 17h18c0 5-18 5-18 0z',
    skewer: 'M2 11h4V7h4v4h1V7h4v4h1V7h4v4h2v2h-2v4h-4v-4h-1v4h-4v-4h-1v4H6v-4H2z',
    cup: 'M6 7h12l-2 15H8zM13 7l2-6h4v2h-3l-1 4z',
    cake: 'M3 12l18-6v15H3zm2 3v2h14v-2zM14 3a2 2 0 1 1 4 0 2 2 0 0 1-4 0z'
  };
  const pic = (n, cls = '') => `<span class="s-pic ${cls}" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="${art[n]}"/></svg></span>`;
  const ltr = v => `<b dir="ltr">${v}</b>`;
  const svc = (name, mins, price, on) => `<div class="s-svc${on ? ' on' : ''}"><i></i><div>${tx(name)}<small><span dir="ltr">${mins}</span> ${tx('sl.min')}</small></div><b dir="ltr">${price}</b></div>`;
  const chips = (list, on, cls) => `<div class="${cls}">${list.map((v, i) => `<span${i === on ? ' class="on"' : ''}>${v}</span>`).join('')}</div>`;
  const line = (k, v) => `<div class="s-line">${tx(k)}<b>${v}</b></div>`;
  const slotRow = (time, name, what, tag) => `<div class="s-slot${tag === 'sl.new' ? ' new' : ''}"><time dir="ltr">${time}</time><div>${tx(name, 'b')}${tx(what)}</div>${tx(tag, 'em')}</div>`;
  const stories = {
    shop: [
      () => tx('s.shop', 'b', 'ios-title') + tx('sh.search', 'div', 's-search') + chips([tx('sh.all'), tx('sh.clothes'), tx('sh.acc')], 0, 's-cats')
        + '<div class="s-grid">' + [['shirt', 's.shirt', '12$'], ['shoe', 's.shoe', '30$'], ['bag', 's.bag', '18$'], ['dress', 'sh.dress', '25$'], ['cap', 'col.cap', '8$'], ['glass', 'sh.glasses', '10$']].map(p => `<div>${pic(p[0])}${tx(p[1])}${ltr(p[2])}</div>`).join('') + '</div>',
      () => pic('shirt', 's-hero') + '<div class="s-head">' + tx('s.shirt', 'b') + ltr('12$') + '</div>' + tx('sh.about', 'span', 's-sub s-start')
        + tx('sh.color', 'b', 's-h') + '<div class="s-colors"><i class="on"></i><i></i><i></i></div>'
        + tx('sh.size', 'b', 's-h') + chips(['S', 'M', 'L', 'XL'], 1, 's-sizes') + tx('s.wa', 'div', 'ios-cta'),
      () => tx('sh.orders', 'b', 'ios-title') + tx('sh.two', 'span', 's-date')
        + [['shirt', 's.shirt', 'M', '12$', 'sl.n1', 'sl.new'], ['shoe', 's.shoe', '38', '30$', 'sl.n2', 'sl.new'], ['bag', 's.bag', '', '18$', 'sl.n3', 'sh.sent']].map(o =>
          `<div class="s-order${o[5] === 'sl.new' ? ' new' : ''}">${pic(o[0])}<div>${tx(o[1], 'b')}<span>${tx(o[4])}${o[2] ? ' · <span dir="ltr">' + o[2] + '</span>' : ''}</span></div><div class="s-end">${ltr(o[3])}${tx(o[5], 'em')}</div></div>`).join('')
        + tx('sh.ready', 'div', 'ios-cta')
    ],
    food: [
      () => tx('s.food', 'b', 'ios-title') + '<div class="s-tabs">' + tx('s.grill', 'span', 'on') + tx('fd.sand') + tx('fd.drinks') + tx('fd.sweets') + '</div>'
        + [['skewer', 'fd.kebab', 'fd.kebab.d', '9$'], ['skewer', 'fd.shish', 'fd.shish.d', '8$'], ['burger', 'c.burger', 'fd.burger.d', '5$'], ['cake', 's.sweet', 'fd.sweet.d', '4$']].map((d, i) =>
          `<div class="s-dish">${pic(d[0])}<div>${tx(d[1], 'b')}${tx(d[2])}${ltr(d[3])}</div><i class="${i < 2 ? 'on' : ''}">${i < 2 ? '1' : '+'}</i></div>`).join('')
        + '<div class="s-cart">' + tx('fd.cart') + ltr('17$') + '</div>',
      () => tx('fd.order', 'b', 'ios-title') + '<div class="s-table">' + tx('fd.table') + '<div><i>−</i><b>4</b><i>+</i></div></div>'
        + [['fd.kebab', 1, '9$'], ['fd.shish', 1, '8$'], ['c.juice', 2, '4$']].map(l => `<div class="s-line"><span><b dir="ltr">${l[1]}×</b> ${tx(l[0])}</span>${ltr(l[2])}</div>`).join('')
        + tx('fd.note', 'div', 's-note') + '<div class="s-line s-total">' + tx('col.total') + ltr('21$') + '</div>' + tx('fd.cashier', 'span', 's-sub') + tx('s.send', 'div', 'ios-cta'),
      () => tx('fd.kitchen', 'b', 'ios-title') + tx('fd.queue', 'span', 's-date')
        + [[1, 4, 2, ['fd.kebab', 'fd.shish'], 'fd.cooking'], [2, 7, 1, ['c.burger', 'c.juice'], 'fd.waiting'], [3, 2, 1, ['s.sweet'], 'fd.waiting']].map(k =>
          `<div class="s-kit${k[0] === 1 ? ' now' : ''}"><strong>${k[0]}</strong><div><div class="s-head"><span>${tx('fd.table')} <b dir="ltr">${k[1]}</b></span>${tx(k[4], 'em')}</div>${k[3].map((x, i) => `<span><span dir="ltr">${i ? 1 : k[2]}×</span> ${tx(x)}</span>`).join('')}</div></div>`).join('')
        + tx('fd.ready', 'div', 'ios-cta')
    ],
    other: [
      () => '<div class="s-banner">' + '<b class="ios-title" id="oname" data-t="s.other">' + esc(T('s.other')) + '</b>' + tx('ot.welcome') + '</div>' + tx('s.services', 'b', 's-h')
        + '<div class="s-tiles">' + [['ot.book', 'M5 4h14v16H5zM5 9h14M9 2v4M15 2v4'], ['ot.prices', 'M4 12l8-8h8v8l-8 8zM15.5 8.5h.01'], ['ot.where', 'M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z'], ['ot.work', 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4']].map(t => `<div><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${t[1]}"/></svg>${tx(t[0])}</div>`).join('') + '</div>'
        + tx('ot.hours', 'div', 's-note') + tx('s.contact', 'div', 'ios-cta'),
      () => tx('ot.form', 'b', 'ios-title') + chips([tx('ot.appt'), tx('ot.ask')], 0, 's-seg')
        + tx('f.name', 'span', 's-label') + tx('sl.n1', 'div', 's-field') + tx('ot.phone', 'span', 's-label') + '<div class="s-field" dir="ltr">07X XXX XXXX</div>'
        + tx('sl.day', 'span', 's-label') + chips([12, 13, 14, 15], 2, 's-sizes') + tx('ot.msg', 'span', 's-label') + tx('ot.msg.v', 'div', 's-field s-area') + tx('s.send', 'div', 'ios-cta'),
      () => tx('ot.inbox', 'b', 'ios-title') + tx('ot.unread', 'span', 's-date')
        + [['sl.n1', 'ot.m1', '12:30', 1], ['sl.n2', 'ot.m2', '11:05', 1], ['sl.n3', 'ot.m3', '9:40', 0], ['sl.n4', 'ot.m4', '9:10', 0]].map(m =>
          `<div class="s-msg${m[3] ? ' new' : ''}"><i>${esc(T(m[0]).charAt(0))}</i><div>${tx(m[0], 'b')}${tx(m[1])}</div><time dir="ltr">${m[2]}</time></div>`).join('')
        + '<div class="s-nav">' + tx('ot.n1', 'span', 'on') + tx('ot.n2') + tx('ot.n3') + '</div>'
    ],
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
  const captions = { shop: ['sh.c1', 'sh.c2', 'sh.c3'], salon: ['sl.c1', 'sl.c2', 'sl.c3'], food: ['fd.c1', 'fd.c2', 'fd.c3'], other: ['ot.c1', 'ot.c2', 'ot.c3'] };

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
    if (story) { scr.innerHTML = story.map(f => `<div class="pg">${f()}</div>`).join(''); if (cur.k === 'other') name(); }
    else { step = 0; page.scrollTop = 0; }
    show(false);
  }

  let queued = false;
  page.addEventListener('scroll', () => {
    if (queued) return; queued = true;
    requestAnimationFrame(() => { queued = false; const n = story && H() ? Math.round(page.scrollTop / H()) : 0; if (n !== step) { step = n; show(true); } });
  }, { passive: true });
  dots.forEach((d, i) => d.onclick = () => goTo(i + 1));
  // "شيء آخر" بالبداية: منستنى الزائر يكتب اسم شغله
  const input = document.getElementById('o');
  page.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => { if (b.dataset.k === 'other' && !step) input.focus({ preventScroll: true }); else goTo(1); }));
  input.addEventListener('keydown', e => { if (e.key === 'Enter') { input.blur(); goTo(1); } });
  q('.tr-go').onclick = () => {
    const m = document.getElementById('m');
    const v = input.value.trim(), text = cur.k !== 'other' ? T('tr.msg.' + cur.k) : v ? T('other.msg') + v : '';
    if (text && (!m.value || m.dataset.auto)) { m.value = text; m.dataset.auto = 1; }
    go(3);
  };
  addEventListener('pick', render);
  addEventListener('langchange', () => show(false));
  // بيشتغل كمان لما نرجع للقسم من قسم تاني أو لما يتغيّر المقاس
  new ResizeObserver(() => { if (!H()) return; if (step) page.scrollTop = step * H(); show(false); }).observe(page);
  document.fonts.ready.then(() => show(false));
  render();
})();
