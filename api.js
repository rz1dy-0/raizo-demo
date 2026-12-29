/* DEMO ONLY: a pretend server that keeps sample data in this browser. The real website uses api.php and MySQL. */
window.RZ = (() => {
  const K = 'raizo-demo-db', IN = 'raizo-demo-in', CFG = {"name": "Raizo Badminton Academy", "tel": "011 6959 2476", "place": "Tropicana Badminton Centre, Sungai Buloh", "social": "raizo.ba", "prefix": "RBA", "dueDays": 7, "lang": "en", "cf": 1, "bank": "RHB", "acc": "00000000000000", "holder": "DEMO ONLY, DO NOT PAY", "regFee": 100, "cap": 0, "tnc": "Your place is confirmed after the academy checks your payment.\nPayment is by online transfer only. The RM100 registration fee is paid once, when you join.\nMonthly fees are due before the first class of the month. A student with unpaid fees may have to wait until payment is made.\nAll payments are non-refundable once paid. This includes the registration fee.\nIf a student is unwell or cannot attend for any reason, one missed class per calendar month is carried forward. Please tell us before the class starts.\nAny other class missed in the same month is burned. It cannot be carried forward, replaced or refunded.\nIf the academy closes a class, that session is not deducted from your balance.\nTell the coach about any injury or health condition before training.\nYour details are used only to manage classes and payments.", "note": "", "sk": {"t": ["Grip and stance", "Footwork", "Serve", "Clear and lob", "Smash", "Drop and net play", "Defence"], "p": ["Stamina", "Speed and agility", "Strength"], "a": ["Discipline", "Effort and focus", "Teamwork"]}, "packages": [{"id": "p4", "n": "4 sessions", "f": "Once a week", "s": 4, "p": 180}, {"id": "p8", "n": "8 sessions", "f": "Twice a week", "s": 8, "p": 280}, {"id": "p12", "n": "12 sessions", "f": "Three or four a week", "s": 12, "p": 320}]};
  const p2 = n => String(n).padStart(2, '0'), iso = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  const day = n => { const d = new Date(); d.setDate(d.getDate() + n); return d; }, mon = n => { const d = new Date(); return iso(new Date(d.getFullYear(), d.getMonth() + n, 1)).slice(0, 7); };
  const phone = t => { const d = String(t ?? '').replace(/\D/g, ''); return d[0] === '0' ? '6' + d : d; };
  const clean = (t, n) => String(t ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
  const stamp = () => new Date().toISOString(), rid = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), b => b.toString(16).padStart(2, '0')).join('');

  function seed() {
    const docs = {}, at = stamp(), put = (c, i, data) => docs[c + '/' + i] = { col: c, id: i, data, deleted: false, updated_at: at };
    put('settings', 'main', { ...CFG, cap: 10 }); put('settings', 'backup', { at: iso(new Date()) });
    const ST = [['s1','Aina Sofea','Encik Rosli','012-555 0101','p8',['4e','0m'],'Beginner'],['s2','Adam Harris','Encik Rosli','012-555 0101','p4',['6m'],'Beginner'],['s3','Lim Jia Wei','Puan Lim','012-555 0102','p12',['4e','5e','6m'],'Intermediate'],['s4','Kavin Raj','Encik Raj','012-555 0103','p8',['5e','0m'],'Intermediate'],['s5','Nur Batrisyia','Puan Salmah','012-555 0104','p8',['6m','0m'],'Beginner'],['s6','Danish Iman','Puan Hana','012-555 0105','p4',['0m'],'Beginner'],['s7','Chong Yi Xuan','Encik Chong','012-555 0106','p12',['4e','5e','0m'],'Advanced'],['s8','Irfan Hakimi','Puan Zaiton','012-555 0107','p4',['5e'],'Beginner']];
    const PK = Object.fromEntries(CFG.packages.map(p => [p.id, p])), ME = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    ST.forEach(([id, name, gname, tel, pkg, slots, lv]) => put('students', id, { name, gname, tel, pkg, slots, start: mon(-1) + '-01', open: 3, regDone: true, note: lv, on: true }));
    const CO = [['c1','Coach Farid','Head coach',['4e','5e','6m','0m'],60],['c2','Coach Mei','Coach',['6m','0m'],45]];
    CO.forEach(([id, name, role, slots, rate]) => put('coaches', id, { name, tel: '', email: '', role, cert: 'Sample', spec: '', bank: '', acc: '', en: '', et: '', note: '', type: 's', rate, slots, start: mon(-1) + '-01', on: true }));
    let n = 0;
    for (let k = -62; k < 0; k++) { const d = day(k), z = { 4: 'e', 5: 'e', 6: 'm', 0: 'm' }[d.getDay()], s = iso(d); if (!z || s < mon(-1)) continue;
      const key = d.getDay() + z, marks = {}, co = {}; ST.forEach((x, i) => { if (x[5].includes(key)) marks[x[0]] = (n++ * 7 + i) % 11 === 3 ? 'x' : 'h'; }); CO.forEach(c => { if (c[3].includes(key)) co[c[0]] = 'h'; });
      put('attendance', s + '_' + z, { date: s, slot: z, marks, co }); }
    const no = {}, today = iso(new Date());
    [mon(-1), mon(0)].forEach((m, j) => ST.forEach(([sid, name, gname, tel, pkg], i) => {
      const p = PK[pkg], y = m.slice(0, 4), date = m + '-01', due = m + '-08', items = [{ k: 'pkg', d: `Coaching: ${p.n}, ${p.f.toLowerCase()} (${ME[+m.slice(5) - 1]} ${y})`, q: 1, p: p.p, s: p.s }];
      if (!j) items.push({ k: 'reg', d: 'Registration fee (one-time)', q: 1, p: CFG.regFee, s: 0 });
      const all = p.p + (j ? 0 : CFG.regFee), amt = j && (i === 3 || i === 7) ? 0 : j && i === 6 ? 150 : all, on = [date, m + '-0' + (2 + i % 5)].filter(d => d <= today).pop() || today;
      no[y] = (no[y] || 0) + 1;
      put('invoices', 'i' + j + sid, { sid, name, gname, tel, date, due, month: m, items, disc: 0, note: '', pays: amt ? [{ id: 'p' + j + sid, amt, how: 'Online transfer', date: on, ref: name.split(' ')[0].toUpperCase() }] : [], no: `RBA-${y}-${String(no[y]).padStart(3, '0')}` });
    }));
    [mon(-1), mon(0)].forEach(m => { put('expenses', 'ct' + m, { cat: 'Court rental', amt: 480, date: m + '-01', desc: 'Sample court booking' }); put('expenses', 'sh' + m, { cat: 'Shuttlecocks', amt: 135, date: m + '-01', desc: '3 tubes' }); });
    const sk = r => ['t', 'p', 'a'].flatMap(g => CFG.sk[g].map((nm, i) => ({ g, n: nm, v: Math.max(1, Math.min(5, 3 + (i * 3 + r) % 4 - 1)) })));
    ST.forEach((x, i) => put('reports', mon(-1) + '_' + x[0], { sid: x[0], month: mon(-1), lv: x[6], sc: sk(i), str: 'Good effort in every class', imp: 'Serve and net play', goal: 'Serve 10 times in a row without a fault', com: 'Keep it up. Practise footwork at home for 10 minutes a day.', coach: 'Coach Farid', at: 1, wa: today }));
    ST.slice(0, 3).forEach((x, i) => put('reports', mon(0) + '_' + x[0], { sid: x[0], month: mon(0), lv: x[6], sc: sk(i + 1), str: 'Footwork is faster', imp: 'Smash timing', goal: 'Join a friendly match', com: 'Good improvement this month.', coach: 'Coach Farid', at: 2 }));
    let c = day(8); while (![4, 5, 6, 0].includes(c.getDay())) c.setDate(c.getDate() + 1); put('closures', 'x1', { f: iso(c), t: iso(c), r: 'Court maintenance', rp: '' });
    put('leads', 'l1', { name: 'Hana Yasmin', gname: 'Puan Yati', tel: '012-555 0108', st: 'new', td: '', ts: 'm', fu: today, note: 'Asked about weekend classes', at: today });
    const w = (i, o) => put('inbox', i, { kind: 'new', age: '9', lv: 'Beginner', note: '', month: mon(1), pkg: 'p8', slots: ['0m', '6m'], date: today, agree: true, at: today + ' 09:15', ...o });
    w('w1', { name: 'Mia Zahra', gname: 'Encik Azman', tel: '012-555 0109', ph: '60125550109', ref: 'MIA ZAHRA', amt: 380 });
    w('w2', { kind: 'renew', name: 'Danish Iman', age: '', lv: '', gname: '', tel: '012-555 0105', ph: '60125550105', pkg: 'p4', slots: ['0m'], ref: 'DANISH IMAN', amt: 180 });
    return { docs, pins: Object.fromEntries(ST.map(x => [phone(x[3]), '123456'])), tok: {} };
  }

  let mem = null;
  const load = () => { try { const j = JSON.parse(localStorage.getItem(K)); if (j?.docs) return mem = j; } catch {} if (!mem) save(seed()); return mem; };
  const save = o => { mem = o; try { localStorage.setItem(K, JSON.stringify(o)); } catch {} };
  const rows = (db, c) => Object.values(db.docs).filter(r => r.col === c && !r.deleted).sort((a, b) => a.id < b.id ? -1 : 1);
  const main = db => db.docs['settings/main'].data, off = v => v === false || v === 'false';
  const put = (db, c, i, data) => { db.docs[c + '/' + i] = { col: c, id: i, data, deleted: false, updated_at: stamp() }; };
  const obj = v => v && typeof v === 'object' && !Array.isArray(v), deep = (a, b) => { for (const k in b) a[k] = obj(b[k]) && obj(a[k]) ? deep(a[k], b[k]) : b[k]; return a; };
  const pick = (o, ks) => Object.fromEntries(ks.map(k => [k, o?.[k] ?? null]));
  const count = (db, z) => rows(db, 'students').filter(r => !off(r.data.on) && r.data.slots?.includes(z)).length + rows(db, 'inbox').filter(r => r.data.kind === 'new' && r.data.slots?.includes(z)).length;
  const full = db => { const cap = +main(db).cap || 0; return cap ? ['4e', '5e', '6m', '0m'].filter(z => count(db, z) >= cap) : []; };

  const F = {
    public_info: db => ({ ...pick(main(db), ['packages', 'regFee', 'bank', 'acc', 'holder', 'tel', 'tnc']), full: full(db) }),
    submit_form: (db, { p }) => {
      const c = main(db), k = c.packages.find(x => x.id === p.pkg), nw = p.kind === 'new', sl = [...new Set(p.slots)].sort(), ph = phone(p.tel);
      if (!k || !clean(p.name, 80) || !/^\d{10,13}$/.test(ph) || !sl.length) return { ok: false, why: 'bad' };
      const f = nw && full(db).find(z => sl.includes(z)); if (f) return { ok: false, why: 'full', slot: f };
      const amt = +k.p + (nw ? +c.regFee || 0 : 0), d = new Date();
      put(db, 'inbox', 'w' + rid(), { kind: p.kind, name: clean(p.name, 80), age: clean(p.age, 2), gname: clean(p.gname, 80), tel: clean(p.tel, 20), ph, month: p.month, pkg: k.id, slots: sl, lv: clean(p.lv, 20), note: clean(p.note, 250), date: p.date, ref: clean(p.ref, 40), amt, agree: true, at: iso(d) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes()) });
      return { ok: true, amt };
    },
    parent_login: (db, a) => { const ph = phone(a.p_phone); if (!db.pins[ph] || db.pins[ph] !== String(a.p_pin)) return { ok: false, why: 'wrong' }; const t = rid(); db.tok[t] = ph; return { ok: true, token: t }; },
    parent_logout: (db, a) => { delete db.tok[a.p_token]; return null; },
    parent_data: (db, a) => {
      const ph = db.tok[a.p_token]; if (!ph) return { ok: false };
      const S = rows(db, 'students').filter(r => !off(r.data.on) && phone(r.data.tel) === ph), ids = S.map(r => r.id), mine = r => ids.includes(r.data.sid), by = (k, s) => (x, y) => (x[k] < y[k] ? -1 : x[k] > y[k] ? 1 : 0) * s;
      return { ok: true, info: pick(main(db), ['name', 'tel', 'place', 'cf', 'bank', 'acc', 'holder']),
        students: S.map(r => ({ id: r.id, ...pick(r.data, ['name', 'gname', 'tel', 'pkg', 'slots', 'start', 'open']) })).sort(by('name', 1)),
        attendance: rows(db, 'attendance').reverse().flatMap(r => Object.entries(r.data.marks || {}).filter(([s, m]) => ids.includes(s) && (m === 'h' || m === 'x')).map(([sid, m]) => ({ id: r.id, sid, date: r.data.date, slot: r.data.slot, m }))),
        invoices: rows(db, 'invoices').filter(r => mine(r) && r.data.void !== true).map(r => ({ ...pick(r.data, ['no', 'sid', 'name', 'gname', 'date', 'due', 'month', 'items', 'disc']), pays: (r.data.pays || []).map(p => pick(p, ['amt', 'date', 'how', 'ref'])) })).sort(by('no', -1)),
        reports: rows(db, 'reports').filter(r => mine(r) && r.data.sc?.length && r.data.sc.every(z => +z.v)).map(r => pick(r.data, ['sid', 'month', 'lv', 'sc', 'str', 'imp', 'goal', 'com', 'coach'])).sort(by('month', -1)),
        closures: rows(db, 'closures').filter(r => r.data.t >= iso(new Date())).map(r => pick(r.data, ['f', 't', 'r', 'rp'])).sort(by('f', 1)) };
    },
    is_admin: () => true,
    docs: (db, a) => a.offset ? [] : Object.values(db.docs).filter(r => r.updated_at >= a.from).sort((x, y) => x.updated_at < y.updated_at ? -1 : 1),
    doc_set: (db, a) => { put(db, a.p_col, a.p_id, a.p_data); return null; },
    doc_merge: (db, a) => { const r = db.docs[a.p_col + '/' + a.p_id]; if (!r || r.deleted) throw { code: 'invalid_argument', status: 400, message: 'no such record' }; put(db, a.p_col, a.p_id, deep(r.data, a.p_patch)); return db.docs[a.p_col + '/' + a.p_id].data; },
    doc_delete: (db, a) => { const r = db.docs[a.p_col + '/' + a.p_id]; if (r) Object.assign(r, { data: {}, deleted: true, updated_at: stamp() }); return null; },
    set_pin: (db, a) => { const ph = phone(a.p_phone), pin = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1e6).padStart(6, '0'); db.pins[ph] = pin; for (const t in db.tok) if (db.tok[t] === ph) delete db.tok[t]; return pin; },
    remove_pin: (db, a) => { const ph = phone(a.p_phone); delete db.pins[ph]; for (const t in db.tok) if (db.tok[t] === ph) delete db.tok[t]; return null; },
    has_pin: (db, a) => !!db.pins[phone(a.p_phone)]
  };
  const READ = ['public_info', 'parent_data', 'is_admin', 'docs', 'has_pin'];
  const call = async (fn, args = {}) => { const db = load(), r = F[fn](db, JSON.parse(JSON.stringify(args))); if (!READ.includes(fn)) save(db); return r === undefined ? null : JSON.parse(JSON.stringify(r)); };
  let inn = false; try { inn = localStorage.getItem(IN) === '1'; } catch {}
  const keep = v => { inn = v; try { v ? localStorage.setItem(IN, '1') : localStorage.removeItem(IN); } catch {} };
  return { ready: true, has: () => inn, pub: call, rpc: call, docs: (from, offset) => call('docs', { from, offset }),
    login: async () => keep(true), logout: async () => keep(false),
    reset: () => { keep(false); mem = null; try { localStorage.removeItem(K); } catch {} } };
})();
