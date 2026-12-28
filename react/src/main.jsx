// خلفية الخطوط بـ React: المكوّن الأصلي من React Bits (بدون تعديل) بألواننا ودرجات الوضوح
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Threads from './Threads.jsx';

const root = document.documentElement, host = document.getElementById('threads');
const welcome = document.getElementById('welcome');
const isDark = () => root.style.getPropertyValue('--fg').trim().toUpperCase() === '#F5F5F2';

// الوضوح: 1 بأول وآخر قسم بالترحيب، نص بالباقي و"جرّب" و"شغلنا"، وربع بالأقسام اللي فيها قراءة
function level() {
  if (!welcome.hidden) {
    const mid = welcome.clientHeight / 2;
    const on = s => { const r = welcome.querySelector(s).getBoundingClientRect(); return r.top <= mid && r.bottom > mid; };
    return on('.whero') || on('.wfoot') ? 1 : .5;
  }
  const page = [...document.querySelectorAll('.page')].findIndex(p => !p.hidden);
  return page === 0 || page === 2 ? .5 : .25;
}

function Background() {
  const [dark, setDark] = useState(isDark);
  const [mobile, setMobile] = useState(innerWidth <= 760);
  const [scrolling, setScrolling] = useState(false);

  useEffect(() => {
    let queued = false, timer = 0;
    const apply = () => {
      queued = false;
      const v = String(level() * (isDark() ? .4 : .35));
      if (host.style.opacity !== v) host.style.opacity = v;
    };
    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(apply); } };
    // وقت النزول منوقف الحركة (خاصية paused من المكوّن نفسه)
    const onScroll = () => { ask(); setScrolling(true); clearTimeout(timer); timer = setTimeout(() => setScrolling(false), 150); };
    const onResize = () => { setMobile(innerWidth <= 760); ask(); };
    const colors = new MutationObserver(() => { setDark(isDark()); ask(); });
    colors.observe(root, { attributes: true, attributeFilter: ['style'] });
    const pages = new MutationObserver(ask);
    pages.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
    addEventListener('scroll', onScroll, { capture: true, passive: true });
    addEventListener('resize', onResize);
    setDark(isDark()); apply();
    return () => { colors.disconnect(); pages.disconnect(); removeEventListener('scroll', onScroll, { capture: true }); removeEventListener('resize', onResize); };
  }, []);

  return <Threads color={dark ? '#F5F5F2' : '#17182E'} accentColor={dark ? '#C9F25B' : '#A3CD30'} lineCount={mobile ? 45 : 90} paused={scrolling} />;
}

createRoot(host).render(<Background />);
