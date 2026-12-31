import { t } from './i18n.js';

// Live reconciliation demo. All records are generated in the browser: no real data.
const $ = s => document.querySelector(s);
const fmt = n => n.toLocaleString(t.locale);
const N = 5000;

function generate() {
  const internal = [], partner = [];
  for (let i = 0; i < N; i++) {
    const id = 'TX' + String(700000 + i * 7 + Math.floor(Math.random() * 7)), amount = Math.round(500 + Math.random() * 90000) / 100, x = Math.random();
    internal.push({ id, amount });
    if (x < .004) continue;                                                              // missing at the partner
    partner.push({ id, amount: x < .008 ? Math.round(amount * 110) / 100 : amount, status: x > .994 ? 'FAILED' : 'PAID' });
  }
  for (let i = 0; i < 12; i++) partner.push({ id: 'TX' + (900000 + i), amount: 50 + i, status: 'PAID' });
  for (let i = partner.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [partner[i], partner[j]] = [partner[j], partner[i]]; }
  return { internal, partner };
}
function reconcile({ internal, partner }) {
  const index = new Map(partner.map(r => [r.id, r])), out = { matched: 0, exceptions: [] };
  for (const a of internal) {
    const b = index.get(a.id); index.delete(a.id);
    if (!b) out.exceptions.push([a.id, a.amount, null, t.kinds[0]]);
    else if (b.status === 'FAILED') out.exceptions.push([a.id, a.amount, b.amount, t.kinds[1]]);
    else if (Math.abs(a.amount - b.amount) > .01) out.exceptions.push([a.id, a.amount, b.amount, t.kinds[2]]);
    else out.matched++;
  }
  for (const b of index.values()) out.exceptions.push([b.id, null, b.amount, t.kinds[3]]);
  return out;
}
function run() {
  const data = generate(), t0 = performance.now(), res = reconcile(data), ms = performance.now() - t0;
  $('#d-matched').textContent = fmt(res.matched);
  $('#d-exc').textContent = fmt(res.exceptions.length);
  $('#d-ms').textContent = ms < 1 ? '< 1 ms' : ms.toLocaleString(t.locale, { maximumFractionDigits: 1 }) + ' ms';
  const kinds = {}; res.exceptions.forEach(e => (kinds[e[3]] ||= []).push(e));
  const max = Math.max(...Object.values(kinds).map(k => k.length));
  $('#d-kinds').replaceChildren(...Object.entries(kinds).sort((a, b) => b[1].length - a[1].length).map(([k, v]) => {
    const li = document.createElement('li'), bar = document.createElement('i'), name = document.createElement('span'), num = document.createElement('b');
    name.textContent = k; num.textContent = v.length; bar.style.width = v.length / max * 100 + '%'; li.append(name, num, bar); return li;
  }));
  const money = v => v == null ? t.none : v.toLocaleString(t.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  $('#d-rows').replaceChildren(...Object.values(kinds).flatMap(k => k.slice(0, 2)).slice(0, 6).map(e => {
    const tr = document.createElement('tr');
    [e[0], money(e[1]), money(e[2]), e[3]].forEach(x => { const td = document.createElement('td'); td.textContent = x; tr.append(td); });
    return tr;
  }));
}
$('#d-run').addEventListener('click', run);
run();
