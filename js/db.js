// حفظ الأفكار بقاعدة Firestore مشان تظهر بصفحة admin.html
window.saveRequest = async data => {
  if (!window.FIREBASE_CONFIG.apiKey) return false;
  const SDK = 'https://www.gstatic.com/firebasejs/13.5.1/';
  const work = async () => {
    const [app, db] = await Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-firestore-lite.js')]);
    const fire = app.getApps().length ? app.getApp() : app.initializeApp(window.FIREBASE_CONFIG);
    await db.addDoc(db.collection(db.getFirestore(fire), 'requests'), { ...data, status: 'new', createdAt: db.serverTimestamp() });
    return true;
  };
  const late = new Promise(r => setTimeout(() => r(false), 8000));
  return Promise.race([work().catch(() => false), late]);
};
