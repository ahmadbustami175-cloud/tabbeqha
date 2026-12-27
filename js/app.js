const WEB3FORMS_KEY = '24395747-c68e-4de4-bf29-59473482f8bb';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const THEMES = { light: ['#fff','#17182E','#F3F4F7','#dfe0e8','#C9F25B','#17182E'], dark: ['#0B0B0D','#F5F5F2','#18181C','#303036','#C9F25B','#111111'] };
const media = matchMedia('(prefers-color-scheme: dark)');
let saved = null; try { saved = localStorage.getItem('mode'); } catch (e) {}
function paint() {
  const m = saved || (media.matches ? 'dark' : 'light'), r = document.documentElement.style;
  ['--bg','--fg','--soft','--line','--ac','--on'].forEach((k, j) => r.setProperty(k, THEMES[m][j]));
  r.colorScheme = m;
  const label = m === 'dark' ? 'mode.light' : 'mode.dark';
  $('#mode').dataset.t = label; $('#mode').textContent = T(label);
  return m;
}
$('#mode').onclick = () => { saved = paint() === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('mode', saved); } catch (e) {} paint(); };
media.addEventListener('change', paint);
const cur = { p: 0, s: 0, k: 'shop' };
const hl = (a, b) => '<div class="hl">' + tx(a, 'b') + tx(b) + '</div>';
const row = (a, v) => '<div class="row">' + tx(a) + '<i' + (STRINGS[v] ? ' data-t="' + v + '">' + esc(T(v)) : '>' + v) + '</i></div>';
const cta = k => tx(k, 'div', 'cta');
const screens = {
 shop: () => [tx('s.shop', 'b'), hl('s.new', 's.browse'), row('s.shirt', '12$'), row('s.shoe', '30$'), row('s.bag', '18$'), cta('s.wa')],
 salon: () => [tx('w.salon', 'b'), hl('w.book', 's.pick'), row('w.cut', '10:00'), row('w.dye', '12:30'), row('w.style', '4:00'), cta('s.confirm')],
 other: () => ['<b id="oname" data-t="s.other">' + esc(T('s.other')) + '</b>', hl('s.fit', 's.screens'), row('s.services', 's.sorted'), row('s.orders', 's.onep'), cta('s.contact')],
 food: () => [tx('s.food', 'b'), hl('s.menu', 's.prices'), row('s.dish', 's.avail'), row('s.grill', 's.avail'), row('s.sweet', 's.out'), cta('s.send')]
};
function pick(k) {
  cur.k = k;
  $('#scr').innerHTML = screens[k]().map((h, i) => '<div style="--i:' + i + '">' + h + '</div>').join('');
  $$('[data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
  $('#otherBox').hidden = k !== 'other';
  if (k === 'other') name();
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
function step(n) {
  cur.s = n = Math.max(0, Math.min(4, n));
  const el = $('#step'); el.innerHTML = '<span>' + (n + 1) + '</span>' + tx('st' + (n + 1) + '.t', 'h3') + tx('st' + (n + 1) + '.d', 'p');
  el.classList.remove('enter'); void el.offsetWidth; el.classList.add('enter');
  $('#fill').style.transform = 'scaleX(' + (n + 1) / 5 + ')';
  const next = n === 4 ? 'tab.send' : 'next';
  $('#prev').disabled = n === 0; $('#next').dataset.t = next; $('#next').textContent = T(next);
}
$$('button[data-p]').forEach(b => b.onclick = () => go(+b.dataset.p));
$$('[data-k]').forEach(b => b.onclick = () => pick(b.dataset.k));
$('#prev').onclick = () => step(cur.s - 1);
$('#next').onclick = () => cur.s === 4 ? go(3) : step(cur.s + 1);
$('#f').onsubmit = async e => {
  e.preventDefault(); const msg = $('#msg'), f = e.target;
  if (!WEB3FORMS_KEY) { msg.textContent = T('f.off'); return; }
  $('#go').disabled = true; msg.textContent = T('f.sending');
  try {
    const data = new FormData(f), idea = Object.fromEntries(data); data.append('access_key', WEB3FORMS_KEY);
    // الإيميل (Web3Forms) ولوحة التحكم (قاعدة البيانات): بيكفي واحد منهم يزبط
    const mail = fetch('https://api.web3forms.com/submit', { method: 'POST', body: data }).then(r => r.json()).then(j => j.success === true).catch(() => false);
    if (!(await Promise.all([mail, api('POST', 'requests', idea).then(() => true, () => false)])).includes(true)) throw 0;
    f.reset(); msg.textContent = T('f.ok');
  } catch (err) { msg.textContent = T('f.fail'); }
  $('#go').disabled = false;
};
function start(d) {
  Object.assign(cur, d || {});
  paint(); pick(cur.k); step(cur.s); go(cur.p);
  if (d && d.form) ['n','c','m'].forEach((id, i) => $('#' + id).value = d.form[i]);
}
addEventListener('langchange', () => { paint(); pick(cur.k); step(cur.s); $('#msg').textContent = ''; });
window.claude?.hot?.snapshot(() => ({ ...cur, form: ['n','c','m'].map(id => $('#' + id).value) }));
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
