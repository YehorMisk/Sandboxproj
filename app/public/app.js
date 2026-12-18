// © 2026 Yehor Molla. All rights reserved.
(() => {
  const $ = (id) => document.getElementById(id);
  const frame = $('sandbox'), out = $('out'), status = $('status'), runBtn = $('run');
  const isLocal = ['localhost', '127.0.0.1'].includes(location.hostname);
  const runUrl = isLocal ? CONFIG.LOCAL_RUN_URL : CONFIG.PROD_RUN_URL;
  const runOrigin = new URL(runUrl).origin;
  let ready = false;

  const print = (type, text) => {
    const line = document.createElement('div');
    line.className = 'l-' + (['log', 'info', 'warn', 'error'].includes(type) ? type : 'log');
    line.textContent = text;                       // textContent only: never innerHTML
    out.appendChild(line);
    out.scrollTop = out.scrollHeight;
  };

  window.addEventListener('message', (e) => {
    if (e.source !== frame.contentWindow) return;   // only our sandbox frame
    const m = e.data;
    if (!m) return;
    if (m.t === 'ready') { ready = true; status.textContent = 'sandbox ready'; }
    else if (m.t === 'log') print(m.type, String(m.text));
    else if (m.t === 'finished') { runBtn.disabled = false; status.textContent = m.note === 'ok' ? 'done' : m.note; }
  });

  frame.src = runUrl;

  runBtn.addEventListener('click', () => {
    if (!ready) { status.textContent = 'sandbox not ready yet'; return; }
    runBtn.disabled = true;
    status.textContent = 'running…';
    frame.contentWindow.postMessage({ t: 'run', code: $('code').value }, '*');
  });
  $('clear').addEventListener('click', () => { out.textContent = ''; });
})();
