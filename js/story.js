// welcome: everything below the hero is driven by the scroll position
(() => {
  const w = document.getElementById('welcome'), q = x => w.querySelector(x);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const shots = document.querySelectorAll('.shots img'); q('#wa1').src = shots[0].src; q('#wa2').src = shots[1].src;
  const list = () => q('#wsteps').innerHTML = STEPS.map((n, i) => `<li><i>${n}</i>${tx('st' + n + '.t', 'h3')}${tx('st' + n + '.d', 'p')}</li>`).join('');
  list();
  const view = (n, h, rows, go) => tx(n, 'b', 'ios-title') + '<div class="ios-card">' + tx(h, 'b') + '</div>' + rows.map(r => `<div class="ios-row">${tx(r[0])}<i>${r[1]}</i></div>`).join('') + tx(go, 'div', 'ios-cta');
  const kinds = [
    ['c.shop', () => view('s.shop', 's.new', [['s.shirt','12$'],['s.shoe','30$'],['s.bag','18$']], 's.wa')],
    ['c.food', () => view('s.food', 'c.table', [['c.burger','5$'],['c.pizza','8$'],['c.juice','2$']], 's.send')],
    ['c.gym', () => view('c.yourgym', 'c.active', [['c.weights','6:00'],['c.fitness','7:30'],['c.swim','9:00']], 's.confirm')]];
  let k = -1;
  const clamp = v => Math.max(0, Math.min(1, v));
  function frame() {
    const H = w.clientHeight, top = w.getBoundingClientRect().top;
    if (!H) return;
    if (!calm) q('.wstage').style.setProperty('--h', clamp(w.scrollTop / H).toFixed(3));
    const sw = q('.wsw').getBoundingClientRect();
    const t = Math.min(.999, clamp((top - sw.top) / (sw.height - H))) * 3, n = Math.floor(t), ph = q('#wph2');
    if (n !== k) { k = n; ph.classList.remove('swap'); ph.innerHTML = kinds[n][1](); void ph.offsetWidth; if (n) ph.classList.add('swap'); const cap = q('#wcap'); cap.dataset.t = kinds[n][0]; cap.textContent = T(kinds[n][0]); }
    // أول موبايل بيتركّب قطعة قطعة مع السكرول، والباقي بيتبدّلوا جاهزين
    const count = calm || n ? Infinity : 1 + Math.floor(t * 1.35 * ph.children.length);
    [...ph.children].forEach((part, i) => part.classList.toggle('off', i >= count));
    w.querySelectorAll('[data-p]').forEach(sec => sec.style.setProperty('--k', clamp((H * .95 - (sec.getBoundingClientRect().top - top)) / (H * .75)).toFixed(3)));
    w.querySelectorAll('#wsteps li').forEach(li => li.classList.toggle('on', li.getBoundingClientRect().top - top < H * .68));
    const end = q('.wend'); end.classList.toggle('on', end.getBoundingClientRect().top - top < H * .45);
  }
  let queued = false;
  w.addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; frame(); }); } }, { passive: true });
  addEventListener('resize', frame);
  addEventListener('langchange', () => { list(); k = -1; frame(); });
  frame();
})();
