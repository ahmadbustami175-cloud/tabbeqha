// قسم "كيف منشتغل": مربع ليموني بيمشي على أرقام الخطوات مرة وحدة، وبعدها زر "ابعت فكرتك" بينبض.
// البطاقات ما بتتغيّر: المربع طبقة فوقها، وبيبين منها بس قد المربع (clip-path).
(() => {
  const list = document.getElementById('steps');
  if (!list) return;
  const wrap = list.parentElement, page = wrap.closest('.page'), btn = page.querySelector('button[data-p]');
  const root = document.documentElement, welcome = document.getElementById('welcome');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const OUT = 'cubic-bezier(0.23, 1, 0.32, 1)', MOVE = 'cubic-bezier(0.77, 0, 0.175, 1)', BACK = 'cubic-bezier(0.65, 0, 0.35, 1)';
  const GROW = 200, STAY = 240, GO = 300, TOTAL = 2800;
  // متصفح قديم: القسم بيضل عادي بدون حركة
  const can = !!(wrap.animate && window.CSS && CSS.supports && CSS.supports('scale', '1') && CSS.supports('clip-path', 'inset(0 round 1px)'));
  if (!can) return;

  let run = 0, mark = null, anims = [], width = 0, bg = '';

  function stop() {
    run++;
    anims.forEach(a => { a.onfinish = null; a.cancel(); });
    anims = [];
    if (mark) mark.remove();
    mark = null;
  }

  function play() {
    const items = [...list.querySelectorAll('li > span')], cards = [...list.children];
    if (items.length < 2) return;
    // صف واحد أو عمود واحد بس. إذا البطاقات لفّت على أكثر من صف ما منشغّل
    const row = cards.every(c => c.offsetTop === cards[0].offsetTop), column = cards.every(c => c.offsetLeft === cards[0].offsetLeft);
    if (!row && !column) return;
    const side = row ? 56 : 36, round = row ? 14 : 10;

    mark = document.createElement('div');
    mark.className = 'stmark';
    mark.setAttribute('aria-hidden', 'true');
    wrap.appendChild(mark);
    const box = mark.getBoundingClientRect(), range = document.createRange();
    const centres = items.map(span => {
      // نسخة من الرقم فوق الأصلي بالزبط
      const r = span.getBoundingClientRect(), s = getComputedStyle(span), copy = document.createElement('span');
      copy.textContent = span.textContent;
      copy.style.cssText = `left:${r.left - box.left}px;top:${r.top - box.top}px;width:${r.width}px;height:${r.height}px;font:${s.fontWeight} ${s.fontSize}/${s.lineHeight} ${s.fontFamily};direction:${s.direction};text-align:${s.textAlign}`;
      mark.appendChild(copy);
      // المركز على نص الرقم نفسه
      range.selectNodeContents(span);
      const t = range.getBoundingClientRect();
      return { x: t.left + t.width / 2 - box.left, y: t.top + t.height / 2 - box.top };
    });
    const clip = (c, size, radius) => {
      const h = size / 2;
      return `inset(${c.y - h}px ${box.width - c.x - h}px ${box.height - c.y - h}px ${c.x - h}px round ${radius}px)`;
    };
    // كل إطار إله الـ easing تبعه لبعده
    const frames = [{ offset: 0, clipPath: clip(centres[0], 0, round), easing: OUT }];
    let time = GROW;
    centres.forEach((c, i) => {
      frames.push({ offset: time / TOTAL, clipPath: clip(c, side, round), easing: 'linear' });
      time += STAY;
      const last = i === centres.length - 1;
      frames.push({ offset: time / TOTAL, clipPath: clip(c, side, round), easing: last ? OUT : MOVE });
      if (!last) time += GO;
    });
    frames.push({ offset: 1, clipPath: clip(centres[centres.length - 1], 0, round) });

    const slide = mark.animate(frames, { duration: TOTAL, fill: 'both' });
    const pulse = btn.animate([
      { scale: '1', easing: OUT },
      { scale: '1.06', offset: .4, easing: BACK },
      { scale: '1' }
    ], { duration: 400, delay: TOTAL - GROW });
    anims = [slide, pulse];
    slide.onfinish = () => { if (mark) mark.remove(); mark = null; };
  }

  // بعد ما تخلص حركة دخول القسم، وبعد ما يجهز الخط
  function open() {
    stop();
    if (calm.matches) return;
    const mine = run;
    width = innerWidth;
    bg = root.style.getPropertyValue('--bg');
    requestAnimationFrame(() => {
      if (mine !== run) return;
      const entering = page.getAnimations ? [...page.getAnimations(), ...wrap.getAnimations()] : [];
      const entered = entering.length ? Promise.all(entering.map(a => a.finished)) : new Promise(done => setTimeout(done, 300));
      Promise.all([entered, document.fonts ? document.fonts.ready : null]).then(() => { if (mine === run && !page.hidden && welcome.hidden) play(); }, () => {});
    });
  }

  // فتح القسم = لما يصير ظاهر. الطلوع منه بيلغي كل إشي
  new MutationObserver(() => page.hidden ? stop() : open()).observe(page, { attributes: true, attributeFilter: ['hidden'] });
  new MutationObserver(() => { if (!welcome.hidden) stop(); }).observe(welcome, { attributes: true, attributeFilter: ['hidden'] });
  addEventListener('langchange', stop);
  new MutationObserver(() => { if (root.style.getPropertyValue('--bg') !== bg) stop(); }).observe(root, { attributes: true, attributeFilter: ['style'] });
  // تغيّر العرض بيلغي. تغيّر الارتفاع لحاله لأ (شريط العنوان بالموبايل)
  addEventListener('resize', () => { if (innerWidth !== width) stop(); });
  calm.addEventListener && calm.addEventListener('change', stop);
})();
