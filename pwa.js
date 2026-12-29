/* turns the website into an installable app, and offers to install it */
(() => {
  const me = document.currentScript, app = me.dataset.install, K = 'raizo-install-no-' + app;
  if ('serviceWorker' in navigator) navigator.serviceWorker.register(new URL('sw.js', me.src)).catch(() => {});
  if (!app || matchMedia('(display-mode: standalone)').matches || navigator.standalone) return;
  try { if (Date.now() - localStorage.getItem(K) < 30 * 864e5) return; } catch {}
  let bar;
  const hide = () => { bar?.remove(); bar = null; };
  const show = (text, go) => {
    hide(); bar = document.createElement('div'); bar.className = 'np'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Install app');
    bar.style.cssText = 'background:#173a63;color:#fff;display:flex;align-items:center;gap:8px;padding:8px 16px;font-size:15px';
    const p = document.createElement('span'); p.textContent = text; p.style.flex = '1'; bar.append(p);
    const b = (t, f, css) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = t; x.style.cssText = 'flex:none;' + css; x.onclick = f; bar.append(x); };
    if (go) b('Install', go, 'background:#fff;color:#0c2340');
    b(go ? 'Not now' : 'OK', () => { try { localStorage.setItem(K, Date.now()); } catch {} hide(); }, 'background:none;color:#fff;padding:9px 8px');
    document.body.prepend(bar);
  };
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); show(`Install ${app} on this device`, async () => { hide(); e.prompt(); }); });
  addEventListener('appinstalled', hide);
  if (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) show(`To install ${app}: tap Share, then Add to Home Screen.`);
})();
