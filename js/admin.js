// لوحة التحكم. الحماية الحقيقية بقواعد Firestore (firestore.rules)، مش بهالملف.
const SDK = 'https://www.gstatic.com/firebasejs/13.5.1/';
const $ = id => document.getElementById(id);
const STATUS = { new: 'جديد', contacted: 'تواصلنا', done: 'خلص' };
let all = [], filter = 'all';

const el = (tag, text, cls) => {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  if (cls) e.className = cls;
  return e;
};
const gate = (text, canSignIn) => {
  $('board').hidden = true; $('gate').hidden = false;
  $('gmsg').textContent = text; $('in').hidden = !canSignIn;
};
// رابط واتساب أو إيميل حسب اللي كتبه الزبون
const contactLink = value => {
  const v = value.trim();
  if (/^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/.test(v)) return ['راسله بالإيميل', 'mailto:' + v];
  const digits = v.replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660).replace(/[\s()-]/g, '');
  // واتساب بده رمز الدولة
  if (/^(\+|00)\d{8,15}$/.test(digits)) return ['افتح واتساب', 'https://wa.me/' + digits.replace(/^(\+|00)/, '')];
  return null;
};

try {
  const [app, a, db] = await Promise.all(['app', 'auth', 'firestore-lite'].map(n => import(SDK + 'firebase-' + n + '.js')));
  const fire = app.initializeApp(window.FIREBASE_CONFIG);
  const auth = a.getAuth(fire), store = db.getFirestore(fire);
  auth.languageCode = 'ar';

  const fail = () => { $('msg').textContent = 'ما زبطت العملية. تأكد من الإنترنت وجرّب كمان.'; };

  const draw = () => {
    $('filters').replaceChildren(...['all', ...Object.keys(STATUS)].map(k => {
      const n = k === 'all' ? all.length : all.filter(r => r.status === k).length;
      const b = el('button', (k === 'all' ? 'الكل' : STATUS[k]) + ' (' + n + ')');
      b.type = 'button'; b.setAttribute('aria-pressed', k === filter);
      b.onclick = () => { filter = k; draw(); };
      return b;
    }));
    const rows = all.filter(r => filter === 'all' || r.status === filter);
    $('msg').textContent = rows.length ? '' : 'ما في طلبات هون.';
    $('list').replaceChildren(...rows.map(r => {
      const li = el('li'), actions = el('div', '', 'row');
      const link = contactLink(r.contact);
      if (link) {
        const go = el('a', link[0], 'act');
        go.href = link[1]; go.target = '_blank'; go.rel = 'noopener';
        actions.append(go);
      }
      const pick = el('select');
      pick.setAttribute('aria-label', 'حالة الطلب');
      pick.append(...Object.entries(STATUS).map(([v, t]) => new Option(t, v, false, v === r.status)));
      pick.onchange = () => db.updateDoc(db.doc(store, 'requests', r.id), { status: pick.value })
        .then(() => { r.status = pick.value; draw(); }, () => { pick.value = r.status; fail(); });
      const del = el('button', 'حذف', 'del');
      del.type = 'button';
      del.onclick = () => {
        if (!confirm('تحذف طلب ' + r.name + '؟ ما بيرجع بعد الحذف.')) return;
        db.deleteDoc(db.doc(store, 'requests', r.id)).then(() => { all = all.filter(x => x !== r); draw(); }, fail);
      };
      actions.append(pick, del);
      const when = r.createdAt ? r.createdAt.toDate().toLocaleString('ar', { dateStyle: 'medium', timeStyle: 'short' }) : '';
      li.append(el('h2', r.name), el('time', when), Object.assign(el('div', r.contact, 'contact'), { dir: 'ltr' }), el('p', r.message, 'text'), actions);
      return li;
    }));
  };

  a.onAuthStateChanged(auth, async user => {
    $('out').hidden = !user;
    all = []; $('list').replaceChildren();
    if (!user) return gate('هاي الصفحة لصاحب الموقع.', true);
    gate('عم نجيب الطلبات...');
    try {
      const snap = await db.getDocs(db.query(db.collection(store, 'requests'), db.orderBy('createdAt', 'desc'), db.limit(500)));
      if (auth.currentUser !== user) return;
      all = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      $('gate').hidden = true; $('board').hidden = false;
      draw();
    } catch (err) {
      gate(err.code === 'permission-denied' ? 'هاد الحساب ما إله صلاحية. اخرج وادخل بحسابك.' : 'ما قدرنا نجيب الطلبات. حدّث الصفحة وجرّب كمان.');
    }
  });
  $('in').onclick = () => a.signInWithPopup(auth, new a.GoogleAuthProvider()).catch(err => {
    if (err.code !== 'auth/popup-closed-by-user') $('gmsg').textContent = 'ما زبط الدخول. جرّب كمان مرة.';
  });
  $('out').onclick = () => a.signOut(auth);
} catch (e) {
  gate('ما قدرنا نحمّل اللوحة. حدّث الصفحة وجرّب كمان.');
}
