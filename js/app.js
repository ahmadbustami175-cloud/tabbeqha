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
  const label = m === 'dark' ? 'mode.light' : 'mode.dark';
  $('#mode').dataset.t = label; $('#mode').textContent = T(label);
  return m;
}
$('#mode').onclick = () => { saved = paint() === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('mode', saved); } catch (e) {} paint(); };
media.addEventListener('change', paint);
const cur = { p: 0, k: 'shop' };
const title = k => tx(k, 'b', 'ios-title');
const hl = (a, b) => '<div class="ios-card">' + tx(a, 'b') + tx(b) + '</div>';
const row = (a, v) => '<div class="ios-row">' + tx(a) + '<i' + (STRINGS[v] ? ' data-t="' + v + '">' + esc(T(v)) : '>' + v) + '</i></div>';
const cta = k => tx(k, 'div', 'ios-cta');
const screens = {
 shop: () => [title('s.shop'), hl('s.new', 's.browse'), row('s.shirt', '12$'), row('s.shoe', '30$'), row('s.bag', '18$'), cta('s.wa')],
 salon: () => [title('w.salon'), hl('w.book', 's.pick'), row('w.cut', '10:00'), row('w.dye', '12:30'), row('w.style', '4:00'), cta('s.confirm')],
 other: () => ['<b class="ios-title" id="oname" data-t="s.other">' + esc(T('s.other')) + '</b>', hl('s.fit', 's.screens'), row('s.services', 's.sorted'), row('s.orders', 's.onep'), cta('s.contact')],
 food: () => [title('s.food'), hl('s.menu', 's.prices'), row('s.dish', 's.avail'), row('s.grill', 's.avail'), row('s.sweet', 's.out'), cta('s.send')]
};
function pick(k) {
  cur.k = k;
  $('#scr').innerHTML = screens[k]().map((h, i) => '<div style="--i:' + i + '">' + h + '</div>').join('');
  $$('[data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
  $('#otherBox').hidden = k !== 'other';
  if (k === 'other') name();
  dispatchEvent(new Event('pick'));
}
function name() {
  const v = $('#o').value.trim(), t = $('#oname');
  if (!t) return;
  if (v) delete t.dataset.t; else t.dataset.t = 's.other'; // اسم كتبه الزائر ما بينترجم
  t.textContent = v || T('s.other');
}
$('#o').oninput = () => { name(); const v = $('#o').value.trim(), m = $('#m'); if (!m.value || m.dataset.auto) { m.value = v ? T('other.msg') + v : ''; m.dataset.auto = 1; } };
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
    idea.message = (idea.message.slice(0, 3000 - extra.length) + extra).trim();
    // الإيميل (Web3Forms) ولوحة التحكم (قاعدة البيانات): بيكفي واحد منهم يزبط
    const mail = fetch('https://api.web3forms.com/submit', { method: 'POST', body: data }).then(r => r.json()).then(j => j.success === true).catch(() => false);
    if (!(await Promise.all([mail, api('POST', 'requests', idea).then(() => true, () => false)])).includes(true)) throw 0;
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
