// © 2026 Yehor Molla. All rights reserved.
// Runs untrusted JS inside a Web Worker with a hard timeout.
// This page is served with CSP "connect-src 'none'", so code cannot reach the network.
(() => {
  const TIMEOUT_MS = 5000;   // hard limit for the whole run
  const IDLE_MS = 1500;      // after the script body ends, wait this long for async work (resets on output)
  const MAX_CODE = 100 * 1024;
  const MAX_LINES = 500;
  let busy = false;

  const send = (msg) => window.parent.postMessage(msg, '*');

  // Prelude runs inside the worker before user code: captures console output.
  const prelude = `
    const __fmt = (v) => { try { return typeof v === 'string' ? v : JSON.stringify(v); } catch (e) { return String(v); } };
    const __out = (type) => (...a) => postMessage({ t: 'log', type, text: a.map(__fmt).join(' ') });
    console.log = __out('log'); console.info = __out('info');
    console.warn = __out('warn'); console.error = __out('error');
    self.onerror = (m) => { postMessage({ t: 'log', type: 'error', text: String(m) }); };
    self.onunhandledrejection = (e) => { postMessage({ t: 'log', type: 'error', text: 'Unhandled: ' + __fmt(e.reason) }); };
  `;

  window.addEventListener('message', (e) => {
    if (e.source !== window.parent) return;           // only our parent may talk to us
    const d = e.data;
    if (!d || d.t !== 'run' || typeof d.code !== 'string') return;
    if (busy) return send({ t: 'log', type: 'error', text: 'Already running.' });
    if (d.code.length > MAX_CODE) return send({ t: 'log', type: 'error', text: 'Code too large (max 100 KB).' });

    busy = true;
    let lines = 0;
    const blob = new Blob([prelude + '\n' + d.code + '\n;postMessage({ t: "done" });'], { type: 'text/javascript' });
    const url = URL.createObjectURL(blob);
    const w = new Worker(url);

    const finish = (note) => {
      clearTimeout(timer);
      clearTimeout(idleTimer);
      w.terminate();
      URL.revokeObjectURL(url);
      busy = false;
      send({ t: 'finished', note });
    };
    let doneSeen = false, idleTimer = null;
    const armIdle = () => { clearTimeout(idleTimer); idleTimer = setTimeout(() => finish('ok'), IDLE_MS); };
    const timer = setTimeout(() => {
      send({ t: 'log', type: 'error', text: `Stopped: exceeded ${TIMEOUT_MS / 1000}s time limit.` });
      finish('timeout');
    }, TIMEOUT_MS);

    w.onmessage = (ev) => {
      const m = ev.data;
      if (m && m.t === 'log') {
        if (++lines > MAX_LINES) { if (lines === MAX_LINES + 1) { send({ t: 'log', type: 'warn', text: 'Output truncated.' }); finish('output-limit'); } return; }
        send({ t: 'log', type: String(m.type), text: String(m.text).slice(0, 2000) });
        if (doneSeen) armIdle();
      } else if (m && m.t === 'done') {
        // Sync part finished; keep the worker alive briefly so timers/promises/fetch can complete.
        doneSeen = true;
        armIdle();
      }
    };
    w.onerror = (ev) => {
      ev.preventDefault();
      send({ t: 'log', type: 'error', text: ev.message || 'Script error' });
      finish('error');
    };
  });

  send({ t: 'ready' });
})();
