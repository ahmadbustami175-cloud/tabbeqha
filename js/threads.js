// خيوط رفيعة بطيئة: خلفية وحدة ثابتة ورا كل الموقع
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement, c = document.getElementById('threads'), g = c.getContext('2d');
  const welcome = document.getElementById('welcome');
  let w = 0, h = 0, frame = 0, last = 0, clock = 0, scrolled = -1e9;
  const draw = time => {
    if (!w || !h) return;
    const dark = root.style.getPropertyValue('--fg').trim().toUpperCase() === '#F5F5F2';
    const ink = dark ? '#F5F5F2' : '#17182E', edge = dark ? '#C9F25B' : '#A3CD30';
    // أخف ورا الكلام بالنص: التلاشي جوا لون الخط نفسه (أرخص بكثير على الموبايل من طبقة منفصلة)
    const fade = middle => {
      const f = g.createLinearGradient(0, 0, w, 0), a = Math.round(middle * 255).toString(16).padStart(2, '0'), b = Math.round((middle + 1) * 127).toString(16).padStart(2, '0');
      [[0, edge], [.22, ink + b], [.5, ink + a], [.78, ink + b], [1, edge]].forEach(s => f.addColorStop(...s));
      return f;
    };
    const fills = [fade(.35), fade(.6), fade(.9)];
    g.clearRect(0, 0, w, h);
    g.lineWidth = 1; g.globalAlpha = dark ? .4 : .35;
    const lines = innerWidth <= 760 ? 14 : 28, t = time * .00012;
    for (let i = 0; i < lines; i++) {
      const k = i / (lines - 1);
      g.strokeStyle = fills[Math.min(2, Math.floor(Math.abs(k - .5) * 6))];
      g.beginPath();
      for (let x = 0; x <= w + 16; x += 16) {
        const u = x / w, spread = Math.sin(u * Math.PI); // بتتفتح بالنص وبتتجمع عند الأطراف
        const y = h * .5 + (k - .5) * h * (.18 + .5 * spread)
          + Math.sin(u * 4.2 + t * 2 + k * 3.1) * h * .06 * spread
          + Math.sin(u * 9 - t * 3 + k * 7) * h * .018;
        x ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.stroke();
    }
  };
  // الحركة بطيئة: بتكفيها 30 صورة بالثانية، ووقت النزول منوقف الرسم عشان يضل ناعم (وبعدها بتكمّل من مطرحها)
  const loop = time => {
    frame = document.hidden || calm.matches ? 0 : requestAnimationFrame(loop);
    const gap = time - last;
    if (frame && (gap < 32 || time - scrolled < 150)) return;
    if (frame) clock += Math.min(gap, 50);
    last = time; draw(calm.matches ? 0 : clock);
  };
  addEventListener('scroll', () => scrolled = performance.now(), { capture: true, passive: true });
  const run = () => { last = -1e9; scrolled = -1e9; if (!frame) frame = requestAnimationFrame(loop); };

  // الوضوح: 1 بأول وآخر قسم بالترحيب، نص بالباقي والرئيسية و"جرّب" و"شغلنا"، وربع بالأقسام اللي فيها قراءة
  const level = () => {
    let v = 1;
    if (!welcome.hidden) {
      const mid = welcome.clientHeight / 2;
      const on = s => { const r = welcome.querySelector(s).getBoundingClientRect(); return r.top <= mid && r.bottom > mid; };
      v = on('.whero') || on('.wfoot') ? 1 : .5;
    } else {
      const page = [...document.querySelectorAll('.page')].findIndex(p => !p.hidden);
      v = [0, 1, 3].includes(page) ? .5 : .25;
    }
    if (c.style.opacity !== String(v)) c.style.opacity = v;
  };
  let queued = false;
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; level(); }); } };
  welcome.addEventListener('scroll', ask, { passive: true });
  new MutationObserver(ask).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['hidden'] });

  new ResizeObserver(() => {
    const d = innerWidth <= 760 ? 1 : Math.min(1.5, devicePixelRatio || 1);
    w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; g.setTransform(d, 0, 0, d, 0, 0);
    run(); ask();
  }).observe(c);
  new MutationObserver(run).observe(root, { attributes: true, attributeFilter: ['style'] });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) run(); });
  calm.addEventListener('change', run);
  level();
})();
