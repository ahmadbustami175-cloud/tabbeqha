// welcome: everything below the hero is driven by the scroll position
(() => {
  const w = document.getElementById('welcome'), q = x => w.querySelector(x);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const shots = document.querySelectorAll('.shots img'); q('#wa1').src = shots[0].src; q('#wa2').src = shots[1].src;
  const list = () => q('#wsteps').innerHTML = STEPS.map((n, i) => `<li><i>${n}</i>${tx('st' + n + '.t', 'h3')}${tx('st' + n + '.d', 'p')}</li>`).join('');
  list();
  // شاشات البداية الصغيرة
  const spans = (list, on) => list.map((v, i) => `<span${i === on ? ' class="on"' : ''}>${v}</span>`).join('');
  const item = (name, price) => `<div class="m-item"><s></s>${tx(name)}<i>${price}</i></div>`;
  const dish = (name, price) => `<div class="m-dish"><s></s><div>${tx(name)}<small dir="ltr">${price}</small></div><i>− 1 +</i></div>`;
  const row = (name, v) => `<div class="ios-row">${tx(name)}<i>${v}</i></div>`;
  const mock = {
    shop: () => tx('s.shop', 'b', 'ios-title') + '<div class="ios-card">' + tx('s.new', 'b') + '</div><div class="m-grid">' + item('s.shirt', '12$') + item('s.shoe', '30$') + item('s.bag', '18$') + item('col.cap', '8$') + '</div>' + tx('s.wa', 'div', 'ios-cta'),
    salon: () => tx('w.salon', 'b', 'ios-title') + '<div class="ios-card">' + tx('w.book', 'b') + tx('s.pick') + '</div><div class="m-days">' + spans([12, 13, 14, 15, 16], 2) + '</div><div class="m-times">' + spans(['10:00', '11:00', '12:30', '2:00', '3:00', '4:00'], 2) + '</div>' + row('w.cut', '10:00') + row('w.dye', '12:30') + row('w.style', '4:00') + tx('s.confirm', 'div', 'ios-cta'),
    food: () => tx('s.food', 'b', 'ios-title') + dish('c.burger', '5$') + dish('c.pizza', '8$') + dish('c.juice', '2$') + dish('s.sweet', '4$') + '<div class="m-total">' + tx('col.total') + '<i>19$</i></div>' + tx('s.send', 'div', 'ios-cta')
  };
  const clamp = v => Math.max(0, Math.min(1, v));

  // قسم "ومش بس صالونات"
  const view = (n, h, rows, go) => tx(n, 'b', 'ios-title') + '<div class="ios-card">' + tx(h, 'b') + '</div>' + rows.map(r => `<div class="ios-row">${tx(r[0])}<i>${r[1]}</i></div>`).join('') + tx(go, 'div', 'ios-cta');
  const kinds = [
    ['c.shop', () => view('s.shop', 's.new', [['s.shirt','12$'],['s.shoe','30$'],['s.bag','18$']], 's.wa')],
    ['c.food', () => view('s.food', 'c.table', [['c.burger','5$'],['c.pizza','8$'],['c.juice','2$']], 's.send')],
    ['c.gym', () => view('c.yourgym', 'c.active', [['c.weights','6:00'],['c.fitness','7:30'],['c.swim','9:00']], 's.confirm')]];
  let k = -1;
  // البداية: عنوان كبير، وبينه شاشة صغيرة بتكبر مع النزول
  const h1 = q('#wt'), ph = q('.ios.wph'), screen = q('#wph'), order = ['salon', 'shop', 'food'];
  let shown = 0, from = { x: 0, y: 0, s: 1 };
  const show = swap => { screen.classList.remove('swap'); screen.innerHTML = mock[order[shown]](); if (swap) { void screen.offsetWidth; screen.classList.add('swap'); } };
  if (!calm) setInterval(() => {
    if (w.hidden || document.hidden || document.body.classList.contains('editing')) return;
    shown = (shown + 1) % order.length; show(true);
  }, 2000);
  function title() {
    const words = T('w.title').trim().split(/\s+/), last = words.pop();
    // بالطول: كل كلمة بسطر (والكلمة القصيرة مع اللي قبلها). بالعرض: سطرين
    const tall = innerHeight > innerWidth, lines = [];
    for (const word of words) {
      const prev = lines.length - 1;
      if (prev >= 0 && (!tall || word.length <= 2)) lines[prev] += ' ' + word; else lines.push(word);
    }
    h1.setAttribute('aria-label', T('w.title'));
    h1.innerHTML = lines.map(l => `<span class="wline" aria-hidden="true">${esc(l)}</span>`).join('') + `<span class="wline" aria-hidden="true"><i class="wslot"></i><span>${esc(last)}</span></span>`;
  }
  function layout() {
    const box = q('.wtext'), W = box.clientWidth, H = box.clientHeight;
    if (!W || !H) return;
    title();
    const lines = [...h1.children];
    lines.forEach(l => l.style.fontSize = '100px');
    const cap = H * (innerHeight > innerWidth ? .25 : .36);
    const size = lines.map(l => Math.min(cap, 100 * W / l.offsetWidth * .98));
    const apply = k => lines.forEach((l, i) => l.style.fontSize = size[i] * k + 'px');
    apply(1);
    const room = H - q('.wtext p').offsetHeight - 14;
    if (h1.offsetHeight > room) apply(room / h1.offsetHeight);
    // مكان الشاشة الصغيرة بالنسبة لمكان التلفون الكبير
    ph.style.transform = '';
    const a = ph.getBoundingClientRect(), b = q('.wslot').getBoundingClientRect();
    from = { x: b.left + b.width / 2 - a.left - a.width / 2, y: b.top + b.height / 2 - a.top - a.height / 2, s: b.height / a.height };
  }
  function frame() {
    const H = w.clientHeight, top = w.getBoundingClientRect().top;
    if (!H) return;
    const dist = q('.whero').offsetHeight - q('.wl').offsetHeight;
    const p = calm || dist <= 0 ? 0 : clamp(w.scrollTop / (dist * .75)), e = p * p * (3 - 2 * p);
    q('.wl').style.setProperty('--h', p.toFixed(3));
    ph.style.transform = `translate(${from.x * (1 - e)}px, ${from.y * (1 - e)}px) scale(${from.s + (1 - from.s) * e})`;
    const sw = q('.wsw').getBoundingClientRect();
    const t = Math.min(.999, clamp((top - sw.top) / (sw.height - H))) * 3, n = Math.floor(t), sp = q('#wph2');
    if (n !== k) { k = n; sp.classList.remove('swap'); sp.innerHTML = kinds[n][1](); void sp.offsetWidth; if (n) sp.classList.add('swap'); const cap = q('#wcap'); cap.dataset.t = kinds[n][0]; cap.textContent = T(kinds[n][0]); }
    stand(H, top);
    w.querySelectorAll('[data-p]').forEach(sec => sec.style.setProperty('--k', clamp((H * .95 - (sec.getBoundingClientRect().top - top)) / (H * .75)).toFixed(3)));
    w.querySelectorAll('#wsteps li').forEach(li => li.classList.toggle('on', li.getBoundingClientRect().top - top < H * .68));
    const end = q('.wend'); end.classList.toggle('on', end.getBoundingClientRect().top - top < H * .45);
  }
  // التلفون بيبدأ نايم لورا وبيوقف مع النزول، وبيخلص لما يوصل نص الشاشة
  function stand(H, top) {
    const tilt = innerWidth <= 760 || innerHeight <= 500 ? 15 : 25;
    // المواقع من العناصر اللي ما بتتحرك، عشان الميلان ما يأثّر على الحساب
    const pose = (el, a, heading, end = '') => {
      el.style.transform = calm || a >= 1 ? '' : `perspective(1000px) rotateX(${(1 - a) * tilt}deg) scale(${.85 + .15 * a}) ${end}`;
      if (heading) heading.forEach(h => h.style.transform = calm || a >= 1 ? '' : `translateY(${(1 - a) * 28}px)`);
    };
    // "ومش بس صالونات": بيوقف قبل ما تبدأ الشاشة تتبدل (التبديل ببلش لما القسم يثبت)
    const box = q('.story-phone').getBoundingClientRect(), stick = q('.wstick').getBoundingClientRect();
    const mid = box.top - top + box.height / 2, done = Math.max(H / 2, box.top - stick.top + box.height / 2);
    pose(q('.ios.wph2'), clamp((H - mid) / Math.max(1, H - done)), [q('.wstick h2')]);
    // عقارب: التلفونين ورا بعض، وبيستقروا على ميلانهم
    const pair = q('.wpair'), y = pair.getBoundingClientRect().top - top, heads = [...w.querySelectorAll('.waq > h2, .waq > p')];
    [['#wa1', 0, 'rotate(4deg)'], ['#wa2', .08, 'rotate(-4deg)']].forEach(([id, late, end], i) => {
      const img = q(id), c = y + img.offsetTop - pair.offsetTop + img.offsetHeight / 2;
      pose(img, clamp((H * (1 - late) - c) / (H * .42)), i ? null : heads, end);
    });
  }
  const relayout = () => { layout(); frame(); };
  let queued = false;
  w.addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; frame(); }); } }, { passive: true });
  addEventListener('resize', relayout);
  document.fonts.ready.then(relayout); document.fonts.addEventListener('loadingdone', relayout);
  addEventListener('langchange', () => { list(); k = -1; show(false); relayout(); });
  show(false); relayout();
  w.querySelectorAll('.wpair img').forEach(i => i.addEventListener('load', frame));
})();
