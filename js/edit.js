// أدوات صاحب الموقع. السيرفر هو اللي بيتأكد من الصلاحية، مش هاد الملف.
(() => {
  let bar, editing = false;
  const h = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  const button = (text, onclick, cls = '') => h('button', { type: 'button', textContent: text, onclick, className: cls });

  function dialog(title, fields, extra, save) {
    const note = h('p', { className: 'note', role: 'status' });
    const form = h('form', {}, h('h3', { textContent: title }), ...fields, note);
    const d = h('dialog', { className: 'admin', dir: 'rtl' }, form);
    const ok = h('button', { className: 'main', textContent: 'حفظ' });
    form.append(h('div', { className: 'acts' }, ok, button('إلغاء', () => d.close()), ...extra.map(([text, run]) => button(text, () => { d.close(); run(); }))));
    form.onsubmit = async e => {
      e.preventDefault(); ok.disabled = true; note.textContent = 'عم نحفظ...';
      try { await save(); await loadContent(); d.close(); }
      catch (err) { ok.disabled = false; note.textContent = err.status === 403 ? 'ما إلك صلاحية. اخرج وادخل من جديد.' : err.message === 'image' ? 'الصورة كبيرة أو مش مدعومة.' : 'ما انحفظ. تأكد من الرابط والإنترنت وجرّب كمان.'; }
    };
    d.onclose = () => d.remove();
    document.body.append(d); d.showModal();
  }
  const field = (label, value, rows, props = {}) => {
    const input = h(rows ? 'textarea' : 'input', { value, ...props });
    if (rows) input.rows = rows;
    return [h('label', {}, label, input), input];
  };

  function editText(el) {
    const key = el.dataset.t || el.dataset.tp || el.dataset.tk;
    const [box, input] = field(I18N.lang === 'ar' ? 'النص بالعربي' : 'النص بالإنجليزي (بدّل اللغة لتعدّل العربي)', T(key), 3, { maxLength: 600, dir: 'auto' });
    const extra = [['رجّع الأصلي', () => api('PUT', 'content', { key, lang: I18N.lang, value: '' }).then(loadContent, () => alert('ما زبطت العملية.'))]];
    if (el.closest('button, a')) extra.push(['كمّل الكبسة', () => { editing = false; el.closest('button, a').click(); editing = true; }]);
    dialog('تعديل نص', [box], extra, () => api('PUT', 'content', { key, lang: I18N.lang, value: input.value }));
  }

  // تصغير الصورة قبل الحفظ
  async function shrink(file) {
    try {
      const img = await createImageBitmap(file), k = Math.min(1, 1100 / Math.max(img.width, img.height));
      const c = h('canvas', { width: Math.round(img.width * k), height: Math.round(img.height * k) });
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      for (const q of [.85, .7, .5]) { const url = c.toDataURL('image/webp', q); if (url.length < 780000) return url; }
    } catch (e) {}
    throw new Error('image');
  }
  function projectForm(p = {}) {
    const [a, nameAr] = field('اسم المشروع', p.name_ar || '', 0, { required: true, maxLength: 80 });
    const [b, nameEn] = field('الاسم بالإنجليزي (اختياري)', p.name_en || '', 0, { maxLength: 80, dir: 'ltr' });
    const [c, descAr] = field('وصف قصير', p.desc_ar || '', 3, { maxLength: 600 });
    const [d, descEn] = field('الوصف بالإنجليزي (اختياري)', p.desc_en || '', 3, { maxLength: 600, dir: 'ltr' });
    const [e, url] = field('رابط المشروع (اختياري)', p.url || '', 0, { type: 'url', maxLength: 500, dir: 'ltr', placeholder: 'https://' });
    const [f, file] = field(p.has_image ? 'صورة جديدة (اتركها فاضية لتضل القديمة)' : 'صورة (اختياري)', '', 0, { type: 'file', accept: 'image/*' });
    dialog(p.id ? 'تعديل مشروع' : 'مشروع جديد', [a, b, c, d, e, f], [], async () => {
      const data = { name_ar: nameAr.value, name_en: nameEn.value, desc_ar: descAr.value, desc_en: descEn.value, url: url.value, image: file.files[0] ? await shrink(file.files[0]) : '' };
      await api(p.id ? 'PUT' : 'POST', p.id ? 'projects/' + p.id : 'projects', data);
    });
  }
  function projectTools() {
    if (!bar) return;
    document.querySelectorAll('.proj > div:first-child').forEach(box => {
      const p = siteData.projects.find(x => String(x.id) === box.parentElement.dataset.id);
      box.querySelector('.acts')?.remove();
      box.append(h('div', { className: 'acts' }, button('تعديل المشروع', () => projectForm(p)), button('حذف', () => {
        if (confirm('تحذف مشروع ' + p.name_ar + '؟ ما بيرجع بعد الحذف.')) api('DELETE', 'projects/' + p.id).then(loadContent, () => alert('ما زبط الحذف.'));
      })));
    });
  }

  document.addEventListener('click', e => {
    if (!editing || e.target.closest('.adminbar, dialog, .lang')) return;
    const el = e.target.closest('[data-t], [data-tp], [data-tk]');
    if (!el) return;
    e.preventDefault(); e.stopPropagation(); editText(el);
  }, true);
  addEventListener('projects', projectTools);

  window.onUser = async user => {
    bar?.remove(); bar = null; editing = false; document.body.classList.remove('editing');
    document.querySelectorAll('.proj .acts').forEach(e => e.remove());
    if (!user) return;
    const me = await api('GET', 'me').catch(() => null);
    if (!me?.admin || window.currentUser !== user || bar) return;
    const edit = button('تعديل النصوص', () => {
      editing = !editing; document.body.classList.toggle('editing', editing);
      edit.setAttribute('aria-pressed', editing); edit.textContent = editing ? 'خلصت تعديل' : 'تعديل النصوص';
    });
    bar = h('div', { className: 'adminbar', dir: 'rtl' }, edit,
      button('+ مشروع', () => projectForm()),
      button('الترحيب', () => window.previewWelcome()),
      h('a', { href: 'admin.html', textContent: 'الطلبات' }));
    document.body.append(bar);
    projectTools();
  };
})();
