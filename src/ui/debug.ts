/** Red on-screen error box for testing on a phone. Only active under `npm run dev`; stripped to a no-op in builds. */
if (import.meta.env.DEV) {
  let box: HTMLPreElement | null = null;
  const show = (m: string): void => {
    if (!box) {
      box = document.createElement('pre');
      box.style.cssText =
        'position:fixed;left:8px;right:8px;bottom:8px;max-height:45vh;overflow:auto;margin:0;padding:10px;background:#300;color:#fdd;font:11px monospace;z-index:99999;white-space:pre-wrap;border-radius:8px';
      document.body.appendChild(box);
    }
    box.textContent += m + '\n';
  };
  window.addEventListener('error', (e) => {
    show('ERROR: ' + e.message + (e.filename ? ' (' + e.filename.split('/').pop() + ':' + e.lineno + ')' : ''));
  });
  window.addEventListener('unhandledrejection', (e) => {
    const r = e.reason as { message?: string } | string | undefined;
    show('PROMISE: ' + (typeof r === 'object' ? r?.message : r));
  });
}
export {};
