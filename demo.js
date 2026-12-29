/* DEMO ONLY: the bar at the top, and sample logins already filled in */
(() => {
  const root = new URL('./', document.currentScript.src), here = location.pathname.replace(/index\.html$/, '');
  const b = document.createElement('div'); b.className = 'np'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Demo');
  b.style.cssText = 'background:#ffd84d;color:#0c2340;padding:8px 16px;font-size:14px;line-height:1.4;display:flex;flex-wrap:wrap;gap:4px 16px;align-items:center;position:relative;z-index:6';
  const t = document.createElement('span'); t.style.fontWeight = '700'; t.textContent = 'DEMO with sample data. Please do not pay or enter real details.'; b.append(t);
  for (const [n, u] of [['Website', ''], ['Parents', 'my/'], ['Admin', 'admin/']]) { const a = document.createElement('a'), h = new URL(u, root); a.href = h.href; a.textContent = n; a.style.cssText = 'color:#0c2340;padding:6px 0;font-weight:600' + (h.pathname === here ? ';text-decoration:none;border-bottom:3px solid #c4202c' : ''); if (h.pathname === here) a.setAttribute('aria-current', 'page'); b.append(a); }
  const r = document.createElement('button'); r.type = 'button'; r.textContent = 'Reset demo'; r.style.cssText = 'background:none;border:0;color:#0c2340;font:inherit;font-weight:600;text-decoration:underline;padding:6px 0;min-height:0;cursor:pointer';
  r.onclick = () => { RZ.reset(); location.reload(); }; b.append(r); document.body.prepend(b);
  const set = (i, v) => { const e = document.getElementById(i); if (e && !e.value) e.value = v; };
  set('ph', '012-555 0101'); set('pn', '123456');
  const fill = () => { const f = document.querySelector('#gate form'); if (!f || f.dataset.demo) return; f.dataset.demo = 1; set('g_e', 'demo@example.com'); set('g_p', 'demo-only'); const p = document.createElement('p'); p.textContent = 'Demo: just press Log in.'; f.querySelector('h2').after(p); };
  new MutationObserver(fill).observe(document.body, { childList: true }); addEventListener('DOMContentLoaded', fill); fill();
})();
