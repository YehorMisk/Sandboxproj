// URL of the separate "run" site (must be a DIFFERENT origin than this app).
// After deploying the run site on Cloudflare, put its address in PROD_RUN_URL.
window.CONFIG = {
  LOCAL_RUN_URL: 'http://localhost:8788/',
  PROD_RUN_URL: 'https://sandboxproj-run.mollayehor.workers.dev/'
};
