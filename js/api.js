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
