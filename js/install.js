// زر "تثبيت": بيضيف الموقع على الشاشة الرئيسية
(() => {
  const buttons = document.querySelectorAll('.install');
  const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  // آيفون وآيباد ما عندهم نافذة تثبيت، فمنعرض الخطوات
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const show = on => buttons.forEach(b => b.hidden = !on);
  let ask = null;
  if (installed) return;
  if (ios) show(true);
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; show(true); });
  addEventListener('appinstalled', () => show(false));
  buttons.forEach(b => b.addEventListener('click', async () => {
    if (ask) { const e = ask; ask = null; e.prompt(); await e.userChoice; show(false); return; }
    document.getElementById('ioshelp').showModal();
  }));
})();
