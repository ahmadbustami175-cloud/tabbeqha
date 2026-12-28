// welcome: everything below the hero is driven by the scroll position
(() => {
  const w = document.getElementById('welcome'), q = x => w.querySelector(x);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const shots = document.querySelectorAll('.shots img'); q('#wa1').src = shots[0].src; q('#wa2').src = shots[1].src;
  const list = () => q('#wsteps').innerHTML = STEPS.map((n, i) => `<li><i>${n}</i>${tx('st' + n + '.t', 'h3')}${tx('st' + n + '.d', 'p')}</li>`).join('');
  list();
  const clamp = v => Math.max(0, Math.min(1, v));

  // التلفونات بتاخذ محتواها من phones.js، وبتتصغّر كلها سوا حسب مقاسها
  const h1 = q('#wt'), ph = q('.ios.wph'), screen = q('#wph'), sp = q('#wph2');
  const fit = new ResizeObserver(list => list.forEach(({ target }) => { if (target.clientWidth) target.style.setProperty('--z', (target.clientWidth / 276).toFixed(4)); }));
  fit.observe(screen.parentElement); fit.observe(sp.parentElement);
  const paint = (body, state, swap) => {
    body.classList.remove('swap');
    body.innerHTML = Phones.html(state) + '<div class="note"></div>';
    body.parentElement.classList.toggle('ow', state.step === 3);
    if (swap) { void body.offsetWidth; body.classList.add('swap'); }
  };
  const screenState = (kind, step) => ({ kind, step, item: 0, error: -1, arrived: false, accepted: false,
    // صفحة المنتج بتبين وفيها أول خيار متاح مختار
    chosen: Phones.questions({ kind, item: 0 }).map(g => g[1].findIndex(o => o !== g[2])) });

  // قسم "ومش بس صالونات"
  const kinds = [['c.shop', 'shop'], ['c.food', 'food'], ['c.more', 'other']];
  let k = -1;

  // التلفون الأول بيمشي لحاله: قائمة، صفحة، شاشة صاحب الشغل
  const order = ['salon', 'shop', 'food'];
  let shown = 0, step = 1, seen = false, timers = [];
  function show(swap) {
    timers.forEach(clearTimeout); timers = [];
    const state = screenState(order[shown], step);
    paint(screen, state, swap);
    ph.setAttribute('aria-label', T('w.phone').replace('{x}', T('k.' + state.kind)));
    if (step !== 3) return;
    const note = screen.querySelector('.note');
    timers.push(setTimeout(() => { note.innerHTML = Phones.note(state); note.classList.add('on'); }, 350));
    timers.push(setTimeout(() => screen.querySelector('.ls').insertAdjacentHTML('afterbegin', Phones.order(state, true)), 800));
  }
  new IntersectionObserver(([e]) => seen = e.isIntersecting, { threshold: .15 }).observe(ph);
  if (!calm) setInterval(() => {
    if (!seen || w.hidden || document.hidden || document.body.classList.contains('editing')) return;
    step = step % 3 + 1; if (step === 1) shown = (shown + 1) % order.length;
    show(true);
  }, 2500);
  // كبسة عالتلفون: قسم "جرّب" بنفس النوع
  const enter = () => { const kind = order[shown]; document.getElementById('skip').click(); go(0); pick(kind); };
  ph.addEventListener('click', enter);
  ph.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); enter(); } });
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
    const t = Math.min(.999, clamp((top - sw.top) / (sw.height - H))) * 3, n = Math.floor(t);
    if (n !== k) { k = n; paint(sp, screenState(kinds[n][1], 1), n > 0); const cap = q('#wcap'); cap.dataset.t = kinds[n][0]; cap.textContent = T(kinds[n][0]); }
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
