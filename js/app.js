const WEB3FORMS_KEY = '24395747-c68e-4de4-bf29-59473482f8bb';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const THEMES = { light: ['#fff','#17182E','#F3F4F7','#dfe0e8','#C9F25B','#17182E'], dark: ['#0B0B0D','#F5F5F2','#18181C','#303036','#C9F25B','#111111'] };
const media = matchMedia('(prefers-color-scheme: dark)');
let saved = null; try { saved = localStorage.getItem('mode'); } catch (e) {}
function paint() {
  const m = saved || (media.matches ? 'dark' : 'light'), r = document.documentElement.style;
  ['--bg','--fg','--soft','--line','--ac','--on'].forEach((k, j) => r.setProperty(k, THEMES[m][j]));
  r.colorScheme = m;
  $('#mode').textContent = m === 'dark' ? 'وضع فاتح' : 'وضع داكن';
  return m;
}
$('#mode').onclick = () => { saved = paint() === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('mode', saved); } catch (e) {} paint(); };
media.addEventListener('change', paint);
const cur = { p: 0, s: 0, k: 'shop' };
const screens = {
 shop: ['<b>محلك</b>','<div class="hl"><b>وصل جديد</b>شوف البضاعة واطلب</div>','<div class="row">قميص<i>12$</i></div>','<div class="row">حذاء<i>30$</i></div>','<div class="row">شنطة<i>18$</i></div>','<div class="cta">اطلب على واتساب</div>'],
 salon: ['<b>صالونك</b>','<div class="hl"><b>احجز موعدك</b>اختار الوقت المناسب</div>','<div class="row">قص شعر<i>10:00</i></div>','<div class="row">صبغة<i>12:30</i></div>','<div class="row">تسريحة<i>4:00</i></div>','<div class="cta">ثبّت الحجز</div>'],
 other: ['<b id="oname">فكرتك</b>','<div class="hl"><b>على مقاس شغلك</b>الشاشات حسب اللي بتحتاجه</div>','<div class="row">خدماتك<i>مرتّبة</i></div>','<div class="row">طلبات الزباين<i>بمكان واحد</i></div>','<div class="cta">تواصل معنا</div>'],
 food: ['<b>مطعمك</b>','<div class="hl"><b>منيو اليوم</b>أسعار محدّثة</div>','<div class="row">طبق اليوم<i>متوفر</i></div>','<div class="row">مشاوي<i>متوفر</i></div>','<div class="row">حلو البيت<i>خلص</i></div>','<div class="cta">ابعت الطلب</div>']
};
function pick(k) {
  cur.k = k;
  $('#scr').innerHTML = screens[k].map((h, i) => '<div style="--i:' + i + '">' + h + '</div>').join('');
  $$('[data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
  $('#otherBox').hidden = k !== 'other';
  if (k === 'other') name();
}
function name() { const v = $('#o').value.trim(), t = $('#oname'); if (t) t.textContent = v || 'فكرتك'; }
$('#o').oninput = () => { name(); const v = $('#o').value.trim(), m = $('#m'); if (!m.value || m.dataset.auto) { m.value = v ? 'بدي موقع أو تطبيق لـ ' + v : ''; m.dataset.auto = 1; } };
$('#m').oninput = () => delete $('#m').dataset.auto;
const pages = $$('.page'), tabs = $$('.tabs [data-p]');
function go(p) {
  // الصفحة RTL: القسم اللي بعده بيجي من الشمال، واللي قبله من اليمين
  const from = p >= cur.p ? '-36px' : '36px';
  cur.p = p;
  pages.forEach((x, i) => { x.hidden = i !== p; x.classList.remove('enter'); });
  pages[p].style.setProperty('--from', from); void pages[p].offsetWidth; pages[p].classList.add('enter');
  tabs.forEach((b, i) => i === p ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
}
const steps = [['بتبعت فكرتك','من الفورم، ولو بسطرين.'],['منتفق','على السعر والمدة قبل أي شغل.'],['بتشوف نموذج','شاشة واحدة من مشروعك، قبل ما تدفع.'],['منبدأ','بتدفع 50%، والباقي عند التسليم.'],['منعدّل ومنسلّم','جولتين تعديل ضمن السعر.']];
function step(n) {
  cur.s = n = Math.max(0, Math.min(4, n));
  const el = $('#step'); el.innerHTML = '<span>' + (n + 1) + '</span><h3>' + steps[n][0] + '</h3><p>' + steps[n][1] + '</p>';
  el.classList.remove('enter'); void el.offsetWidth; el.classList.add('enter');
  $('#fill').style.transform = 'scaleX(' + (n + 1) / 5 + ')';
  $('#prev').disabled = n === 0; $('#next').textContent = n === 4 ? 'ابعت فكرتك' : 'التالي';
}
$$('[data-p]').forEach(b => b.onclick = () => go(+b.dataset.p));
$$('[data-k]').forEach(b => b.onclick = () => pick(b.dataset.k));
$('#prev').onclick = () => step(cur.s - 1);
$('#next').onclick = () => cur.s === 4 ? go(3) : step(cur.s + 1);
$('#f').onsubmit = async e => {
  e.preventDefault(); const msg = $('#msg'), f = e.target;
  if (!WEB3FORMS_KEY) { msg.textContent = 'الإرسال لسا مش مربوط، فالفكرة ما انبعتت.'; return; }
  $('#go').disabled = true; msg.textContent = 'عم نبعت...';
  try {
    const data = new FormData(f), idea = Object.fromEntries(data); data.append('access_key', WEB3FORMS_KEY);
    // الإيميل (Web3Forms) ولوحة التحكم (Firestore): بيكفي واحد منهم يزبط
    const mail = fetch('https://api.web3forms.com/submit', { method: 'POST', body: data }).then(r => r.json()).then(j => j.success === true).catch(() => false);
    if (!(await Promise.all([mail, window.saveRequest(idea)])).includes(true)) throw 0;
    f.reset(); msg.textContent = 'وصلتنا فكرتك، منرجعلك قريب.';
  } catch (err) { msg.textContent = 'ما انبعتت. جرّب كمان مرة.'; }
  $('#go').disabled = false;
};
function start(d) {
  Object.assign(cur, d || {});
  paint(); pick(cur.k); step(cur.s); go(cur.p);
  if (d && d.form) ['n','c','m'].forEach((id, i) => $('#' + id).value = d.form[i]);
}
window.claude?.hot?.snapshot(() => ({ ...cur, form: ['n','c','m'].map(id => $('#' + id).value) }));
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
