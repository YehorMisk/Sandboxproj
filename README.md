# Sandboxproj

JavaScript playground. Untrusted code runs in a Web Worker inside a sandboxed iframe
served from a **separate origin** (`run/`) with a CSP that blocks all network access.

- `app/` – UI (editor, output)
- `run/` – sandbox runner (separate Cloudflare project = separate origin)
- `dev.js` – local dev server (`node dev.js`, app :8787, run :8788)

Each of `app/` and `run/` is deployed as its own Cloudflare project (Root directory = folder).

© 2026 Yehor Molla. All rights reserved.
