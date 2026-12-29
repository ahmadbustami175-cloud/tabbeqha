// حاسبة "كم بيكلف؟"
// ===== الأسعار (بالدولار): غيّرها من هون بس. العربون بينحسب لحاله =====
const PRICES = { page: 150, catalog: 300, booking: 450, accounts: 1000 };
const DEPOSIT = 0.3;

(() => {
  const el = id => document.getElementById(id);
  const WORK = ['shop', 'salon', 'food', 'other'], NEED = [...Object.keys(PRICES), 'other'];
  const pick = { work: null, need: null };
  const res = el('cres'), box = el('fcalc'), fk = el('fk'), fw = el('fw');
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

  // ===== اختياراته جوا الفورم =====
  const price = () => fw.value && fw.selectedOptions[0].dataset.k !== 'other' ? fw.selectedOptions[0].dataset.k : null;
  function formPrice() {
    const n = price();
    el('fprice').textContent = n ? fill('calc.from', PRICES[n]) : T('calc.talk');
  }
  function options() {
    // القيمة اللي بتنبعت بالإيميل عربي دايماً، واللي بيشوفه الزائر بلغته
    for (const [select, list, prefix] of [[fk, WORK, 'k.'], [fw, NEED, 'calc.w.']]) {
      const i = Math.max(0, select.selectedIndex);
      select.replaceChildren(...list.map(k => { const o = new Option(T(prefix + k), STRINGS[prefix + k][0]); o.dataset.k = k; return o; }));
      select.selectedIndex = i;
    }
    formPrice();
  }
  // الرئيسية بتاخذ السعر والاختيارات من هون
  window.ideaPrice = need => PRICES[need] ? { name: T('calc.w.' + need), from: fill('calc.from', PRICES[need]), mail: 'من ' + money(PRICES[need], 'ar') + ' (العربون ' + money(deposit(need), 'ar') + ')' } : null;
  window.choices = () => ({ ...pick });
  // بينضاف على الطلب وقت الإرسال (الإيميل ولوحة التحكم)
  window.calcExtra = data => {
    if (box.disabled) return '';
    const n = price(), cost = n ? 'من ' + money(PRICES[n], 'ar') + ' (العربون ' + money(deposit(n), 'ar') + ')' : 'بدون سعر محدد';
    data.set('السعر', cost);
    const budget = data.get('الميزانية');
    return '\n\nشغله: ' + data.get('شغله') + '\nشو بده: ' + data.get('شو بده') + '\nالسعر: ' + cost + (budget ? '\nميزانيته: ' + budget : '');
  };

  document.querySelectorAll('[data-cw]').forEach(b => b.onclick = () => { pick.work = b.dataset.cw; result(true); });
  document.querySelectorAll('[data-cn]').forEach(b => b.onclick = () => { pick.need = b.dataset.cn; result(true); });
  // اختار نوع بقسم "جرّب": بيكون مختار هون
  document.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => { pick.work = b.dataset.k; result(false); }));
  el('cgo').onclick = () => window.openIdea(pick);
  el('clow').onclick = () => window.openIdea({ ...pick, budget: true });
  fw.onchange = formPrice;
  el('f').addEventListener('reset', () => { box.hidden = box.disabled = true; });
  addEventListener('langchange', () => { options(); result(false); });
  options(); result(false);
})();
