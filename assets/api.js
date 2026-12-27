/* Comunicación con Apps Script. La base de datos nunca llega al navegador. */
(() => {
  const url = String(window.ASTUR_PORTAL_SOCIOS_URL || '').trim();
  const isReady = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(url);
  const allowed = new Set(['ping', 'login', 'session', 'logout', 'exam-status', 'exam-start', 'exam-save', 'exam-submit', 'exam-abandon', 'suggestion', 'pro-export']);
  async function request(action, parameters = {}) {
    if (!isReady) throw new Error('API no configurada.');
    if (!allowed.has(action)) throw new Error('Acción no admitida.');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);
    try {
      const response = await fetch(url, {
        method: 'POST',
        body: JSON.stringify({...parameters, action}),
        headers: {'Content-Type': 'text/plain;charset=UTF-8'},
        mode: 'cors',
        credentials: 'omit',
        redirect: 'follow',
        signal: controller.signal
      });
      if (!response.ok) throw new Error('Respuesta HTTP ' + response.status);
      const data = await response.json();
      if (!data || typeof data.ok !== 'boolean') throw new Error('Respuesta no válida.');
      return data;
    } finally { clearTimeout(timeout); }
  }
  window.AsturApi = Object.freeze({isReady, request});
})();
