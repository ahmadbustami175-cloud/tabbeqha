// حاسبة "كم بيكلف؟"
// ===== الأسعار (بالدولار): غيّرها من هون بس. العربون بينحسب لحاله =====
const PRICES = { page: 150, catalog: 300, booking: 450, accounts: 1000 };
const DEPOSIT = 0.3;

(() => {
  const el = id => document.getElementById(id);
  const pick = { work: null, need: null };
  const res = el('cres');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const money = (n, lang = I18N.lang) => lang === 'ar' ? n.toLocaleString('en-US') + '$' : '$' + n.toLocaleString('en-US');
  const deposit = need => Math.round(PRICES[need] * DEPOSIT);
  const fill = (key, n) => T(key).replace('{p}', money(n));
  const bump = e => { if (!calm.matches) e.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'ease-out' }); };

  function result(animate) {
    document.querySelectorAll('[data-cw]').forEach(b => b.setAttribute('aria-pressed', b.dataset.cw === pick.work));
    document.querySelectorAll('[data-cn]').forEach(b => b.setAttribute('aria-pressed', b.dataset.cn === pick.need));
    const ready = pick.work && pick.need;
    res.hidden = !ready;
    if (!ready) return;
    const priced = pick.need !== 'other';
    el('cbig').textContent = priced ? fill('calc.from', PRICES[pick.need]) : T('calc.talk');
    el('cbig').classList.toggle('talk', !priced);
    ['cdep', 'cl2', 'clow', 'cnote'].forEach(id => el(id).hidden = !priced);
    if (priced) {
      el('cdep').textContent = fill('calc.dep', deposit(pick.need));
      el('cl2').dataset.t = 'calc.l.' + pick.need; el('cl2').textContent = T('calc.l.' + pick.need);
    }
    if (animate) [el('cbig'), el('cdep'), el('cl2')].forEach(bump);
  }

  // الرئيسية بتاخذ السعر والاختيارات من هون
  window.ideaPrice = need => PRICES[need] ? { name: T('calc.w.' + need), from: fill('calc.from', PRICES[need]), mail: 'من ' + money(PRICES[need], 'ar') + ' (العربون ' + money(deposit(need), 'ar') + ')' } : null;
  window.choices = () => ({ ...pick });

  document.querySelectorAll('[data-cw]').forEach(b => b.onclick = () => { pick.work = b.dataset.cw; result(true); });
  document.querySelectorAll('[data-cn]').forEach(b => b.onclick = () => { pick.need = b.dataset.cn; result(true); });
  // اختار نوع بقسم "جرّب": بيكون مختار هون
  document.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => { pick.work = b.dataset.k; result(false); }));
  el('cgo').onclick = () => window.openIdea(pick);
  el('clow').onclick = () => window.openIdea({ ...pick, budget: true });
  addEventListener('langchange', () => result(false));
  result(false);
})();
