/* gives the admin app its data store: loads everything, then checks for changes every 20 seconds */
(() => {
  const M = {}, subs = {}; let last = '1970-01-01T00:00:00Z', loaded = false, open, timer, fails = 0;
  const gate = new Promise(r => open = r), col = c => M[c] = M[c] || new Map();
  const emit = c => { if (!loaded) return; const s = { docs: [...col(c)].sort((a, b) => a[0] < b[0] ? -1 : 1).map(([id, d]) => ({ id, exists: true, data: () => structuredClone(d) })), metadata: { fromCache: false, hasPendingWrites: false } }; (subs[c] || []).forEach(f => f(s)); };
  const note = t => { const n = document.getElementById('note'); if (n) n.textContent = t; };
  async function pull() {
    const touched = new Set(), from = loaded ? new Date(new Date(last) - 30000).toISOString() : last; let off = 0, rows;
    do {
      rows = await RZ.docs(from, off);
      for (const r of rows) { if (busy[r.col + '/' + r.id]) continue; const m = col(r.col), was = m.get(r.id);
        if (r.deleted) { if (m.delete(r.id)) touched.add(r.col); } else if (JSON.stringify(was) !== JSON.stringify(r.data)) { m.set(r.id, r.data); touched.add(r.col); }
        if (r.updated_at > last) last = r.updated_at; }
      off += rows.length;
    } while (rows.length === 1000);
    return touched;
  }
  const busy = {};
  async function tick() {
    clearTimeout(timer);
    try { const t = await pull(); if (fails) note(''); fails = 0; t.forEach(emit); }
    catch (e) { if (e.code === 'auth') return gateUp('Please log in again.'); if (++fails > 1) note('Connection lost. What you see may be out of date.'); }
    timer = setTimeout(tick, 20000);
  }
  addEventListener('visibilitychange', () => { if (!document.hidden && loaded) tick(); });
  async function write(path, fn, args, apply) {
    const [c, id] = path.split('/'); busy[path] = (busy[path] || 0) + 1;
    try { const r = await RZ.rpc(fn, { p_col: c, p_id: id, ...args }); apply(col(c), id, r); emit(c); }
    catch (e) { if (e.code === 'auth') gateUp('Please log in again, then save once more.'); throw e; }
    finally { if (!--busy[path]) delete busy[path]; }
  }
  const db = {
    doc: p => ({
      set: o => write(p, 'doc_set', { p_data: o }, (m, id) => m.set(id, structuredClone(o))),
      update: o => write(p, 'doc_merge', { p_patch: o }, (m, id, r) => m.set(id, r)),
      delete: () => write(p, 'doc_delete', {}, (m, id) => m.delete(id))
    }),
    collection: c => ({ onSnapshot: f => { (subs[c] = subs[c] || []).push(f); emit(c); return () => subs[c] = subs[c].filter(x => x !== f); } })
  };
  const downloads = { async save({ filename, data }) {
    const b = data instanceof Blob ? data : new Blob([data], { type: filename.endsWith('.csv') ? 'text/csv' : filename.endsWith('.json') ? 'application/json' : '' }), f = new File([b], filename, { type: b.type });
    if (/pdf|image/.test(b.type) && matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) {
      try { await navigator.share({ files: [f] }); return { status: 'saved' }; } catch (e) { if (e.name === 'AbortError') throw { code: 'declined' }; }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); return { status: 'saved' };
  } };
  window.claude = { use: async n => { await gate; return n === 'db' ? db : n === 'downloads' ? downloads : null; } };

  function gateUp(msg) {
    clearTimeout(timer); let g = document.getElementById('gate'); if (g) { g.querySelector('p').textContent = msg || ''; return; }
    g = document.createElement('dialog'); g.id = 'gate'; g.addEventListener('cancel', e => e.preventDefault());
    g.innerHTML = '<form class="st"><img alt="" width="96" height="96"><h2>Raizo Admin</h2><label>Email<input id="g_e" type="email" autocomplete="username" required></label><label>Password<input id="g_p" type="password" autocomplete="current-password" required></label><p role="alert"></p><button class="pri">Log in</button></form>';
    g.querySelector('img').src = document.getElementById('logo').src; g.querySelector('p').textContent = msg || ''; document.body.append(g); g.showModal();
    g.querySelector('form').addEventListener('submit', async e => {
      e.preventDefault(); const p = g.querySelector('p'), b = g.querySelector('button'); b.disabled = true; p.textContent = '';
      try { await RZ.login(document.getElementById('g_e').value.trim(), document.getElementById('g_p').value); await start(); g.close(); g.remove(); }
      catch (x) { p.textContent = x.code === 'setup' ? 'config.php is not filled in yet.' : x.code === 'locked' ? 'Too many wrong tries. Wait 15 minutes.' : x.code === 'unavailable' ? 'Cannot connect. Check your internet. If this is a new website, check config.php and the database.' : x.code === 'notadmin' ? 'This account is not an admin of Raizo Admin.' : 'Wrong email or password.'; }
      b.disabled = false;
    });
  }
  async function start() {
    if (!await RZ.rpc('is_admin')) { await RZ.logout(); throw { code: 'notadmin' }; }
    const first = !loaded, t = await pull(); loaded = true; (first ? Object.keys(subs) : [...t]).forEach(emit); open(); timer = setTimeout(tick, 20000);
  }
  addEventListener('DOMContentLoaded', () => {
    if (!RZ.ready) return gateUp('The website is not connected to its database yet.');
    if (!RZ.has()) return gateUp();
    start().catch(e => gateUp(e.code === 'unavailable' ? 'Cannot connect. Check your internet, then log in.' : ''));
  });
})();
