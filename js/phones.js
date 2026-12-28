// محتوى التلفونات كلها من هون: تلفون "جرّب" وتلفونات صفحة الترحيب.
// أي تعديل بالأسماء أو الأسعار أو الصور بيتغير فيهم كلهم.
window.Phones = (() => {
  const img = k => 'images/try/' + k + '.webp';
  const money = n => I18N.lang === 'ar' ? n + '$' : '$' + n;

  // الأسئلة: الاسم، الخيارات، الخيار اللي خلص (إذا في)، واسم السؤال برسالة "اختار ... أول"
  const WAY = ['d.way', ['d.pickup', 'd.delivery'], null, 'd.x.way'];
  const size = (list, off) => ['d.size', list, off, 'd.x.size'];
  const SZ = ['S', 'M', 'L', 'XL'];
  const DATA = {
    shop: { name: 's.shop', sub: 's.new', owner: 'd.orders', ok: 'd.order', got: 'd.gotorder', items: [
      { k: 'shirt', p: 18, q: [size(SZ, 'XL'), WAY] }, { k: 'jeans', p: 25, q: [size(['30', '32', '34', '36'], '30'), WAY] },
      { k: 'jacket', p: 40, q: [size(SZ), WAY] }, { k: 'shoes', p: 35, q: [size(['40', '41', '42', '43'], '41'), WAY] }],
      list: [[3, ['42', 'd.delivery']], [1, ['32', 'd.pickup']]] },
    salon: { name: 'w.salon', sub: 'd.service', owner: 'd.bookings', ok: 's.confirm', got: 'd.gotbook',
      q: [['d.day', ['d.today', 'd.tomorrow', 'd.after'], null, 'd.x.day'], ['d.time', ['10:00', '11:30', '1:00', '2:30', '4:00', '5:30'], '11:30', 'd.x.time']],
      items: [{ k: 'cut', p: 12 }, { k: 'color', p: 45 }, { k: 'style', p: 20 }, { k: 'makeup', p: 30 }],
      list: [[3, ['d.today', '11:30']], [1, ['d.today', '6:00']]] },
    food: { name: 's.food', sub: 'd.eat', owner: 'd.kitchen', ok: 'd.order', got: 'd.gotorder',
      q: [['d.portion', ['d.regular', 'd.large'], null, 'd.x.portion'], WAY],
      items: [{ k: 'burger', p: 6 }, { k: 'shawarma', p: 4 }, { k: 'pizza', p: 8 }, { k: 'salad', p: 5 }],
      list: [[2, ['d.large', 'd.delivery']], [1, ['d.regular', 'd.pickup']]] },
    other: { name: 'd.yourwork', sub: 'd.anyservice', owner: 'd.bookings', ok: 's.confirm', got: 'd.gotbook',
      q: [['d.time', ['d.t1', 'd.t2', 'd.t3'], null, 'd.x.time'], ['d.where', ['d.ours', 'd.yours'], null, 'd.x.where']],
      items: [{ k: 'lesson', p: 10 }, { k: 'gym', p: 8 }, { k: 'clean', p: 25 }, { k: 'photo', p: 40 }],
      list: [[1, ['d.t1', 'd.ours']], [2, ['d.t0', 'd.yours']]] }
  };

  const label = v => STRINGS[v] ? tx(v) : `<span dir="ltr">${v}</span>`;
  const plain = v => STRINGS[v] ? T(v) : v;
  const join = list => list.join(I18N.lang === 'ar' ? '، ' : ', ');
  const name = (kind, i) => 'd.i.' + DATA[kind].items[i].k;
  const questions = s => DATA[s.kind].items[s.item].q || DATA[s.kind].q;
  const picked = s => join(s.chosen.map((c, i) => plain(questions(s)[i][1][c])));
  const row = (kind, i, sub, extra, cls = '') => `<div class="li ${cls}"><img src="${img(DATA[kind].items[i].k)}" alt=""><div>${tx(name(kind, i))}<span class="sm">${sub}</span></div>${extra || `<bdi class="sm">${money(DATA[kind].items[i].p)}</bdi>`}</div>`;
  // طلب الزبون بشاشة صاحب الشغل
  const order = (s, fresh) => row(s.kind, s.item, esc(picked(s)), s.accepted ? tx('d.accepted', 'span', 'ok') : `<button type="button" data-a="accept">${tx('d.accept')}</button>`, 'nw' + (fresh ? ' in' : ''));
  const note = s => `<img src="${img(DATA[s.kind].items[s.item].k)}" alt=""><span>${tx(DATA[s.kind].got, 'b')}${tx(name(s.kind, s.item))}${I18N.lang === 'ar' ? '، ' : ', '}${esc(picked(s))}</span>`;

  // الشاشات التلاتة: 1 القائمة، 2 صفحة المنتج أو الخدمة، 3 شاشة صاحب الشغل
  const screens = {
    1: (s, back) => `<div class="pad">${tx(DATA[s.kind].name, 'p', 'h')}${tx(DATA[s.kind].sub, 'p', 'sm')}<div class="gd">${DATA[s.kind].items.map((o, i) =>
      `<button type="button" class="cd${!i && s.pulse ? ' pu' : ''}" data-a="item" data-i="${i}"><img src="${img(o.k)}" alt=""${back === i ? ' style="view-transition-name:hero"' : ''}><span>${tx(name(s.kind, i), 'b')}<bdi>${money(o.p)}</bdi></span></button>`).join('')}</div></div>`,
    2: (s, back, live) => { const thing = DATA[s.kind].items[s.item], qs = questions(s); return `<button type="button" class="bk" data-a="back" data-ta="d.back" aria-label="${esc(T('d.back'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button><img class="hero" src="${img(thing.k)}" alt="${esc(T(name(s.kind, s.item)))}"${live ? ' style="view-transition-name:hero"' : ''}><div class="dt"><div class="pr">${tx(name(s.kind, s.item), 'span', 'h')}<strong><bdi>${money(thing.p)}</bdi></strong></div>${qs.map((g, n) =>
      `${tx(g[0], 'p', 'sm')}<div class="op${g[1].length > 4 || g[1][0] === 'd.t1' ? ' t3' : ''}" role="group" aria-label="${esc(T(g[0]))}">${g[1].map((o, i) => `<button type="button" data-a="opt" data-q="${n}" data-i="${i}" aria-pressed="${s.chosen[n] === i}"${o === g[2] ? ' disabled' : ''}>${label(o)}</button>`).join('')}</div>`).join('')}<p class="er" aria-live="polite">${s.error < 0 ? '' : esc(T('d.err').replace('{x}', T(qs[s.error][3])))}</p><button type="button" class="ct" data-a="ok">${tx(DATA[s.kind].ok)}</button></div>`; },
    3: s => `<div class="pad">${tx(DATA[s.kind].owner, 'p', 'h')}<div class="ls">${s.arrived ? order(s) : ''}${DATA[s.kind].list.map(([i, v]) => row(s.kind, i, esc(join(v.map(plain))))).join('')}</div><button type="button" class="re" data-a="again">${tx('d.again')}</button></div>`
  };

  return { DATA, questions, order, note, html: (s, back, live) => screens[s.step](s, back, live) };
})();
