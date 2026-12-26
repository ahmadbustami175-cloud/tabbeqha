// صفحة الترحيب وتسجيل الدخول بـ Google (Firebase Authentication)
(() => {
  const SDK = 'https://www.gstatic.com/firebasejs/13.5.1/';
  const $ = id => document.getElementById(id);
  const w = $('welcome'), msg = $('wmsg'), out = $('signout'), root = document.documentElement;
  const rest = () => [...w.parentElement.children].filter(e => e !== w);
  const store = (area, key, v) => {
    try {
      const s = window[area];
      if (v === undefined) return s.getItem(key);
      v === null ? s.removeItem(key) : s.setItem(key, v);
    } catch (e) { return null; }
  };
  const show = v => {
    const opening = v && w.hidden;
    w.hidden = !v;
    rest().forEach(e => e.inert = v);
    root.classList.remove('wait');
    if (!opening) return;
    w.scrollTop = 0;
    dispatchEvent(new Event('resize')); // story.js بيعيد حساب الحركة
    const d = w.firstElementChild; d.tabIndex = -1; d.style.outline = 'none'; d.focus();
  };
  const skipped = () => !!store('sessionStorage', 'skipped');
  const render = user => {
    window.currentUser = user;
    store('localStorage', 'signed', user ? '1' : null);
    out.hidden = !user;
    show(!user && !skipped());
  };

  let signIn = null, failed = false;
  $('skip').onclick = () => { store('sessionStorage', 'skipped', '1'); show(false); };
  $('signin').onclick = () => {
    if (signIn) return signIn();
    msg.textContent = !window.FIREBASE_CONFIG.apiKey ? 'تسجيل الدخول لسا مش مربوط. قريباً.'
      : failed ? 'ما قدرنا نحمّل تسجيل الدخول. حدّث الصفحة وجرّب كمان.' : 'لحظة، عم يتحمّل...';
  };

  if (!window.FIREBASE_CONFIG.apiKey) return render(null);

  // إذا Firebase تأخر: اللي كان مسجّل بيشوف التطبيق، وغيره صفحة الترحيب
  const giveUp = () => store('localStorage', 'signed') ? show(false) : show(!skipped());
  if (skipped()) show(false);
  const timer = setTimeout(giveUp, 4000);

  Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-auth.js')]).then(([app, a]) => {
    const auth = a.getAuth(app.initializeApp(window.FIREBASE_CONFIG));
    auth.languageCode = 'ar';
    a.onAuthStateChanged(auth, user => { clearTimeout(timer); msg.textContent = ''; render(user); });
    signIn = () => {
      msg.textContent = '';
      // لازم تنفتح النافذة مباشرة مع الكبسة، وإلا المتصفح بيمنعها
      a.signInWithPopup(auth, new a.GoogleAuthProvider()).catch(err => {
        const code = err && err.code;
        if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return;
        msg.textContent = code === 'auth/popup-blocked' ? 'المتصفح منع النافذة. اسمح بالنوافذ المنبثقة وجرّب كمان.'
          : 'ما زبط الدخول. جرّب كمان مرة.';
      });
    };
    out.onclick = () => { store('sessionStorage', 'skipped', null); a.signOut(auth); };
  }).catch(() => { clearTimeout(timer); failed = true; giveUp(); });
})();
