// welcome: everything below the hero is driven by the scroll position
(() => {
  const w = document.getElementById('welcome'), q = x => w.querySelector(x);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const shots = document.querySelectorAll('.shots img'); q('#wa1').src = shots[0].src; q('#wa2').src = shots[1].src;
  q('#wsteps').innerHTML = steps.map((t, i) => `<li><i>${i + 1}</i><h3>${t[0]}</h3><p>${t[1]}</p></li>`).join('');
  const view = (n, h, rows, go) => `<b>${n}</b><div class="whead">${h}</div>` + rows.map(r => `<div class="wrow"><span>${r[0]}</span><span>${r[1]}</span></div>`).join('') + `<div class="wgo">${go}</div>`;
  const kinds = [
    ['محل: البضاعة والطلب', view('محلك', 'وصل جديد', [['قميص','12$'],['حذاء','30$'],['شنطة','18$']], 'اطلب على واتساب')],
    ['مطعم: المنيو والطلبات', view('مطعمك', 'اطلب من الطاولة', [['برجر','5$'],['بيتزا','8$'],['عصير','2$']], 'ابعت الطلب')],
    ['نادي: الاشتراكات والمواعيد', view('ناديك', 'اشتراكك فعّال', [['حديد','6:00'],['لياقة','7:30'],['سباحة','9:00']], 'ثبّت الحجز')]];
  let k = -1;
  const clamp = v => Math.max(0, Math.min(1, v));
  function frame() {
    const H = w.clientHeight, top = w.getBoundingClientRect().top;
    if (!H) return;
    if (!calm) q('.wstage').style.setProperty('--h', clamp(w.scrollTop / H).toFixed(3));
    const sw = q('.wsw').getBoundingClientRect();
    const t = Math.min(.999, clamp((top - sw.top) / (sw.height - H))) * 3, n = Math.floor(t), ph = q('#wph2');
    if (n !== k) { k = n; ph.classList.remove('swap'); ph.innerHTML = kinds[n][1]; void ph.offsetWidth; if (n) ph.classList.add('swap'); q('#wcap').textContent = kinds[n][0]; }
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
  frame();
})();
