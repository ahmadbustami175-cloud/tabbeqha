const WEB3FORMS_KEY = '24395747-c68e-4de4-bf29-59473482f8bb';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
// آخر قيمة (--field) إطار خانات الكتابة: تباينه مع الخلفية أعلى من 3:1
const THEMES = { light: ['#fff','#17182E','#F3F4F7','#dfe0e8','#C9F25B','#17182E','#80839A'], dark: ['#0B0B0D','#F5F5F2','#18181C','#303036','#C9F25B','#111111','#6E6E7A'] };
const media = matchMedia('(prefers-color-scheme: dark)');
let saved = null; try { saved = localStorage.getItem('mode'); } catch (e) {}
function paint() {
  const m = saved || (media.matches ? 'dark' : 'light'), r = document.documentElement.style;
  ['--bg','--fg','--soft','--line','--ac','--on','--field'].forEach((k, j) => r.setProperty(k, THEMES[m][j]));
  r.colorScheme = m;
  // صور عقارب بنفس وضع الموقع
  document.querySelectorAll('img[data-shot]').forEach(i => { const src = 'images/aqareb-' + i.dataset.shot + (m === 'dark' ? '' : '-light') + '.webp'; if (i.getAttribute('src') !== src) i.setAttribute('src', src); });
  $('#mode').setAttribute('aria-checked', m === 'dark');
  return m;
}
$('#mode').onclick = () => { saved = paint() === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('mode', saved); } catch (e) {} paint(); const b = $('#mode'); b.classList.remove('go'); void b.offsetWidth; b.classList.add('go'); };
media.addEventListener('change', paint);
const cur = { p: 0, k: 'shop' };
// شاشات قسم "جرّب" بملف try.js
function pick(k) {
  cur.k = k;
  $$('[data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
  dispatchEvent(new Event('pick'));
}
$('#m').oninput = () => delete $('#m').dataset.auto;
const pages = $$('.page'), tabs = $$('.tabs [data-p]');
function go(p) {
  // القسم اللي بعده بيجي من جهة نهاية السطر (الشمال بالعربي، اليمين بالإنجليزي)
  const from = (p >= cur.p) === (I18N.lang === 'ar') ? '-36px' : '36px';
  cur.p = p;
  pages.forEach((x, i) => { x.hidden = i !== p; x.classList.remove('enter'); });
  pages[p].style.setProperty('--from', from); void pages[p].offsetWidth; pages[p].classList.add('enter');
  tabs.forEach((b, i) => i === p ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
}
const STEPS = [1, 2, 3, 4, 5];
function steps() {
  $('#steps').innerHTML = STEPS.map(n => '<li><span>' + n + '</span>' + tx('st' + n + '.t', 'h3') + tx('st' + n + '.d', 'p') + '</li>').join('');
}
$$('button[data-p]').forEach(b => b.onclick = () => go(+b.dataset.p));
$$('[data-k]').forEach(b => b.onclick = () => pick(b.dataset.k));
// زر الإرسال: بينطوي وقت الإرسال، وبتطير الطيارة بس لما توصل الفكرة فعلاً
const send = (state, key) => {
  const go = $('#go'), t = go.querySelector('.send-t');
  go.dataset.state = state; t.dataset.t = key; t.textContent = T(key);
};
$('#f').oninput = () => { if ($('#go').dataset.state === 'ok' || $('#go').dataset.state === 'fail') { send('', 'f.go'); $('#msg').textContent = ''; } };
$('#f').onsubmit = async e => {
  e.preventDefault(); const msg = $('#msg'), f = e.target;
  if ($('#go').disabled) return;
  if (!WEB3FORMS_KEY) { msg.textContent = T('f.off'); return; }
  $('#go').disabled = true; send('sending', 'f.go'); msg.textContent = T('f.sending');
  const folded = new Promise(r => setTimeout(r, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 700));
  try {
    const data = new FormData(f), extra = window.calcExtra?.(data) || '', idea = Object.fromEntries(data); data.append('access_key', WEB3FORMS_KEY);
    // بقاعدة البيانات اختيارات الحاسبة بأعمدة لحالها
    Object.assign(idea, { message: idea.message.slice(0, 3000), work: extra ? idea['شغله'] : '', need: extra ? idea['شو بده'] : '', price: extra ? idea['السعر'] : '', budget: extra ? idea['الميزانية'] || '' : '' });
    // الإيميل (Web3Forms) ولوحة التحكم (قاعدة البيانات): أول واحد بيزبط بيكفي، و"ما وصلت" بس إذا فشلوا الاتنين
    const mail = fetch('https://api.web3forms.com/submit', { method: 'POST', body: data, signal: AbortSignal.timeout(15000) }).then(r => r.json()).then(j => { if (j.success !== true) throw 0; });
    const saved = api('POST', 'requests', idea);
    saved.then(r => window.ideaSaved?.(r), () => {});
    await Promise.any([mail, saved]);
    await folded;
    f.reset(); send('ok', 'f.done'); msg.textContent = T('f.ok');
  } catch (err) { await folded; send('fail', 'f.retry'); msg.textContent = T('f.fail'); }
  $('#go').disabled = false;
};
function start(d) {
  Object.assign(cur, d || {});
  paint(); pick(cur.k); steps(); go(cur.p);
  if (d && d.form) ['n','c','m'].forEach((id, i) => $('#' + id).value = d.form[i]);
}
addEventListener('langchange', () => { paint(); pick(cur.k); steps(); $('#msg').textContent = ''; });
window.claude?.hot?.snapshot(() => ({ ...cur, form: ['n','c','m'].map(id => $('#' + id).value) }));
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
