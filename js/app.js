const WEB3FORMS_KEY = '24395747-c68e-4de4-bf29-59473482f8bb';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
// --field: إطار خانات الكتابة: تباينه مع الخلفية أعلى من 3:1
// آخر قيمتين: خلفية الكروت (--cd) والكلام الخفيف (--mu) بالصفحة الرئيسية
const THEMES = { light: ['#fff','#17182E','#F3F4F7','#dfe0e8','#C9F25B','#17182E','#80839A','#fff','#5b5d74'], dark: ['#0B0B0D','#F5F5F2','#18181C','#303036','#C9F25B','#111111','#6E6E7A','#141417','#b0b0ba'] };
const media = matchMedia('(prefers-color-scheme: dark)');
let saved = null; try { saved = localStorage.getItem('mode'); } catch (e) {}
function paint() {
  const m = saved || (media.matches ? 'dark' : 'light'), r = document.documentElement.style;
  ['--bg','--fg','--soft','--line','--ac','--on','--field','--cd','--mu'].forEach((k, j) => r.setProperty(k, THEMES[m][j]));
  r.colorScheme = m;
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
function start(d) {
  Object.assign(cur, d || {});
  paint(); pick(cur.k); steps(); go(cur.p);
}
addEventListener('langchange', () => { paint(); pick(cur.k); steps(); });
window.claude?.hot?.snapshot(() => ({ ...cur }));
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
