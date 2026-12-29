// آخر صفحة الترحيب: فوتر سينمائي (ستارة، أزرار مغناطيسية)
(() => {
  const w = document.getElementById('welcome'), foot = w.querySelector('.wfoot');
  if (!foot) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = v => Math.max(0, Math.min(1, v));
  foot.querySelector('.f-year').textContent = new Date().getFullYear();

  // ظهور النص الكبير والعنوان مع السكرول
  let queued = false;
  const frame = () => {
    queued = false;
    const H = w.clientHeight; if (!H) return;
    const top = foot.getBoundingClientRect().top - w.getBoundingClientRect().top;
    const seen = clamp((H * .8 - top) / (H * .8 - 0)), late = clamp((H * .55 - top) / (H * .55));
    foot.style.setProperty('--f', calm ? 1 : seen.toFixed(3));
    foot.style.setProperty('--g', calm ? 1 : late.toFixed(3));
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  w.addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  frame();

  // "كيف منشتغل": منسكّر الترحيب ومنفتح القسم ("ابعت فكرتك" بـ home.js)
  foot.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => {
    document.getElementById('skip').click();
    document.querySelector('.tabs [data-p="' + b.dataset.go + '"]').click();
  }));
  const label = () => foot.querySelector('.f-top').setAttribute('aria-label', T('ft.up'));
  addEventListener('langchange', label);
  label();
  foot.querySelector('.f-top').addEventListener('click', () => w.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }));

  // الأزرار بتنجذب للماوس (بالكمبيوتر بس)
  if (calm || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  foot.querySelectorAll('.f-mag').forEach(el => {
    el.addEventListener('mousemove', e => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      el.style.transition = 'transform .15s ease-out';
      el.style.transform = `perspective(600px) translate(${x * .25}px,${y * .25}px) rotateX(${-y * .15}deg) rotateY(${x * .08}deg) scale(1.05)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transition = 'transform .9s cubic-bezier(.34,1.8,.5,1)';
      el.style.transform = '';
    });
  });
})();
