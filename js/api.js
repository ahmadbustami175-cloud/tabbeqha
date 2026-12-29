// الاتصال بالسيرفر. إذا المستخدم مسجّل دخول بينبعت معه التوكن.
window.api = async (method, path, body) => {
  const headers = {};
  const token = window.getToken && await window.getToken();
  if (token) headers.authorization = 'Bearer ' + token;
  if (body) headers['content-type'] = 'application/json';
  const res = await fetch('/api/' + path, { method, headers, body: body && JSON.stringify(body), signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw Object.assign(new Error('api'), { status: res.status });
  return res.json();
};
// ملف خاص: السيرفر بيعطيه لصاحب الموقع أو لصاحب الفكرة بس، فلازم ينبعت معه التوكن
window.saveFile = async ({ id, name }) => {
  const res = await fetch('/api/files/' + id, { headers: { authorization: 'Bearer ' + (await window.getToken?.() || '') }, signal: AbortSignal.timeout(60000) });
  if (!res.ok) throw Object.assign(new Error('file'), { status: res.status });
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(await res.blob()), download: name.split('/').pop() });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
};
