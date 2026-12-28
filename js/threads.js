// خيوط رفيعة بطيئة ورا أول وآخر قسم من صفحة الترحيب
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  [['.wl', '.whero'], ['.f-in', '.wfoot']].forEach(([host, section]) => {
    const box = document.querySelector(host), c = document.createElement('canvas'), g = c.getContext('2d');
    c.className = 'threads'; c.setAttribute('aria-hidden', 'true');
    box.prepend(c);
    let w = 0, h = 0, on = false, frame = 0;
    const draw = time => {
      if (!w || !h) return;
      const dark = root.style.getPropertyValue('--fg').trim().toUpperCase() === '#F5F5F2';
      const ink = dark ? '#F5F5F2' : '#17182E', edge = dark ? '#C9F25B' : '#A3CD30';
      const fill = g.createLinearGradient(0, 0, w, 0);
      [[0, edge], [.3, ink], [.7, ink], [1, edge]].forEach(s => fill.addColorStop(...s));
      g.clearRect(0, 0, w, h);
      g.strokeStyle = fill; g.lineWidth = 1; g.globalAlpha = dark ? .4 : .35;
      const lines = innerWidth <= 760 ? 14 : 28, t = time * .00012;
      for (let i = 0; i < lines; i++) {
        const k = i / (lines - 1);
        g.beginPath();
        for (let x = 0; x <= w + 12; x += 12) {
          const u = x / w, spread = Math.sin(u * Math.PI); // بتتفتح بالنص وبتتجمع عند الأطراف
          const y = h * .5 + (k - .5) * h * (.18 + .5 * spread)
            + Math.sin(u * 4.2 + t * 2 + k * 3.1) * h * .06 * spread
            + Math.sin(u * 9 - t * 3 + k * 7) * h * .018;
          x ? g.lineTo(x, y) : g.moveTo(x, y);
        }
        g.stroke();
      }
    };
    const loop = time => { draw(time); frame = on && !calm.matches ? requestAnimationFrame(loop) : 0; };
    const run = () => { if (!frame) frame = requestAnimationFrame(loop); };
    new ResizeObserver(() => {
      const d = Math.min(2, devicePixelRatio || 1);
      w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; g.setTransform(d, 0, 0, d, 0, 0);
      run();
    }).observe(c);
    // بتوقف لما القسم يطلع من الشاشة
    new IntersectionObserver(([e]) => { on = e.isIntersecting; c.dataset.on = on; if (on) run(); }).observe(document.querySelector(section));
    new MutationObserver(run).observe(root, { attributes: true, attributeFilter: ['style'] });
    calm.addEventListener('change', run);
  });
})();
