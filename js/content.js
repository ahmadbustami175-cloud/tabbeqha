// المحتوى المحفوظ: تعديلات النصوص والمشاريع المضافة
(() => {
  const page = document.querySelector('.works').closest('.page');
  window.siteData = { projects: [] };
  let last = '';
  const pick = (p, f) => (I18N.lang === 'en' && p[f + '_en']) || p[f + '_ar'];
  function projects() {
    page.querySelectorAll('.proj').forEach(e => e.remove());
    page.classList.toggle('many', siteData.projects.length > 0);
    for (const p of siteData.projects) {
      const box = document.createElement('div');
      box.className = 'in two proj'; box.dataset.id = p.id;
      const text = document.createElement('div');
      const add = (tag, content) => { const e = document.createElement(tag); e.textContent = content; text.append(e); return e; };
      add('h2', pick(p, 'name'));
      add('p', pick(p, 'desc'));
      if (/^https?:\/\//i.test(p.url)) { const a = add('a', T('p.try') + ' ' + pick(p, 'name')); a.className = 'btn'; a.href = p.url; }
      box.append(text);
      if (p.has_image) {
        const img = document.createElement('img');
        img.className = 'pimg'; img.src = '/api/image/' + p.id + '?v=' + p.v; img.alt = pick(p, 'name'); img.loading = 'lazy';
        box.append(img);
      }
      page.append(box);
    }
    dispatchEvent(new Event('projects'));
  }
  window.loadContent = async () => {
    try {
      const data = await api('GET', 'public');
      window.canUpload = data.files === true; dispatchEvent(new Event('uploads'));
      const next = JSON.stringify(data);
      if (next === last) return;
      const plain = !last && !data.projects.length && JSON.stringify(data.content) === JSON.stringify(I18N.edits);
      last = next;
      if (plain) return; // ما في شي جديد، لا تعيد الحركة
      I18N.edits = data.content; siteData.projects = data.projects;
      try { localStorage.setItem('edits', JSON.stringify(data.content)); } catch (e) {}
      redraw();
    } catch (e) { /* بدون قاعدة بيانات الموقع بيضل شغال بالنصوص الأصلية */ }
  };
  addEventListener('langchange', projects);
  loadContent();
})();
