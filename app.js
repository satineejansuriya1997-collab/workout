import { EN, EX_EN, MUS_EN, GOALS_EN, EQ_EN, PART_EN } from './en.js';
import { MUS, EQ, EX, GOALS, PART, FOODS } from './data.js';
let lang = 'th'; const LOC = () => lang === 'en' ? 'en-AU' : 'th-TH';
const tx = s => { if (lang !== 'en') return s; const e = EN[s.trim()]; return e == null ? s : s.match(/^\s*/)[0] + e + s.match(/\s*$/)[0]; };
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = n => `<svg class="i"><use href="#g-${n}"/></svg>`, num = v => { const x = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(x) && x >= 0 ? x : null; };
const fx = (v, d = 1) => v == null ? '–' : (+v.toFixed(d)).toLocaleString('th-TH-u-nu-latn', { maximumFractionDigits: d });
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7), exOf = id => EX.find(x => x.id === id);
const day0 = (t = Date.now()) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d; }, addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const monday = () => { const d = day0(); return addD(d, -((d.getDay() + 6) % 7)); }, DN = () => lang === 'en' ? ['M', 'T', 'W', 'T', 'F', 'S', 'S'] : ['\u0e08', '\u0e2d', '\u0e1e', '\u0e1e\u0e24', '\u0e28', '\u0e2a', '\u0e2d\u0e32'];
const dstr = (t, o = { day: 'numeric', month: 'short' }) => new Date(t).toLocaleDateString(LOC(), o);
const VIO = '#6343c4', PINK = '#d6487f';
const LS = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } } };

/* ---------- language ---------- */
const TH0 = JSON.parse(JSON.stringify({ MUS, EQ, GOALS, PART })); EX.forEach(x => { x.thai = x.th; x.how0 = x.how; });
const fixed = []; { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) if (/[\u0e00-\u0e7f]/.test(n.data) && !n.parentElement.closest('script,style')) fixed.push([n, 'data', n.data]); $$('[aria-label]').forEach(e => fixed.push([e, 'ariaLabel', e.ariaLabel])); }
function setLang(l) {
  lang = l === 'en' ? 'en' : 'th'; const en = lang === 'en'; document.documentElement.lang = lang;
  for (const m in MUS) { MUS[m][0] = en ? MUS_EN[m][0] : TH0.MUS[m][0]; MUS[m][4] = en ? MUS_EN[m][1] : TH0.MUS[m][4]; }
  Object.assign(EQ, en ? EQ_EN : TH0.EQ); Object.assign(PART, en ? PART_EN : TH0.PART);
  for (const x in GOALS) for (const k in GOALS[x]) { const [name, desc, why] = GOALS_EN[x][k], o = TH0.GOALS[x][k]; Object.assign(GOALS[x][k], en ? { name, desc, why } : { name: o.name, desc: o.desc, why: o.why }); }
  EX.forEach(x => { x.th = en ? x.en : x.thai; x.how = en ? EX_EN[x.id] : x.how0; });
  fixed.forEach(([n, p, v]) => { n[p] = tx(v); }); $('#lang').textContent = en ? '\u0e44\u0e17\u0e22' : 'EN'; $('#lang').ariaLabel = en ? '\u0e40\u0e1b\u0e25\u0e35\u0e48\u0e22\u0e19\u0e40\u0e1b\u0e47\u0e19\u0e20\u0e32\u0e29\u0e32\u0e44\u0e17\u0e22' : 'Switch to English';
}
const sub = x => lang === 'en' ? '' : x.en + ' · ';
// saved workout names follow the language on screen, unless the name is one we do not know
function nameOf(n) {
  if (n === 'Own workout' || n === '\u0e1d\u0e36\u0e01\u0e40\u0e25\u0e37\u0e2d\u0e01\u0e40\u0e2d\u0e07') return tx('\u0e1d\u0e36\u0e01\u0e40\u0e25\u0e37\u0e2d\u0e01\u0e40\u0e2d\u0e07');
  const m = /^(.+) (\d+) (\S+)$/.exec(n || ''); if (!m) return n; const old = m[1].replace(/^\u0e1b\u0e31\u0e49\u0e19 V$/, TH0.GOALS.f.v.name);
  for (const x in GOALS) for (const k in GOALS[x]) if (old === TH0.GOALS[x][k].name || old === GOALS_EN[x][k][0]) return `${GOALS[x][k].name} ${m[2]} ${tx('\u0e19\u0e32\u0e17\u0e35')}`;
  return n;
}

/* ---------- saved data: one document per item, private to the person ---------- */
const SET0 = { id: 'settings', kind: 'settings', goal: 1.16, mins: 30, place: 'gym', rest: 90, height: null, kcal: null, protein: null, targets: {}, sex: 'f', shape: 'v', goals: {}, tby: {} };
let items = LS.get('v1.items', {}), out = LS.get('v1.out', {}), col = null, busy = false, syncErr = false;
const set = () => ({ ...SET0, ...items.settings }), of = k => Object.values(items).filter(x => x.kind === k).sort((a, b) => a.at - b.at);
const keep = () => { LS.set('v1.items', items); LS.set('v1.out', out); };
function save(o) { items[o.id] = o; out[o.id] = 1; keep(); flush(); }
function drop(id) { delete items[id]; out[id] = 1; keep(); flush(); }
const setS = p => save({ ...set(), ...p });
async function flush() {
  if (!col || busy) return; busy = true;
  try { for (let id; (id = Object.keys(out)[0]);) { const o = items[id], s = JSON.stringify(o); if (o) await col.doc(id).set(JSON.parse(s)); else await col.doc(id).delete(); if (JSON.stringify(items[id]) === s) delete out[id]; keep(); } syncErr = false; }
  catch { syncErr = true; setTimeout(flush, 15000); } busy = false;
}
async function connect() {
  try {
    const c = window.appHost; if (!c?.use) return; const [db, user] = await Promise.all([c.use('db'), c.use('user')]); if (!db || !user) return;
    const id = await user.id(); if (!id) return; col = db.collection('data/users/' + id);
    col.onSnapshot(s => {
      if (s.metadata?.fromCache) return; const next = {}; s.docs.forEach(d => { if (!(d.id in out)) next[d.id] = { ...JSON.parse(JSON.stringify(d.data())), id: d.id }; });
      for (const k in out) if (items[k]) next[k] = items[k];
      const ch = JSON.stringify(sorted(next)) !== JSON.stringify(sorted(items)); items = next; keep(); if (ch && !typing()) draw();
    }, () => { syncErr = true; }); flush();
  } catch { }
}
const sorted = o => Object.keys(o).sort().map(k => Object.keys(o[k]).sort().map(q => [q, o[k][q]]));
const typing = () => /INPUT|SELECT/.test(document.activeElement?.tagName) && document.activeElement.type !== 'range';

/* ---------- sums ---------- */
function setsBy(from, to = Infinity) { const r = {}; for (const s of of('session')) if (s.at >= from && s.at < to) for (const x of s.ex) count(r, x.e, x.sets.length); return r; }
function count(r, id, n) { const e = exOf(id); if (!e || e.mob || e.card) return; r[e.m] = (r[e.m] || 0) + n; for (const m of e.sub) r[m] = (r[m] || 0) + n / 2; }
const sexOf = () => set().sex === 'm' ? 'm' : 'f', G = () => GOALS[sexOf()][set().shape] || GOALS[sexOf()].v, gk = () => sexOf() + set().shape;
const V = () => Object.keys(G().focus), isF = m => m in G().focus;
const mine = () => ({ ...(gk() === 'fv' ? set().targets : {}), ...set().tby?.[gk()] }), tgt = m => mine()[m] ?? G().focus[m] ?? G().rest?.[m] ?? MUS[m][2], last = () => of('measure').at(-1);
const ratio = m => { const [a, b] = G().by; return m?.[a] && m?.[b] ? m[a] / m[b] : null; };
const goalOf = () => { const s = set(), k = gk(); if (s.goals?.[k]) return s.goals[k]; if (k === 'fv' && s.goal) return s.goal; const r = ratio(of('measure').find(ratio)); return r ? Math.round(r * 103.5) / 100 : G().def; };
const byName = () => G().by.map(k => PART[k]);
function paintWeek() { const s = setsBy(+monday()), p = {}; for (const m in MUS) { const k = Math.min(1, (s[m] || 0) / Math.max(1, tgt(m))); if (k > 0) p[m] = [VIO, .62 + .38 * k]; else if (isF(m) && tgt(m)) p[m] = [PINK, .72]; } return p; }
const foods = d => of('food').filter(f => +day0(f.at) === +d);

/* ---------- 3D ---------- */
let body = null, tab = 'home', morph = 0, facing = 0;
import('./body3d.js').then(m => m.makeBody()).then(b => { body = b; return mount(); }).catch(() => $$('.stage,.bodybox .stage').forEach(e => e.setAttribute('aria-label', tx('แสดงหุ่น 3 มิติไม่ได้บนเครื่องนี้'))));
const look = () => ({ sex: sexOf(), shape: set().shape, label: tx('หุ่น 3 มิติแสดงกล้ามเนื้อ') });
function mount() {
  if (!body) return; if ($('#dlg[open] #pickbody')) return body.mount($('#pickbody'), { crop: 'full', yaw: -.3, goal: 1, paint: {}, ...P }); const mini = $('#dlg[open] .mini');
  if (mini) return body.mount(mini, { crop: mini.dataset.crop || 'top', yaw: mini.dataset.back === '1' ? Math.PI + .35 : -.35, goal: 0, paint: JSON.parse(mini.dataset.p || '{}'), ...look() });
  if (tab === 'home') body.mount($('#s-home'), { crop: 'top', yaw: facing ? Math.PI : -.28, goal: morph / 100, paint: paintWeek(), ...look() });
  if (tab === 'shape' && $('#s-shape')) body.mount($('#s-shape'), { yaw: facing ? Math.PI : -.28, goal: 0, paint: paintWeek(), ...look() });
}
const turn = () => { facing ^= 1; body?.yaw(facing ? Math.PI : -.28); };

/* ---------- session builder ---------- */
function build(mins, place, seed = 0) {
  const done = setsBy(+monday()), plan = [], n = Math.max(2, Math.floor((mins - 2) / 7)), used = new Set(), recent = of('session').at(-1)?.ex.map(x => x.e) || [];
  while (plan.length < n) {
    const need = Object.keys(MUS).filter(m => tgt(m) > 0).map(m => [m, (tgt(m) - (done[m] || 0)) / tgt(m) * (isF(m) ? 1 : .42)]).sort((a, b) => b[1] - a[1]); let pick;
    for (const [m] of need) { const c = EX.filter(x => x.m === m && !x.post && !x.card && !used.has(x.id) && (place === 'gym' ? x.eq !== 'body' || !['lats', 'side', 'upback', 'rear', 'upchest'].includes(m) : x.home)); if (c.length) { c.sort((a, b) => recent.includes(a.id) - recent.includes(b.id)); pick = c[seed % Math.min(3, c.length)]; break; } }
    if (!pick) break; used.add(pick.id); plan.push(pick.id); count(done, pick.id, 3);
  } return plan;
}
let seed = 0;
const why = ids => [...new Set(ids.map(i => exOf(i).m))].slice(0, 4).map(m => MUS[m][0]).join(lang === 'en' ? ', ' : ' ');

/* ---------- home ---------- */
function drawHome() {
  if (L && !L.ex.length) { L = null; restEnd = 0; }
  const now = day0(), mon = monday(), s = set(), ses = of('session'), wk = ses.filter(x => x.at >= +mon);
  $('#hday').textContent = now.toLocaleDateString(LOC(), { weekday: 'long', day: 'numeric', month: 'short' }).replace('\u0e17\u0e35\u0e48', ' ').replace(',', '');
  $('#week').innerHTML = DN().map((d, i) => { const t = addD(mon, i), on = +t === +now, has = ses.some(x => +day0(x.at) === +t); return `<button data-day="${+t}" class="${on ? 'on' : ''}" aria-label="${dstr(t)}${has ? tx(' ฝึกแล้ว') : ''}">${d}<b>${t.getDate()}</b>${has ? '<i></i>' : ''}</button>`; }).join('');
  drawFig(); drawPlan();
  const w = setsBy(+mon);
  $('#vh').textContent = `${tx('5 จุดเน้นของ')}${G().name}`;
  $('#vbars').innerHTML = V().map(m => bar(m, w[m] || 0)).join('');
  const mins = DN().map((_, i) => wk.filter(x => +day0(x.at) === +addD(mon, i)).reduce((a, x) => a + x.min, 0)), mx = Math.max(60, ...mins), tot = mins.reduce((a, b) => a + b, 0);
  $('#tmin').textContent = tot ? `${tx('ฝึกไป')} ${tot >= 60 ? Math.floor(tot / 60) + tx(' ชม. ') : ''}${tot % 60 ? tot % 60 + tx(' นาที') : ''}` : tx('สัปดาห์นี้ยังไม่ได้ฝึก');
  $('#days').innerHTML = mins.map((v, i) => `<div class="${+addD(mon, i) === +now ? 'now' : ''}"><span class="c">${v ? `<i style="height:${Math.max(27, v / mx * 100)}%">${v}</i>` : ''}</span>${DN()[i]}</div>`).join('');
  $('#hfood').innerHTML = foodSum(now); drawCoach();
  const dn = DN().map(x => x), pd = dn.map((_, i) => of('posture').some(x => +day0(x.at) === +addD(mon, i))), today = pd[(now.getDay() + 6) % 7];
  $('#post').innerHTML = `<div class="top"><h2>${tx('ไหล่ตรง')}</h2><button class="link" data-act="postlist">${tx('ดูท่า')}</button></div><p class="mut sm">${tx('6 ท่า ราว 6 นาที ไม่ต้องใช้อุปกรณ์')}</p><div class="pdots">${pd.map((v, i) => `<i class="${v ? 'on' : ''}">${v ? ic('ok') : dn[i]}</i>`).join('')}</div><p class="mut sm" style="margin-bottom:12px">${tx('สัปดาห์นี้ทำแล้ว')} ${pd.filter(Boolean).length} ${tx('วัน เป้าอย่างน้อย 5 วัน')}</p><button class="btn ${today ? '' : 'l'} w" data-act="posture">${today ? tx('ทำอีกรอบ') : tx('เริ่มชุดไหล่ตรง')}</button>`;
}
const bar = (m, v) => `<button class="mb" data-mus="${m}"><span>${MUS[m][0]}</span><span class="t">${v ? `<i style="width:${Math.min(100, v / Math.max(1, tgt(m)) * 100)}%"></i>` : ''}</span><span>${fx(v)} / ${tgt(m)}</span></button>`;
function drawFig() {
  const m = last(), r = ratio(m), g = goalOf(), k = morph / 100, [a, b] = G().by, [an, bn] = byName(), pick = `<button class="shapebtn" data-act="choose">${G().name}<svg class="i"><use href="#g-down"/></svg></button>`;
  if (!r) { $('#fig').innerHTML = `${pick}<h2>${tx('เริ่มจากวัดตัว')}</h2><p style="margin:6px 0 12px">${tx('ใช้สายวัดวัด')}${an}${tx('กับ')}${bn} ${tx('แล้วแอปจะตั้งเป้าให้')}</p><button class="btn k" data-act="measure">${tx('วัดตัว')}</button>`; return; }
  const need = g * m[b], cur = r + (Math.max(g, r) - r) * k;
  $('#fig').innerHTML = `${pick}<p>${an} ÷ ${bn}</p><div class="n">${cur.toFixed(2)}</div><p style="margin-top:8px">${need > m[a] ? `${tx('เป้า')} ${g.toFixed(2)}<br>${an}${tx('เพิ่มอีก')} <b style="color:var(--ink)">${fx(need - m[a])} ${tx('นิ้ว')}</b><br>${gk() === 'fv' ? tx('เอว') : bn}${tx('เท่าเดิมได้')}` : `${tx('ถึงเป้า')} ${g.toFixed(2)} ${tx('แล้ว')}<br>${tx('ตั้งเป้าใหม่ได้ในหน้ารูปร่าง')}`}</p>`;
}
function drawPlan() {
  const s = set(), live = L;
  if (live) { const d = live.ex.flatMap(x => x.sets).filter(x => x.ok).length; $('#plan').innerHTML = `<h2>${tx('กำลังฝึกอยู่')}</h2><p class="sm">${tx('ทำไปแล้ว')} ${d} ${tx('เซ็ต จาก')} ${live.ex.length} ${tx('ท่า')}</p><button class="btn w" data-go="train">${tx('ฝึกต่อ')}</button>`; return; }
  const ids = build(s.mins, s.place, seed);
  $('#plan').innerHTML = `<h2>${tx('วันนี้มีเวลาเท่าไร')}</h2><div class="pick" id="pm">${[15, 30, 45, 60].map(m => `<button data-min="${m}" aria-pressed="${m === s.mins}">${m} ${tx('นาที')}</button>`).join('')}</div><div class="pick">${[['gym', tx('ที่ยิม')], ['home', tx('ที่บ้าน ดัมเบล')]].map(([k, t]) => `<button data-place="${k}" aria-pressed="${k === s.place}">${t}</button>`).join('')}</div><p class="sm" style="margin-top:14px">${tx('จัดให้')} ${ids.length} ${tx('ท่า เน้น')}${why(ids)}</p><button class="btn w" data-act="preview">${tx('ดูท่าและเริ่มฝึก')}</button>`;
}
// AI coach: reads goal, measurements, weekly sets per muscle and lift history, answers with a short review and the next workout
const AIOK = () => !!(sample || gkey);
function drawCoach() {
  const c = of('coach').at(-1), el = $('#coach'); if (!el) return;
  el.innerHTML = `<div class="top"><h2>${tx('โค้ช AI')}</h2>${c ? `<span class="mut sm">${dstr(c.at, { day: 'numeric', month: 'short' })}</span>` : ''}</div>${c ? `<p class="sm" style="margin:6px 0 12px">${h(c.sum)}</p>` : `<p class="mut sm" style="margin:6px 0 12px">${tx('ให้ AI ดูความคืบหน้า น้ำหนักที่ยก และขนาดตัว แล้วจัดท่าครั้งถัดไปให้')}</p>`}<button class="btn ${c ? '' : 'k'} w" data-act="coach">${c ? tx('ถามโค้ชอีกครั้ง') : tx('ถามโค้ช')}</button>${c?.plan?.moves?.length ? `<button class="btn l w" style="margin-top:10px" data-act="coachplan">${tx('ดูชุดที่โค้ชจัดไว้')}</button>` : ''}`;
}
function coachSheet() {
  if (!AIOK()) return WEB ? ACT.aisetup() : toast(tx('ตอนนี้ใช้ AI ไม่ได้'));
  const s = set();
  sheet(tx('ถามโค้ช AI'), `<p class="mut sm">${tx('โค้ชจะดูการฝึก 4 สัปดาห์ล่าสุด น้ำหนักที่ยก ขนาดตัว และเป้า')}${G().name} ${tx('แล้วจัดท่าครั้งถัดไป')}</p><div class="pick" style="margin-top:14px">${[15, 30, 45, 60, 90].map(m => `<button data-cm="${m}" aria-pressed="${m === (CM || s.mins)}">${m} ${tx('นาที')}</button>`).join('')}</div><div class="pick">${[['gym', tx('ที่ยิม')], ['home', tx('ที่บ้าน ดัมเบล')]].map(([k, t]) => `<button data-cp="${k}" aria-pressed="${k === (CP || s.place)}">${t}</button>`).join('')}</div><label class="f" style="margin-top:12px">${tx('บอกโค้ช (ไม่บังคับ)')}<textarea id="cnote" rows="3" maxlength="400" placeholder="${tx('เช่น วันนี้อยากเน้นไหล่ หรือ เข่าไม่ค่อยดี')}">${h(CN)}</textarea></label><button class="btn k w" style="margin-top:14px" data-act="askcoach">${tx('ถามโค้ช')}</button>`);
}
let CM = 0, CP = '', CN = '';
function coachData(mins, place, note) {
  const now = Date.now(), wk = 6048e5, s = set(), ms = of('measure'), f = ms[0], l = ms.at(-1), weeks = [0, 1, 2, 3].map(i => setsBy(+monday() - i * wk, i ? +monday() - (i - 1) * wk : Infinity));
  const used = [...new Set(of('session').filter(x => x.at > now - 6 * wk).flatMap(x => x.ex.map(y => y.e)))].slice(-20);
  const m = o => o && ['sh', 'ch', 'wa', 'hi', 'wt'].map(k => o[k] ? `${k} ${o[k]}` : '').filter(Boolean).join(', ') + ` (${new Date(o.at).toISOString().slice(0, 10)})`;
  return [`Goal: ${G().name} (${s.sex === 'm' ? 'man' : 'woman'}). Focus muscles and weekly set targets: ${V().map(x => `${x} ${tgt(x)}`).join(', ')}.`,
    `Measurements in inches, weight in kg: first ${m(f) || 'none'}; latest ${m(l) || 'none'}.`,
    `Sets per muscle, this week first then 3 weeks back: ${weeks.map(w => Object.entries(w).map(([k, v]) => `${k} ${fx(v)}`).join(' ') || 'none').join(' | ')}.`,
    `Sessions in the last 28 days: ${of('session').filter(x => x.at > now - 4 * wk).length}. Straight-shoulder routine days this week: ${of('posture').filter(x => x.at >= +monday()).length}.`,
    `Lift history (heaviest set kg x reps per session, oldest first): ${used.map(id => `${id}: ${hist(id).slice(-4).map(q => q.kg + 'x' + q.r).join(' ')}`).join('; ') || 'none'}.`,
    `Today: ${mins} minutes, ${place === 'gym' ? 'at a gym' : 'at home with dumbbells only'}. Note from the user: ${note || 'none'}.`,
    `Previous coach advice: ${of('coach').slice(-2).map(c => c.sum).join(' / ') || 'none'}.`,
    `Moves you may use, id|name|equipment|main muscle: ${EX.filter(x => place === 'gym' || x.home).map(x => `${x.id}|${x.en}|${x.eq}|${x.m}`).join('; ')}.`].join('\n');
}
async function askCoach() {
  const s = set(), mins = CM || s.mins, place = CP || s.place, note = (CN = $('#cnote')?.value.trim() || '');
  sheet(tx('โค้ชกำลังดู'), `<p class="mut" style="padding:20px 0">${tx('กำลังดูความคืบหน้าและจัดท่า รอสักครู่')}</p>`);
  const L2 = lang === 'en' ? 'English' : 'Thai';
  const prompt = `You are a careful strength coach inside a workout app. Data:\n${coachData(mins, place, note)}\n\nReply with JSON only: {"summary":"2-3 short sentences in ${L2}: what is going well and what to do next, with numbers from the data","moves":[{"id":"a move id from the list","sets":3,"reps":10,"kg":number or null,"note":"short tip in ${L2}"}],"tips":["up to 3 short tips in ${L2}"]}. Rules: fit the workout in the minutes given (about 3 sets per 7-8 minutes), favour the focus muscles that are furthest below their weekly target, use only ids from the list, suggest kg only from the lift history (add 2.5 kg, or 1 kg for dumbbells, when the last reps were at the top of the range), never diagnose; if the user mentions pain, avoid moves that load that area and suggest seeing a physiotherapist if it persists.`;
  try {
    const o = await askAI(prompt), mv = (o.moves || []).map(x => ({ id: String(x.id), sets: Math.max(1, Math.min(6, Math.round(num(x.sets) || 3))), reps: Math.max(1, Math.min(60, Math.round(num(x.reps) || 10))), kg: num(x.kg) ?? null, note: String(x.note || '').slice(0, 120) })).filter(x => exOf(x.id)).filter((x, i, a) => a.findIndex(y => y.id === x.id) === i).slice(0, 10);
    if (!o.summary && !mv.length) throw aiErr('failed');
    const c = { id: uid(), kind: 'coach', at: Date.now(), sum: String(o.summary || '').slice(0, 500), tips: (o.tips || []).slice(0, 3).map(t => String(t).slice(0, 160)), plan: { name: `${tx('โค้ช')} ${mins} ${tx('นาที')}`, moves: mv } };
    save(c); draw(); planSheet(c);
  } catch (e) { sheet(tx('ถามโค้ช AI'), `<p class="mut" style="padding:16px 0">${whyAI(e)}</p><button class="btn k w" data-act="coach">${tx('ลองอีกครั้ง')}</button>`); }
}
function planSheet(c = of('coach').at(-1)) {
  if (!c) return; const mv = c.plan?.moves || [];
  sheet(tx('คำแนะนำจากโค้ช'), `<p>${h(c.sum)}</p>${mv.length ? `<h2 style="margin:18px 0 4px;font-size:17px">${h(c.plan.name)}</h2>${mv.map(x => `<div class="row">${musPic(exOf(x.id))}<span style="flex:1"><b>${exOf(x.id).th}</b><small>${x.sets} × ${x.reps}${exOf(x.id).card ? tx(' นาที') : ''}${x.kg ? ` · ${x.kg} ${exOf(x.id).card ? '' : tx('กก.')}` : ''}${x.note ? ' · ' + h(x.note) : ''}</small></span></div>`).join('')}` : ''}${c.tips?.length ? `<ul class="sm" style="margin:14px 0 0;padding-left:20px">${c.tips.map(t => `<li>${h(t)}</li>`).join('')}</ul>` : ''}<p class="mut sm" style="margin-top:12px">${tx('คำแนะนำจาก AI ปรับตามที่ร่างกายรู้สึกได้ ถ้าเจ็บให้หยุด')}</p>${mv.length ? `<button class="btn k w" style="margin-top:14px" data-act="runcoach">${tx('เริ่มชุดนี้')}</button><button class="btn w" style="margin-top:10px" data-act="savecoach">${tx('บันทึกเป็นรูทีน')}</button>` : ''}`);
}
function runCoach() {
  const c = of('coach').at(-1), mv = c?.plan?.moves || []; if (!mv.length) return; shut();
  start(mv.map(x => x.id), c.plan.name);
  L.ex.forEach((x, i) => { const p = mv[i], b = x.sets[0]; x.sets = Array.from({ length: p.sets }, (_, j) => ({ kg: p.kg ?? x.sets[j]?.kg ?? b?.kg ?? '', r: p.reps, ok: false })); }); keepL(); drawTrain();
}
function foodSum(d) {
  const f = foods(d), k = f.reduce((a, x) => a + (x.kcal || 0), 0), p = f.reduce((a, x) => a + (x.p || 0), 0), s = set(), pt = pTarget();
  const one = (v, u, t, l) => `<div><p class="mut sm">${l}</p><div class="big">${fx(v, 0)} <small>${u}</small></div>${t ? `<div class="bar"><i style="width:${Math.min(100, v / t * 100)}%"></i></div><p class="mut sm" style="margin-top:6px">${v >= t ? tx('ครบเป้าแล้ว') : `${tx('เหลือ')} ${fx(t - v, 0)} ${tx('จาก')} ${fx(t, 0)}`}</p>` : `<button class="link" data-act="settings">${tx('ตั้งเป้า')}</button>`}</div>`;
  return one(p, tx('กรัม'), pt, tx('โปรตีน')) + one(k, 'kcal', s.kcal, tx('พลังงาน'));
}
const weight = () => of('measure').filter(m => m.wt).at(-1)?.wt, pTarget = () => set().protein ?? (weight() ? Math.round(weight() * 1.6) : null);

/* ---------- train ---------- */
let L = LS.get('v1.live', null), restEnd = LS.get('v1.rest', 0), restLen = 90;
const keepL = () => { LS.set('v1.live', L); $('nav [data-go=train]').classList.toggle('live', !!L); };
// next weight: double progression on the last time. All sets at the top of the range (target + 2) → heavier; any set well short → same weight
const STEP = { barbell: 2.5, machine: 2.5, cable: 2.5, dumbbell: 1 };
function nextW(id) {
  const e = exOf(id), p = prev(id).filter(x => x.r); if (!e || e.card || !p.length) return null;
  const kg = Math.max(...p.map(x => x.kg || 0)), top = p.filter(x => (x.kg || 0) === kg), lo = Math.min(...top.map(x => x.r)), st = STEP[e.eq];
  if (!kg || !st) return lo >= e.reps + 2 ? { kg, r: lo + 1, up: 0, why: `${tx('ครั้งก่อนทำได้')} ${lo} ${tx('ครั้งทุกเซ็ต ลองเพิ่มเป็น')} ${lo + 1} ${tx('ครั้ง')}` } : { kg, r: Math.max(lo, e.reps), up: 0, why: `${tx('ลองทำให้ได้')} ${Math.max(lo + 1, e.reps)} ${tx('ครั้งทุกเซ็ต')}` };
  if (lo >= e.reps + 2) return { kg: +(kg + st).toFixed(1), r: e.reps, up: 1, why: `${tx('ครั้งก่อนทำ')} ${kg} ${tx('กก. ได้')} ${lo} ${tx('ครั้งทุกเซ็ต เพิ่มเป็น')} ${+(kg + st).toFixed(1)} ${tx('กก.')}` };
  if (lo < e.reps - 2) return { kg, r: e.reps, up: 0, why: `${tx('ใช้')} ${kg} ${tx('กก. เท่าเดิมจนทำได้')} ${e.reps} ${tx('ครั้งทุกเซ็ต')}` };
  return { kg, r: Math.min(lo + 1, e.reps + 2), up: 0, why: `${tx('ใช้')} ${kg} ${tx('กก. เท่าเดิม ลองเพิ่มอีก 1 ครั้งต่อเซ็ต ได้')} ${e.reps + 2} ${tx('ครั้งเมื่อไรค่อยเพิ่มน้ำหนัก')}` };
}
// heaviest set of each past session with this move, oldest first
let mn = 0;
const hist = id => of('session').filter(s => s.ex.some(x => x.e === id)).map(s => { const st = s.ex.find(x => x.e === id).sets; const b = st.reduce((a, x) => (x.kg || 0) > (a.kg || 0) || ((x.kg || 0) === (a.kg || 0) && x.r > a.r) ? x : a, st[0] || {}); return { at: s.at, kg: b.kg || 0, r: b.r || 0 }; });
const prev = id => { const s = of('session').filter(s => s.ex.some(x => x.e === id)).at(-1); return s?.ex.find(x => x.e === id).sets || []; };
const mk = id => { const p = prev(id), r = exOf(id).reps, n = nextW(id); return { e: id, sets: (exOf(id).card ? [0] : [0, 1, 2]).map(i => ({ kg: n?.up ? n.kg : p[i]?.kg ?? p.at(-1)?.kg ?? '', r: n ? n.r : p[i]?.r ?? r, ok: false })) }; };
function start(ids, name) { L = { id: uid(), at: Date.now(), name, ex: ids.map(mk) }; keepL(); go('train'); }
function drawTrain() {
  if (!L) {
    const rs = of('routine'); $('#train').innerHTML = `<h1>${tx('ฝึก')}</h1><button class="btn k w" style="margin-top:16px" data-act="preview">${tx('จัดท่าให้ตามเวลา')} ${set().mins} ${tx('นาที')}</button><button class="btn w" style="margin-top:10px" data-act="coach">${tx('ให้โค้ช AI จัดท่า')}</button><button class="btn w" style="margin-top:10px" data-act="blank">${tx('เริ่มแบบว่าง เลือกท่าเอง')}</button><h2 style="margin:28px 0 4px">${tx('รูทีนของฉัน')}</h2>${rs.length ? rs.map(r => `<div class="row"><span><b>${h(nameOf(r.name))}</b><small>${r.ex.map(i => exOf(i)?.th).filter(Boolean).join(', ')}</small></span><button class="btn l" data-run="${r.id}">${tx('เริ่ม')}</button><button class="ib" data-del="${r.id}" aria-label="${tx('ลบรูทีน')} ${h(nameOf(r.name))}">${ic('bin')}</button></div>`).join('') : `<p class="empty">${tx('ยังไม่มีรูทีน ฝึกเสร็จแล้วกดบันทึกเป็นรูทีนได้ในหน้าสรุป')}</p>`}<h2 style="margin:28px 0 4px">${tx('ครั้งล่าสุด')}</h2>${sesRows(of('session').slice(-5).reverse())}`; return;
  }
  $('#train').innerHTML = `<div class="top"><div><h1 id="clock">0:00</h1><p class="mut sm">${h(nameOf(L.name))}</p></div><button class="btn k" data-act="finish">${tx('จบการฝึก')}</button></div>
  ${L.ex.map((x, i) => { const e = exOf(x.e), p = prev(x.e); return `<div class="card" data-i="${i}"><div class="xh"><button class="nm" data-ex="${e.id}">${e.th}<small>${lang === 'en' ? EQ[e.eq] : e.en}</small></button><span class="tag ${isF(e.m) ? 'p' : ''}">${MUS[e.m][0]}</span><button class="ib" style="background:none" data-rm="${i}" aria-label="${tx('เอา')} ${e.th} ${tx('ออก')}">${ic('x')}</button></div>${(n => n ? `<p class="hint ${n.up ? 'up' : ''}">${n.up ? ic('up') : ''}${n.why}</p>` : '')(nextW(e.id))}
  <div class="sets"><div class="set h"><span>${lang === 'en' ? 'Set' : '\u0e40\u0e0b\u0e47\u0e15'}</span><span>${tx('ครั้งก่อน')}</span><span>${e.card ? tx('ระดับ') : EQ[e.eq] === EQ.body ? tx('เพิ่ม กก.') : tx('กก.')}</span><span>${e.card ? tx('นาที') : tx('ครั้ง')}</span><span></span></div>${x.sets.map((s, j) => `<div class="set ${s.ok ? 'done' : ''}" data-j="${j}"><span>${j + 1}</span>${p[j] ? `<button class="pv" data-pv="${j}" aria-label="${tx('ใช้ค่าครั้งก่อน')}">${p[j].kg || 0} × ${p[j].r}</button>` : '<span class="pv" style="line-height:46px">–</span>'}<input inputmode="decimal" data-f="kg" value="${h(s.kg)}" placeholder="0" aria-label="${tx('น้ำหนักเซ็ต')} ${j + 1}"><input inputmode="numeric" data-f="r" value="${h(s.r)}" aria-label="${tx('จำนวนครั้งเซ็ต')} ${j + 1}"><button class="tick" data-tick aria-pressed="${s.ok}" aria-label="${lang === 'en' ? 'Set ' + (j + 1) + ' done' : '\u0e40\u0e0b\u0e47\u0e15 ' + (j + 1) + ' \u0e40\u0e2a\u0e23\u0e47\u0e08'}">${ic('ok')}</button></div>`).join('')}</div><div style="display:flex;gap:8px"><button class="btn" style="flex:1;min-height:44px" data-more="${i}">${tx('เพิ่มเซ็ต')}</button>${x.sets.length > 1 ? `<button class="btn" style="min-height:44px" data-less="${i}">${tx('ลดเซ็ต')}</button>` : ''}</div></div>`; }).join('')}
  <button class="btn l w" style="margin-top:14px" data-act="add">${ic('plus')}${tx('เพิ่มท่า')}</button><button class="btn r w" style="margin:10px 0 60px;background:none" data-act="cancel">${tx('ยกเลิกการฝึกนี้')}</button>`; clock();
}
const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
function clock() {
  if (L && $('#clock')) { const s = Math.max(0, Math.floor((Date.now() - L.at) / 1000)); $('#clock').textContent = s >= 3600 ? `${Math.floor(s / 3600)}:${mmss(s % 3600).padStart(5, '0')}` : mmss(s); }
  const left = Math.ceil((restEnd - Date.now()) / 1000), r = $('#rest');
  if (left > 0 && L) { if (r.hidden) { r.hidden = false; r.innerHTML = `<i></i><b></b><button data-rest="15">+15</button><button data-rest="0">${tx('ข้าม')}</button>`; } r.querySelector('b').textContent = tx('พัก ') + mmss(left); r.querySelector('i').style.transform = `scaleX(${Math.min(1, left / restLen)})`; }
  else if (!r.hidden) { r.hidden = true; if (restEnd && L) { toast(tx('พักครบแล้ว เริ่มเซ็ตต่อไปได้')); navigator.vibrate?.(200); } restEnd = 0; LS.set('v1.rest', 0); }
}
setInterval(clock, 500);
function finish() {
  const ex = L.ex.map(x => ({ e: x.e, sets: x.sets.filter(s => s.ok).map(s => ({ kg: num(s.kg) || 0, r: num(s.r) || 0 })) })).filter(x => x.sets.length);
  if (!ex.length) return toast(tx('ยังไม่ได้ติ๊กเซ็ตไหนเลย ติ๊กเซ็ตที่ทำแล้วก่อนจบ'));
  const s = { id: L.id, kind: 'session', at: L.at, name: L.name, min: Math.max(1, Math.min(300, Math.round((Date.now() - L.at) / 60000))), ex };
  save(s); L = null; restEnd = 0; LS.set('v1.rest', 0); $('#rest').hidden = true; keepL(); go('home'); summary(s, true);
}
function summary(s, fresh) {
  const r = {}; s.ex.forEach(x => count(r, x.e, x.sets.length)); const p = {}; for (const m in r) p[m] = [VIO, Math.min(1, .35 + r[m] / 5)];
  const back = Object.keys(r).filter(m => MUS[m][3]).reduce((a, m) => a + (r[m] || 0), 0) >= Object.keys(r).filter(m => !MUS[m][3]).reduce((a, m) => a + (r[m] || 0), 0), vs = s.ex.reduce((a, x) => a + (isF(exOf(x.e)?.m) ? x.sets.length : 0), 0);
  sheet(fresh ? tx('ฝึกเสร็จแล้ว') : h(nameOf(s.name)), `<div class="mini" data-p='${JSON.stringify(p)}' data-back="${back ? 1 : 0}"></div><div class="meas" style="grid-template-columns:repeat(3,1fr);margin-bottom:12px"><div><small>${tx('เวลา')}</small><b>${s.min}</b> ${tx('นาที')}</div><div><small>${tx('เซ็ตทั้งหมด')}</small><b>${s.ex.reduce((a, x) => a + x.sets.length, 0)}</b></div><div><small>${tx('เซ็ตจุดเน้น')}</small><b>${fx(vs)}</b></div></div>
  ${s.ex.map(x => `<div class="row"><span><b>${exOf(x.e)?.th || ''}</b><small>${x.sets.map(q => `${exOf(x.e)?.card ? `${q.kg ? tx('ระดับ ') + q.kg + ' · ' : ''}${q.r} ${tx('นาที')}` : `${q.kg ? q.kg + tx(' กก. × ') : ''}${q.r}`}`).join(', ')}</small></span></div>`).join('')}
  <p class="mut sm" style="margin:12px 0">${tx('กล้ามเนื้อหลักของท่านับ 1 เซ็ต กล้ามเนื้อช่วยนับครึ่งเซ็ต ในแถบรายสัปดาห์')}</p><button class="btn k w" data-saver="${s.id}">${tx('บันทึกเป็นรูทีน')}</button><button class="btn r w" style="background:none;margin-top:6px" data-del="${s.id}">${tx('ลบการฝึกนี้')}</button>`);
}
const sesRows = a => a.length ? a.map(s => `<button class="row" data-ses="${s.id}"><span><b>${h(nameOf(s.name))}</b><small>${dstr(s.at, { weekday: 'short', day: 'numeric', month: 'short' })} · ${s.min} ${tx('นาที ·')} ${s.ex.reduce((q, x) => q + x.sets.length, 0)} ${tx('เซ็ต')}</small></span></button>`).join('') : `<p class="empty">${tx('ยังไม่มีการฝึกที่บันทึกไว้')}</p>`;

/* ---------- moves ---------- */
let q = '', fm = 'v', fe = '', pickFn = null;
function listHTML() {
  const t = q.trim().toLowerCase(), r = EX.filter(x => (!t || (x.th + x.en + x.thai + MUS[x.m][0] + EQ[x.eq]).toLowerCase().includes(t)) && (t || fm === 'all' || (fm === 'card' ? x.card : fm === 'post' ? x.post : fm === 'v' ? isF(x.m) && !x.post : x.m === fm || x.sub.includes(fm))) && (!fe || x.eq === fe));
  const rec = !t && !pickFn && !L ? recentEx() : [];
  const row = x => `<div class="row">${musPic(x)}<button data-ex="${x.id}" style="flex:1;text-align:left"><b>${x.th}</b><small>${sub(x)}${EQ[x.eq]}</small></button><span class="tag ${isF(x.m) && !x.card ? 'p' : ''}" style="flex:none">${x.card ? tx('คาร์ดิโอ') : MUS[x.m][0]}</span>${pickFn || L ? `<button class="ib" data-pick="${x.id}" aria-label="${tx('เพิ่ม')} ${x.th}">${ic('plus')}</button>` : ''}</div>`;
  return (rec.length ? `<h2 style="margin:18px 0 0;font-size:17px">${tx('ใช้ล่าสุด')}</h2>${rec.map(row).join('')}<h2 style="margin:22px 0 0;font-size:17px">${tx('ท่าทั้งหมด')}</h2>` : '') + (r.length ? r.map(row).join('') : `<p class="empty">${tx('ไม่พบท่าที่ตรงกัน ลองล้างตัวกรองหรือค้นด้วยชื่ออังกฤษ')}</p>`);
}
// the moves trained last, newest first, at most 5
const recentEx = () => { const seen = []; for (const s of of('session').slice().reverse()) for (const x of s.ex || []) if (!seen.includes(x.e) && exOf(x.e)) seen.push(x.e); return seen.slice(0, 5).map(exOf); };
// a small flat body, front or back, with the main muscle in full colour and the helpers pale
const MAP = { f: { side: [['e', 8.4, 14, 2.6, 3]], front: [['e', 10.6, 14.6, 1.8, 2.6]], upchest: [['p', [[12, 13.4], [19.6, 13.4], [19.6, 16.4], [12.6, 16.4]]]], chest: [['e', 15.6, 18.4, 3.9, 2.8]], biceps: [['e', 7.1, 19.6, 1.6, 3.4]], forearm: [['e', 6.1, 29, 1.5, 4]], abs: [['p', [[17.4, 21], [20, 21], [20, 31], [17.4, 31]]]], obl: [['e', 14.6, 26, 1.6, 3.8]], quads: [['e', 16.3, 40.5, 3, 6.5]], calves: [['e', 16, 50, 1.9, 3.5]] },
  b: { side: [['e', 8.4, 14, 2.6, 3]], rear: [['e', 10, 14, 2, 2.4]], upback: [['p', [[15, 11], [20, 11], [20, 22], [18, 22], [13, 15]]]], lats: [['p', [[12.2, 16.5], [18, 20.5], [17.2, 29], [13.6, 27]]]], triceps: [['e', 7.1, 19.6, 1.6, 3.4]], forearm: [['e', 6.1, 29, 1.5, 4]], lowback: [['p', [[17.4, 24], [20, 24], [20, 31], [17.4, 31]]]], glutes: [['e', 16.5, 35.6, 3.5, 3]], hams: [['e', 16.3, 42.6, 2.8, 5.5]], calves: [['e', 16.2, 49.6, 2.3, 3.8]] } };
const BODY = '<circle cx="20" cy="6" r="4.2"/><rect x="18" y="9" width="4" height="3.5"/><path d="M9 12.5h22l-2 9-2 9 1 3H12l1-3-2-9z"/><rect x="5" y="13" width="4" height="12" rx="2"/><rect x="31" y="13" width="4" height="12" rx="2"/><rect x="4.3" y="24.5" width="3.8" height="11" rx="1.9"/><rect x="31.9" y="24.5" width="3.8" height="11" rx="1.9"/><rect x="12.5" y="33" width="7" height="21" rx="3"/><rect x="20.5" y="33" width="7" height="21" rx="3"/>';
function musPic(x) {
  const v = MUS[x.m][3] ? 'b' : 'f', shp = (m, o) => (MAP[v][m] || []).map(([k, ...a]) => [a, k === 'e' ? [40 - a[0], ...a.slice(1)] : null, k]).map(([a, b, k]) => k === 'e' ? [a, b].map(([cx, cy, rx, ry]) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" opacity="${o}"/>`).join('') : [a[0], a[0].map(([px, py]) => [40 - px, py])].map(q => `<polygon points="${q.join(' ')}" opacity="${o}"/>`).join('')).join('');
  return `<svg viewBox="0 0 40 56" width="46" height="60" aria-hidden="true" style="flex:none;margin-right:12px;padding:5px 6px;background:var(--soft);border-radius:14px;box-sizing:content-box"><g fill="var(--lav)">${BODY}</g><g fill="var(--vio)">${x.sub.map(m => shp(m, .45)).join('')}${shp(x.m, 1)}</g></svg>`;
}
const filt = () => `<input type="search" class="q" value="${h(q)}" placeholder="${tx('ค้นชื่อท่า กล้ามเนื้อ หรืออุปกรณ์')}" aria-label="${tx('ค้นหาท่า')}" style="background:var(--card);margin-top:14px"><div class="chips">${[['v', tx('จุดเน้น')], ['post', tx('ไหล่ตรง')], ['all', tx('ทั้งหมด')], ['card', tx('คาร์ดิโอ')], ...Object.keys(MUS).map(m => [m, MUS[m][0]])].map(([k, t]) => `<button data-fm="${k}" aria-pressed="${fm === k}">${t}</button>`).join('')}</div><div class="chips" style="margin-top:2px">${[['', tx('ทุกอุปกรณ์')], ...Object.entries(EQ)].map(([k, t]) => `<button data-fe="${k}" aria-pressed="${fe === k}">${t}</button>`).join('')}</div>`;
const drawMoves = () => { $('#moves').innerHTML = `<h1>${tx('คลังท่า')}</h1><div class="lib">${filt()}<div class="res">${listHTML()}</div></div>`; };
const relib = () => $$('.lib').forEach(l => { const x = l.querySelectorAll('.chips')[0]?.scrollLeft; l.innerHTML = filt() + `<div class="res">${listHTML()}</div>`; l.querySelectorAll('.chips')[0].scrollLeft = x; });
function exSheet(id) {
  const x = exOf(id), p = { [x.m]: [VIO, 1] }; x.sub.forEach(m => p[m] = [VIO, .4]); const pr = prev(id), low = ['quads', 'hams', 'glutes', 'calves'].includes(x.m);
  sheet(x.th, `<div class="mini" data-p='${JSON.stringify(p)}' data-back="${MUS[x.m][3]}" data-crop="${low ? 'full' : 'top'}"></div><p class="mut">${sub(x)}${EQ[x.eq]}</p><p style="margin-top:8px">${x.card ? `<b>${tx('คาร์ดิโอ')}</b> · ${MUS[x.m][0]} ${tx('· ไม่นับเป็นเซ็ตกล้ามเนื้อ')}` : `<b>${MUS[x.m][0]}</b> ${MUS[x.m][4]}`}</p>${x.sub.length ? `<p class="mut sm" style="margin-top:4px">${tx('ช่วยด้วย:')} ${x.sub.map(m => MUS[m][0]).join(', ')}</p>` : ''}<ol>${x.how.map(t => `<li>${t}</li>`).join('')}</ol>${(hs => hs.length && !x.card ? `<h2 style="margin:18px 0 8px;font-size:17px">${tx('น้ำหนักที่เคยยก')}</h2><div class="hbars">${(mn = Math.min(...hs.slice(-8).map(z => z.kg)), hs.slice(-8)).map(q => `<div><i style="height:${(mx => mx > mn ? 25 + 65 * (q.kg - mn) / (mx - mn) : 60)(Math.max(...hs.map(z => z.kg)))}%"></i><b>${q.kg || '–'}</b><span>${dstr(q.at, { day: 'numeric', month: 'short' })}</span></div>`).join('')}</div><p class="mut sm" style="margin:8px 0 4px">${tx('สูงสุด')} ${Math.max(...hs.map(z => z.kg))} ${tx('กก. · ครั้งก่อน')} ${pr.map(s => `${s.kg || 0} × ${s.r}`).join(', ')}</p>${(n => n ? `<p class="hint ${n.up ? 'up' : ''}" style="margin-bottom:14px">${n.up ? ic('up') : ''}${n.why}</p>` : '')(nextW(id))}` : pr.length ? `<p class="mut" style="margin-bottom:14px">${tx('ครั้งก่อน')} ${pr.map(s => `${s.kg || 0} × ${s.r}`).join(', ')}</p>` : '')(hist(id))}<button class="btn k w" data-pick="${id}">${L ? tx('เพิ่มในการฝึกนี้') : tx('เริ่มฝึกด้วยท่านี้')}</button>`);
}

/* ---------- shape ---------- */
function drawShape() {
  const ms = of('measure'), m = ms.at(-1), f = ms[0], r = ratio(m), g = goalOf(), [an, bn] = byName(), w = setsBy(+monday());
  const d = k => { if (!m || m === f || m[k] == null || f[k] == null) return ''; const v = m[k] - f[k]; return `<small>${v > 0 ? '+' : ''}${fx(v)} ${tx('จากครั้งแรก')}</small>`; };
  $('#shape').innerHTML = `<div class="top"><h1>${tx('รูปร่าง')}</h1><button class="btn k" data-act="measure">${tx('วัดตัว')}</button></div>
  <button class="row" data-act="choose" style="border:0;margin-top:6px"><span><b>${tx('เป้าหมาย:')} ${G().name}</b><small>${G().desc}</small></span><span class="btn l" style="flex:none;min-height:44px">${tx('เปลี่ยน')}</span></button>
  <div class="bodybox"><div class="stage" id="s-shape"></div><button class="ib turn" data-act="turn" aria-label="${tx('หมุนดูอีกด้าน')}">${ic('turn')}</button><div class="lg"><i></i>${tx('ฝึกแล้วสัปดาห์นี้')}<br><i class="p"></i>${tx('ควรฝึกเพิ่ม')}</div></div>
  ${m ? `<div class="meas">${[['sh', tx('ไหล่')], ['ch', tx('อก')], ['wa', tx('เอว')], ['hi', tx('สะโพก')]].map(([k, t]) => `<div><small>${t}</small><b>${fx(m[k])}</b>${d(k)}</div>`).join('')}</div><p class="mut sm" style="margin-top:6px">${tx('หน่วยเป็นนิ้ว วัดเมื่อ')} ${dstr(m.at, { day: 'numeric', month: 'long' })}</p>` : `<p class="empty">${tx('ยังไม่มีค่าวัดตัว วัดครั้งแรกไว้เป็นจุดเริ่มต้น แล้ววัดซ้ำทุก 4 สัปดาห์')}</p>`}
  <h2 style="margin-top:28px">${an} ÷ ${bn} ${r ? r.toFixed(2) : ''}</h2><p class="mut sm">${G().why}</p>
  <svg id="chart" width="100%" height="170" role="img" aria-label="${tx('กราฟ')}${an}${tx('ต่อ')}${bn}"></svg>
  <label class="morph" style="grid-template-columns:auto 1fr 3em"><span>${tx('เป้า')}</span><input type="range" id="goal" min="${Math.round(Math.min(g, G().def) * 92)}" max="${Math.round(Math.max(g, G().def) * 115)}" value="${Math.round(g * 100)}" aria-label="${tx('เป้าหมาย')}${an}${tx('ต่อ')}${bn}"><b id="gv">${g.toFixed(2)}</b></label><p class="mut sm" id="gt"></p>
  <h2 style="margin:28px 0 6px">${tx('กล้ามเนื้อทั้งหมดสัปดาห์นี้')}</h2>${Object.keys(MUS).map(k => bar(k, w[k] || 0)).join('')}
  ${ms.length ? `<h2 style="margin:28px 0 2px">${tx('ค่าที่วัดไว้')}</h2>${ms.slice().reverse().map(x => `<div class="row"><span><b>${dstr(x.at, { day: 'numeric', month: 'short', year: '2-digit' })}</b><small>${tx('ไหล่')} ${fx(x.sh)} ${tx('อก')} ${fx(x.ch)} ${tx('เอว')} ${fx(x.wa)} ${tx('สะโพก')} ${fx(x.hi)}${x.wt ? ` ${tx('น้ำหนัก')} ${fx(x.wt)} ${tx('กก.')}` : ''}</small></span><button class="ib" data-del="${x.id}" aria-label="${tx('ลบค่าวัด')}">${ic('bin')}</button></div>`).join('')}` : ''}`;
  goalText(); chart();
}
function goalText() { const m = last(), g = +$('#goal').value / 100, [a, b] = G().by, [an, bn] = byName(); $('#gv').textContent = g.toFixed(2); $('#gt').textContent = lang === 'en' ? (ratio(m) ? `Keeping ${bn.toLowerCase()} the same, ${an.toLowerCase()} would need to be ${fx(g * m[b])} in${g * m[b] > m[a] ? `, ${fx(g * m[b] - m[a])} in more than now` : ', which you have reached'}. You choose this target; it is not a medical or official standard.` : 'You choose this target; it is not a medical or official standard.') : ratio(m) ? `ถ้า${bn}เท่าเดิม ${an}ต้องได้ ${fx(g * m[b])} นิ้ว${g * m[b] > m[a] ? ` เพิ่มอีก ${fx(g * m[b] - m[a])} นิ้ว` : ' ซึ่งถึงแล้ว'} เป้านี้ตั้งเองได้ ไม่ใช่เกณฑ์มาตรฐาน` : 'เป้านี้ตั้งเองได้ ไม่ใช่เกณฑ์มาตรฐาน'; }
function chart() {
  const s = $('#chart'); if (!s) return; const W = s.clientWidth, H = 170, p = of('measure').filter(ratio), g = +$('#goal').value / 100; if (!W) return;
  const vals = [...p.map(ratio), g], lo = Math.min(...vals) - .02, hi = Math.max(...vals) + .02, y = v => 24 + (hi - v) / (hi - lo) * (H - 56), t0 = p[0]?.at, t1 = p.at(-1)?.at, x = t => p.length < 2 ? 22 : 22 + (t - t0) / Math.max(1, t1 - t0) * (W - 60);
  s.innerHTML = `<line x1="0" x2="${W}" y1="${y(g)}" y2="${y(g)}" stroke="var(--pink)" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round"/><text x="${W}" y="${y(g) - 8}" text-anchor="end" font-size="14" font-weight="600" fill="var(--pink)">${tx('เป้า')} ${g.toFixed(2)}</text>${p.length > 1 ? `<polyline points="${p.map(m => x(m.at) + ',' + y(ratio(m))).join(' ')}" fill="none" stroke="var(--vio)" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>` : ''}${p.map((m, i) => `<circle cx="${x(m.at)}" cy="${y(ratio(m))}" r="6" fill="var(--vio)"/>${i === 0 || i === p.length - 1 ? `<text x="${x(m.at)}" y="${y(ratio(m)) + 24}" text-anchor="middle" font-size="14" font-weight="600" fill="var(--ink)">${ratio(m).toFixed(2)}</text>` : ''}`).join('')}${p.length === 1 ? `<text x="54" y="${y(ratio(p[0])) + 5}" font-size="14" fill="var(--mut)">${tx('จุดเริ่มต้น')} ${dstr(t0)}</text>` : ''}`;
}
const ro = new ResizeObserver(chart); ro.observe($('#shape'));
const fld = (k, l, a = '') => `<label class="f">${l}<input data-d="${k}" value="${h(D[k])}" ${a || 'inputmode="decimal"'}></label>`;
let D = LS.get('v1.draft', {});
const measureSheet = () => sheet(tx('วัดตัว'), `<p class="mut sm">${tx('วัดหน่วยนิ้ว ช่วงเวลาเดิมของวัน ก่อนออกกำลังกาย และไม่รัดสายแน่น')}</p><div class="g2">${fld('sh', tx('ไหล่รอบวง'))}${fld('ch', tx('อก'))}${fld('wa', tx('เอว'))}${fld('hi', tx('สะโพกจุดกว้างสุด'))}${fld('wt', tx('น้ำหนัก กก.'))}</div><p class="err sm" id="er"></p><button class="btn k w" data-act="saveM">${tx('บันทึกค่าวัด')}</button>`);
function musSheet(m) { const p = { [m]: [VIO, 1] }, w = setsBy(+monday())[m] || 0; sheet(MUS[m][0], `<div class="mini" data-p='${JSON.stringify(p)}' data-back="${MUS[m][3]}" data-crop="${['quads', 'hams', 'glutes', 'calves'].includes(m) ? 'full' : 'top'}"></div><p>${MUS[m][4]}</p><div class="top" style="margin:16px 0"><span>${tx('เป้าต่อสัปดาห์')}<br><span class="mut sm">${tx('ทำแล้ว')} ${fx(w)} ${tx('เซ็ต')}</span></span><span class="top"><button class="ib" data-tg="${m},-1" aria-label="${tx('ลดเป้า')}">–</button><b style="font-size:24px;min-width:1.6em;text-align:center" id="tgv">${tgt(m)}</b><button class="ib" data-tg="${m},1" aria-label="${tx('เพิ่มเป้า')}">+</button></span></div><h2 style="margin-top:20px">${tx('ท่าที่ใช้ฝึก')}</h2>${EX.filter(x => x.m === m).map(x => `<button class="row" data-ex="${x.id}"><span><b>${x.th}</b><small>${sub(x)}${EQ[x.eq]}</small></span></button>`).join('')}`); }

/* ---------- food ---------- */
let fday = 0, sample = null, canPic = false;
(async () => { try { sample = await window.appHost?.use?.('sample'); canPic = !!sample && !!(await sample.limits()).images; if (tab === 'food' && !typing()) drawFood(); } catch { } })();
function drawFood() {
  const d = addD(day0(), fday), f = foods(d), w = weight(), ht = set().height, b = w && ht ? w / (ht / 100) ** 2 : null;
  $('#food').innerHTML = `<div class="top"><h1>${tx('อาหาร')}</h1><div class="top"><button class="btn" style="min-height:44px;padding:0 14px" data-fd="-1" aria-label="${tx('วันก่อนหน้า')}">‹</button><b>${fday === 0 ? tx('วันนี้') : dstr(d)}</b><button class="btn" style="min-height:44px;padding:0 14px" data-fd="1" ${fday === 0 ? 'disabled' : ''} aria-label="${tx('วันถัดไป')}">›</button></div></div><div class="card two" style="border-radius:30px;padding:20px">${foodSum(d)}</div>
  <div class="fbtn">${canPic || gkey ? `<label class="btn k" style="cursor:pointer">${ic('cam')}${tx('ถ่ายรูปอาหาร')}<input type="file" accept="image/*" id="pic" hidden></label><label class="btn l" style="cursor:pointer">${ic('scan')}${tx('สแกนฉลาก')}<input type="file" accept="image/*" id="lab" hidden></label>` : WEB ? `<button class="btn k" data-act="aisetup">${ic('cam')}${tx('ถ่ายรูปอาหาร')}</button>` : ''}<button class="btn l" data-act="food">${ic('plus')}${tx('ใส่เอง')}</button></div>
  <input type="search" class="q" id="fq" value="${h(fq)}" placeholder="${tx('ค้นหาอาหาร เช่น ไข่ต้ม')}" aria-label="${tx('ค้นหาอาหาร')}" style="background:var(--card);margin-top:16px"><div id="fres">${foodFind()}</div>
  <h2 style="margin:28px 0 2px">${tx('ที่กินไป')}</h2>${f.length ? f.map(x => `<div class="row"><span><b>${h(x.name)}</b><small>${tx('โปรตีน')} ${fx(x.p || 0, 0)} ${tx('กรัม ·')} ${fx(x.kcal || 0, 0)} kcal</small></span><button class="ib" data-del="${x.id}" aria-label="${tx('ลบ')} ${h(x.name)}">${ic('bin')}</button></div>`).join('') : `<p class="empty">${tx('ยังไม่ได้บันทึก เริ่มจากมื้อที่มีโปรตีนก่อนก็ได้')}</p>`}
  <h2 style="margin-top:28px">BMI ${b ? b.toFixed(1) : ''}</h2><p class="mut sm">${b ? `${tx('จากส่วนสูง')} ${fx(ht)} ${tx('ซม. น้ำหนัก')} ${fx(w)} ${tx('กก. BMI แยกกล้ามเนื้อกับไขมันไม่ได้ ตอนปั้นหุ่นให้ดูค่าวัดตัวเป็นหลัก')}` : tx('ใส่ส่วนสูงในตั้งค่า และน้ำหนักในหน้าวัดตัว เพื่อคำนวณ')}</p>`;
}
// foods to add in one tap: what was eaten before (newest first) and a list of common foods. With no search, the last 5 eaten
let fq = '';
const fkey = n => n.trim().toLowerCase();
function foodPool() { const seen = new Set(), a = []; for (const f of of('food').slice().reverse()) { const k = fkey(f.name); if (!seen.has(k)) { seen.add(k); a.push({ name: f.name, p: f.p || 0, kcal: f.kcal || 0, mine: 1 }); } } return a; }
function foodFind() {
  const t = fkey(fq), mine = foodPool(), list = t ? [...mine, ...FOODS.map(([th, en, p, kcal]) => ({ name: lang === 'en' ? en : th, alt: th + ' ' + en, p, kcal }))].filter(x => fkey(x.name + ' ' + (x.alt || '')).includes(t)).filter((x, i, a) => a.findIndex(y => fkey(y.name) === fkey(x.name)) === i).slice(0, 8) : mine.slice(0, 5);
  if (!list.length) return t ? `<p class="empty">${tx('ไม่พบอาหารนี้ ลองกดใส่เองแล้วให้ AI คำนวณจากชื่อ')}</p>` : '';
  FF = list; return `${t ? '' : `<h2 style="margin:22px 0 0;font-size:17px">${tx('เคยกิน')}</h2>`}${list.map((x, i) => `<div class="row"><span><b>${h(x.name)}</b><small>${tx('โปรตีน')} ${fx(x.p, 0)} ${tx('กรัม ·')} ${fx(x.kcal, 0)} kcal${x.mine ? '' : tx(' · ค่าประมาณ')}</small></span><button class="ib" data-qf="${i}" aria-label="${tx('เพิ่ม')} ${h(x.name)}">${ic('plus')}</button></div>`).join('')}`;
}
let FF = [];
const foodSheet = (note = '') => sheet(tx('บันทึกอาหาร'), `${note ? `<p class="mut sm">${h(note)}</p>` : ''}<div style="margin-top:12px">${fld('fn', tx('ชื่ออาหาร'), 'maxlength="80"')}</div>${sample || WEB ? `<button class="btn l w" style="margin-top:12px" data-act="guess">${tx('ให้ AI คำนวณจากชื่อ')}</button>` : ''}<div class="g2">${fld('fp', tx('โปรตีน กรัม'))}${fld('fk', tx('พลังงาน kcal'))}</div><p class="err sm" id="er"></p><button class="btn k w" data-act="saveF">${tx('บันทึกอาหาร')}</button>`);
/* AI: the host's own helper where there is one; on the owner's website, Google Gemini with a key kept on this device only */
let gkey = LS.get('v1.gkey', ''), gmodels = LS.get('v1.gmodels', []);
const hasAI = () => !!sample || !!gkey, GAPI = 'https://generativelanguage.googleapis.com/v1beta/';
const aiErr = (code, st) => Object.assign(new Error(code), { code, st });
async function gfetch(path, body, key = gkey, ms = 30000) {
  let r; try { r = await fetch(GAPI + path, { method: body ? 'POST' : 'GET', headers: { 'x-goog-api-key': key, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body && JSON.stringify(body), signal: AbortSignal.timeout?.(ms) }); } catch (e) { throw aiErr(e?.name === 'TimeoutError' || e?.name === 'AbortError' ? 'slow' : 'offline'); }
  if (r.ok) return r.json(); const j = await r.json().catch(() => ({})), m = JSON.stringify(j.error || '');
  throw aiErr(r.status === 429 ? 'rate_limited' : /API_KEY|API key|PERMISSION|UNAUTH/i.test(m) || r.status === 401 || r.status === 403 ? 'bad_key' : 'failed', r.status);
}
// newest stable Flash models first, taken from Google's own list so the app keeps working when models change
async function gfind(key) {
  const j = await gfetch('models?pageSize=1000', null, key), v = n => parseFloat(/gemini-([\d.]+)/.exec(n)[1]);
  const a = (j.models || []).filter(m => /^models\/gemini-[\d.]+-flash(-lite)?$/.test(m.name) && m.supportedGenerationMethods?.includes('generateContent')).map(m => m.name.slice(7));
  return a.sort((x, y) => v(y) - v(x) || x.length - y.length).slice(0, 5);
}
async function askAI(prompt, blob) {
  if (sample) return sample.json(prompt, blob ? { images: [blob] } : {});
  if (!gmodels.length) { gmodels = await gfind(gkey); LS.set('v1.gmodels', gmodels); }
  const parts = [{ text: prompt }]; if (blob) parts.push({ inline_data: { mime_type: 'image/jpeg', data: await new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result.split(',')[1]); f.onerror = no; f.readAsDataURL(blob); }) } });
  const think = m => /gemini-2\./.test(m) ? { thinkingBudget: 0 } : { thinkingLevel: 'low' }, t1 = Date.now();
  let err = aiErr('failed'); for (const m of gmodels) {
    if (Date.now() - t1 > 50000) break;
    for (const th of [think(m), null]) {
      try { const j = await gfetch(`models/${m}:generateContent`, { contents: [{ role: 'user', parts }], generationConfig: { responseMimeType: 'application/json', ...(th ? { thinkingConfig: th } : {}) } }), t0 = (j.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join(''), o = JSON.parse(t0.replace(/^```(json)?|```$/g, '').trim()); return Array.isArray(o) ? o[0] : o; }
      catch (e) { err = e; if (e.code === 'bad_key' || e.code === 'offline') throw e; if (e.st === 400 && th) continue; if (e.st === 404) { gmodels = gmodels.filter(x => x !== m); LS.set('v1.gmodels', gmodels); } break; }
    }
  } throw err;
}
const promptFor = n => (lang === 'en' ? 'Estimate protein and energy for this food, using a usual single serving if no amount is given. Reply with JSON only, in the form {"protein_g":number,"kcal":number,"assumption":"portion you assumed, short, in English"}. The food: ' : 'ประเมินโปรตีนและพลังงานของอาหารนี้ ถ้าไม่บอกปริมาณให้คิดหนึ่งที่ปกติ ตอบเป็น JSON เท่านั้น รูปแบบ {"protein_g":ตัวเลข,"kcal":ตัวเลข,"assumption":"ปริมาณที่สมมติ ภาษาไทยสั้นๆ"} อาหารคือ: ') + JSON.stringify(n);
const whyAI = e => e?.code === 'slow' ? tx('AI ตอบช้าเกินไป ลองใหม่อีกครั้งหรือใส่เอง') : e?.code === 'rate_limited' ? tx('ใช้ AI ครบโควตาแล้ว รอสักพักหรือใส่เอง') : e?.code === 'bad_key' ? tx('Google ไม่รับคีย์นี้ ตรวจคีย์ในตั้งค่า') : e?.code === 'offline' ? tx('ติดต่อ AI ไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่') : tx('AI คำนวณไม่สำเร็จ ลองใหม่หรือใส่เอง');
const aiSheet = () => sheet(tx('เปิดใช้ AI อาหาร'), `<p>${tx('เว็บนี้ใช้ AI ของ Google ผ่านคีย์ฟรีของคุณเอง ทำครั้งเดียว')}</p><ol><li>${tx('เปิด')} <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener" style="color:var(--vio);font-weight:600">aistudio.google.com/apikey</a> ${tx('แล้วเข้าด้วยบัญชี Google')}</li><li>${tx('กด Create API key แล้วคัดลอกคีย์')}</li><li>${tx('กลับมาวางในช่องนี้')}</li></ol><label class="f">${tx('คีย์ Gemini')}<input type="password" id="gk" autocomplete="off" autocapitalize="off" spellcheck="false" value="${h(gkey)}"></label><p class="err sm" id="er" style="margin:8px 0"></p><button class="btn k w" data-act="savekey">${tx('ตรวจและบันทึกคีย์')}</button>${gkey ? `<button class="btn r w" style="background:none;margin-top:6px" data-act="dropkey">${tx('ลบคีย์ออกจากเครื่องนี้')}</button>` : ''}<p class="mut sm" style="margin-top:14px">${tx('คีย์เก็บในเครื่องนี้เท่านั้น ไม่อยู่ในไฟล์สำรอง อย่าส่งคีย์ให้ใคร และไม่ต้องผูกบัตร ในแบบฟรี Google อาจใช้รูปและข้อความที่ส่งไปปรับปรุงบริการ จึงควรถ่ายเฉพาะอาหาร')}</p>`);
async function saveKey() {
  const k = $('#gk').value.trim(), b = $('[data-act=savekey]'); if (!k) return $('#er').textContent = tx('วางคีย์ก่อน'); b.disabled = true; $('#er').textContent = '';
  try { const m = await gfind(k); if (!m.length) throw aiErr('failed'); gkey = k; gmodels = m; LS.set('v1.gkey', k); LS.set('v1.gmodels', m); shut(); draw(); toast(tx('เปิดใช้ AI อาหารแล้ว')); }
  catch (e) { if ($('#er')) $('#er').textContent = whyAI(e); b.disabled = false; }
}
async function guess() {
  const n = (D.fn || '').trim(); if (!n) return $('#er').textContent = tx('พิมพ์ชื่ออาหารและปริมาณก่อน เช่น ข้าวมันไก่ 1 จาน'); if (!hasAI()) return aiSheet();
  const b = $('[data-act=guess]'); b.disabled = true; b.textContent = tx('กำลังคำนวณ'); $('#er').textContent = '';
  try { const r = await askAI(promptFor(n)); if (num(r?.protein_g) == null && num(r?.kcal) == null) throw 0; if (!$('#er')) return; D = { ...D, fp: num(r.protein_g) ?? '', fk: num(r.kcal) ?? '' }; foodSheet(`${tx('ตัวเลขประเมินโดย AI อาจคลาดเคลื่อน แก้ได้ก่อนบันทึก')} ${r.assumption ? tx('คิดจาก: ') + r.assumption : ''}`); }
  catch (e) { if (!$('#er')) return; $('#er').textContent = whyAI(e); b.disabled = false; b.textContent = tx('ให้ AI คำนวณจากชื่อ'); }
}
// a package label: name, one serving's protein and energy from the nutrition panel
const LABEL = () => 'This photo shows a food package or its nutrition information panel. Read the panel and reply with JSON only: {"name":"product name, short, in ' + (lang === 'en' ? 'English' : 'Thai') + '","protein_g":number per serving,"kcal":number per serving,"assumption":"serving size from the label, short, in ' + (lang === 'en' ? 'English' : 'Thai') + '"}. If energy is given only in kJ, divide by 4.184. If there is no nutrition panel, estimate from the product and say so in assumption. If no food is shown, reply {"name":""}.';
// a photo: shrink it, ask the AI, and show the seconds so a wait is never silent. Closing or typing by hand drops a late answer
let scanId = 0;
async function scan(file, label = false) {
  const id = ++scanId, t0 = Date.now(), live = () => id === scanId && dlg.open && $('#scs');
  sheet(tx('กำลังดูรูป'), `<p class="mut" style="padding:20px 0 6px">${tx('กำลังประเมินอาหารในรูป รอสักครู่')} <span id="scs" style="font-variant-numeric:tabular-nums"></span></p><p class="mut sm" style="margin-bottom:18px">${tx('ปกติใช้เวลา 5–20 วินาที')}</p><button class="btn w" data-act="food">${tx('ใส่เองแทน')}</button>`);
  const tk = setInterval(() => { if (!live()) return clearInterval(tk); $('#scs').textContent = Math.round((Date.now() - t0) / 1000) + tx(' วินาที'); }, 1000);
  try {
    let src; try { src = await createImageBitmap(file); } catch { const u = URL.createObjectURL(file), im = new Image(); im.src = u; await im.decode(); src = im; setTimeout(() => URL.revokeObjectURL(u), 1000); }
    const w = src.width, hh = src.height, k = Math.min(1, 800 / Math.max(w, hh)), c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(hh * k); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); src.close?.();
    const blob = await new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(aiErr('failed')), 'image/jpeg', .8));
    const r = label ? await askAI(LABEL(), blob) : await askAI(lang === 'en' ? 'Estimate the food in this photo for the whole plate. Reply with JSON only, in the form {"name":"short food name in English","protein_g":number,"kcal":number,"assumption":"portion you assumed, short, in English"}. If it is not food, leave name empty.' : 'ประเมินอาหารในรูปนี้รวมทั้งจาน ตอบเป็น JSON เท่านั้น รูปแบบ {"name":"ชื่ออาหารภาษาไทยสั้นๆ","protein_g":ตัวเลข,"kcal":ตัวเลข,"assumption":"ปริมาณที่สมมติ ภาษาไทยสั้นๆ"} ถ้าไม่ใช่อาหารให้ name เป็นข้อความว่าง', blob);
    if (!live()) return;
    if (!r?.name) { D = { ...D, fn: '', fp: '', fk: '' }; return foodSheet(tx('ไม่เห็นอาหารในรูป ลองถ่ายใหม่ให้เห็นทั้งจาน หรือใส่เอง')); }
    D = { ...D, fn: String(r.name).slice(0, 80), fp: num(r.protein_g) ?? '', fk: num(r.kcal) ?? '' }; foodSheet(`${label ? tx('ตัวเลขจากฉลาก ตรวจให้ตรงกับที่กินก่อนบันทึก') : tx('ตัวเลขประเมินจากรูป อาจคลาดเคลื่อน แก้ได้ก่อนบันทึก')} ${r.assumption ? tx('คิดจาก: ') + r.assumption : ''}`);
  } catch (e) { if (live()) foodSheet(whyAI(e)); } finally { clearInterval(tk); }
}

/* ---------- sheets, toast, moves between screens ---------- */
const dlg = $('#dlg');
function sheet(t, html) { dlg.innerHTML = `<div class="sh"><div class="top"><h2>${t}</h2><button class="ib" data-act="close" aria-label="${tx('ปิด')}">${ic('x')}</button></div>${html}</div>`; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; mount(); }
const shut = () => dlg.open && dlg.close(); dlg.addEventListener('close', () => { if (body && dlg.contains(body.canvas)) body.canvas.remove(); gstop(); dlg.innerHTML = ''; pickFn = null; mount(); });
dlg.addEventListener('click', e => { if (e.target === dlg) shut(); });
let tt; function toast(t, undo) { const x = $('#toast'); (dlg.open ? dlg : document.body).append(x); x.innerHTML = `<span>${h(t)}</span>${undo ? `<button>${tx('เลิกทำ')}</button>` : '<span style="width:2px"></span>'}`; x.hidden = false; if (undo) x.querySelector('button').onclick = () => { undo(); x.hidden = true; draw(); }; clearTimeout(tt); tt = setTimeout(() => { x.hidden = true; document.body.append(x); }, undo ? 6000 : 3200); }
dlg.addEventListener('close', () => document.body.append($('#toast')));
const TABS = ['home', 'train', 'moves', 'shape', 'food'];
function go(t) { if (!TABS.includes(t)) t = 'home'; const ch = t !== tab; tab = t; if (location.hash.slice(1) !== t) history.replaceState(null, '', '#' + t); shut(); draw(); if (ch) { scrollTo(0, 0); if (!matchMedia('(prefers-reduced-motion:reduce)').matches) $('#' + t).animate([{ opacity: .4, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.2,0,0,1)' }); } }
function draw() {
  if ((set().lang || 'th') !== lang) setLang(set().lang); TABS.forEach((t, i) => { $('#' + t).hidden = t !== tab; const b = $(`nav [data-go=${t}]`); t === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); if (t === tab) $('nav .pill').style.cssText = `--n:${i};transform:translateX(${i * 100}%)`; }); ({ home: drawHome, train: drawTrain, moves: drawMoves, shape: drawShape, food: drawFood })[tab](); keepL(); mount(); }
function preview() { const s = set(), ids = build(s.mins, s.place, seed); sheet(`${tx('ชุด')} ${s.mins} ${tx('นาที')}`, `<p class="mut sm">${tx('เลือกจากจุดเน้นของ')}${G().name}${tx('ที่ยังขาดเซ็ตมากที่สุดสัปดาห์นี้ ท่าละ 3 เซ็ต')}</p>${ids.map(i => { const x = exOf(i); return `<button class="row" data-ex="${i}"><span><b>${x.th}</b><small>${sub(x)}3 × ${x.reps}</small></span><span class="tag ${isF(x.m) && !x.card ? 'p' : ''}" style="flex:none">${x.card ? tx('คาร์ดิโอ') : MUS[x.m][0]}</span></button>`; }).join('')}<button class="btn k w" style="margin-top:18px" data-act="startplan">${tx('เริ่มฝึก')}</button><button class="btn w" style="margin-top:8px" data-act="shuffle">${tx('เปลี่ยนชุดท่า')}</button>`); }
/* ---------- straight shoulders: a guided set ---------- */
let G6 = null, gt = 0, ac = null, lock = null;
const beep = f => { try { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; o.connect(g); g.connect(ac.destination); g.gain.setValueAtTime(.12, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + .35); o.start(); o.stop(ac.currentTime + .36); } catch { } };
function posture() {
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch { } navigator.wakeLock?.request('screen').then(l => { if (G6) lock = l; else l.release(); }).catch(() => { });
  G6 = { list: EX.filter(x => x.post), i: 0, ready: true, left: 8, on: true, end: Date.now() + 8000 };
  sheet(tx('ไหล่ตรง'), `<div class="mini" id="gm" data-p="{}"></div><p class="mut sm" id="gi"></p><h2 id="gn" style="font-size:24px"></h2><div id="gc" class="gclock" role="timer"></div><div class="bar"><i id="gb"></i></div><ol id="gh" style="margin-bottom:12px"></ol><div class="two"><button class="btn" data-act="gpause" id="gp"></button><button class="btn k" data-act="gnext" id="gx"></button></div><p class="mut sm" style="margin-top:14px">${tx('หยุดทันทีถ้าปวดแปลบ ชา หรือร้าวลงแขน')}</p>`);
  gshow(); clearInterval(gt); gt = setInterval(gtick, 200);
}
function gshow() {
  const x = G6.list[G6.i], p = { [x.m]: [x.m === 'chest' ? PINK : VIO, 1] }; x.sub.forEach(m => p[m] = [x.m === 'chest' ? PINK : VIO, .4]);
  const m = $('#gm'); m.dataset.p = JSON.stringify(p); m.dataset.back = MUS[x.m][3]; mount();
  $('#gn').textContent = x.th; $('#gi').textContent = `${tx('ท่าที่')} ${G6.i + 1} / ${G6.list.length}`; $('#gh').innerHTML = x.how.map(q => `<li>${q}</li>`).join('');
  $('#gx').textContent = G6.i === G6.list.length - 1 ? tx('เสร็จสิ้น') : tx('ท่าถัดไป'); gtick();
}
function gtick() {
  if (!G6 || !$('#gc')) return; if (G6.on) G6.left = Math.max(0, (G6.end - Date.now()) / 1000); const x = G6.list[G6.i], len = G6.ready ? 8 : x.post;
  $('#gc').textContent = (G6.ready ? tx('เตรียม') + ' ' : '') + mmss(Math.ceil(G6.left)); $('#gb').style.width = (G6.ready ? 0 : (1 - G6.left / len) * 100) + '%'; $('#gp').textContent = G6.on ? tx('หยุดพัก') : tx('ทำต่อ');
  if (G6.on && G6.left <= 0) { if (G6.ready) { G6.ready = false; G6.left = x.post; G6.end = Date.now() + x.post * 1000; beep(880); } else gnext(); }
}
function gnext() {
  if (!G6) return; beep(620); if (G6.i === G6.list.length - 1) { save({ id: uid(), kind: 'posture', at: Date.now() }); shut(); draw(); return toast(tx('ไหล่ตรง ทำครบแล้ว')); }
  G6.i++; G6.ready = true; G6.on = true; G6.left = 8; G6.end = Date.now() + 8000; gshow();
}
const gstop = () => { G6 = null; clearInterval(gt); lock?.release?.().catch(() => { }); lock = null; };

/* ---------- own website: backup and restore ---------- */
const WEB = !window.appHost;
async function backup() {
  const f = new File([JSON.stringify({ app: 'my-workout', v: 1, items }, null, 1)], `my-workout-backup-${new Date().toLocaleDateString('en-CA')}.json`, { type: 'application/json' });
  try { if (navigator.canShare?.({ files: [f] }) && matchMedia('(pointer:coarse)').matches) return await navigator.share({ files: [f] }); } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9e3);
}
async function restore(file) {
  try {
    const j = JSON.parse(await file.text()); if (j.app !== 'my-workout' || typeof j.items !== 'object') throw 0; let n = 0;
    for (const [id, o] of Object.entries(j.items)) if (/^[\w-]{1,60}$/.test(id) && ['settings', 'session', 'measure', 'food', 'routine', 'posture'].includes(o?.kind) && (o.kind === 'settings' || Number.isFinite(o.at)) && (!['session', 'routine'].includes(o.kind) || Array.isArray(o.ex))) { items[id] = { ...o, id }; out[id] = 1; n++; }
    if (!n) throw 0; keep(); flush(); shut(); draw(); toast(tx('นำเข้าข้อมูลแล้ว'));
  } catch { toast(tx('ไฟล์นี้ไม่ใช่ข้อมูลสำรองของแอป')); }
}

/* ---------- choosing a body ---------- */
let P = { sex: 'f', shape: 'v' };
const opts = () => Object.entries(GOALS[P.sex]).map(([k, g]) => `<button class="opt" role="radio" data-pshape="${k}" aria-checked="${P.shape === k}"><b>${g.name}</b><small>${g.desc}</small></button>`).join('');
function choose() { const s = set(); P = { sex: sexOf(), shape: s.shape }; sheet(tx('อยากได้หุ่นแบบไหน'), `<div class="pick lite" role="group" aria-label="${tx('เพศของหุ่น')}" style="margin:4px 0 12px">${[['f', tx('ผู้หญิง')], ['m', tx('ผู้ชาย')]].map(([k, t]) => `<button data-psex="${k}" aria-pressed="${k === P.sex}">${t}</button>`).join('')}</div><div class="bodypick" id="pickbody"></div><div class="opts" id="opts" role="radiogroup" aria-label="${tx('หุ่นเป้าหมาย')}">${opts()}</div><p class="mut sm" style="margin:12px 0">${tx('ภาพเป็นแบบจำลองทิศทางที่ฝึกไป รูปร่างจริงขึ้นกับโครงกระดูกและพันธุกรรมของแต่ละคน')}</p><button class="btn l w" style="position:sticky;bottom:12px;box-shadow:0 10px 24px -8px rgba(26,24,34,.5)" data-act="usebody">${tx('ใช้หุ่นนี้')}</button>`); }
const settings = () => { const s = set(); D = { ...D, s1: s.height ?? '', s2: s.protein ?? '', s3: s.kcal ?? '', s4: s.rest }; sheet(tx('ตั้งค่า'), `<div class="pick lite" role="group" aria-label="Language" style="margin:4px 0 0">${[['th', '\u0e44\u0e17\u0e22'], ['en', 'English']].map(([k, n]) => `<button data-lang="${k}" aria-pressed="${k === lang}">${n}</button>`).join('')}</div><div class="g2">${fld('s1', tx('ส่วนสูง ซม.'))}${fld('s4', tx('เวลาพัก วินาที'))}${fld('s2', tx('เป้าโปรตีน กรัม'), `inputmode="decimal" placeholder="${weight() ? Math.round(weight() * 1.6) : ''}"`)}${fld('s3', tx('เป้าพลังงาน kcal'))}</div><p class="mut sm" style="margin-bottom:16px">${tx('ถ้าเว้นเป้าโปรตีนว่าง แอปใช้ 1.6 กรัมต่อน้ำหนักตัว 1 กก. เป้าพลังงานควรตั้งเองตามที่เหมาะกับคุณ')}</p><button class="btn l w" data-act="choose" style="margin-bottom:8px">${tx('เปลี่ยนเพศและหุ่นเป้าหมาย')}</button><button class="btn k w" data-act="saveS">${tx('บันทึกการตั้งค่า')}</button><p class="mut sm" style="margin-top:14px">${col ? (syncErr ? tx('บันทึกขึ้นบัญชีไม่สำเร็จ แอปจะลองใหม่เอง') : tx('ข้อมูลเก็บไว้กับบัญชีของคุณ เปิดเครื่องอื่นก็เห็น')) : tx('ตอนนี้ข้อมูลเก็บไว้ในเครื่องนี้เท่านั้น')}</p>${WEB ? `<button class="btn w" style="margin-top:10px" data-act="aisetup">${tx('ตั้งค่า AI อาหาร')}</button><div class="two" style="margin-top:10px"><button class="btn" data-act="backup">${tx('สำรองข้อมูล')}</button><label class="btn" style="cursor:pointer">${tx('นำเข้าข้อมูล')}<input type="file" id="restore" accept=".json,application/json" hidden></label></div>` : `<label class="btn w" style="cursor:pointer;margin-top:10px">${tx('นำเข้าข้อมูลจากเว็บ')}<input type="file" id="restore" accept=".json,application/json" hidden></label>`}`); };
const ACT = {
  close: shut, posture, gnext, gpause() { G6.on = !G6.on; if (G6.on) G6.end = Date.now() + G6.left * 1000; gtick(); }, postlist() { fm = 'post'; fe = ''; q = ''; go('moves'); }, choose, backup, aisetup: aiSheet, savekey: saveKey, guess, dropkey() { gkey = ''; gmodels = []; LS.set('v1.gkey', ''); LS.set('v1.gmodels', []); shut(); draw(); toast(tx('ลบคีย์แล้ว')); }, usebody() { setS({ sex: P.sex, shape: P.shape, chosen: 1 }); seed = 0; morph = 0; $('#morph').value = 0; shut(); draw(); toast(`${tx('ตั้งเป้าเป็น')}${G().name}${tx('แล้ว')}`); }, preview, settings, measure: measureSheet, turn, finish, food: () => { scanId++; foodSheet(); }, blank() { ACT.add(); },
  coach() { coachSheet(); }, askcoach() { askCoach(); }, coachplan() { planSheet(); }, runcoach() { runCoach(); }, savecoach() { const c = of('coach').at(-1); if (!c) return; save({ id: uid(), kind: 'routine', at: Date.now(), name: c.plan.name, ex: c.plan.moves.map(x => x.id) }); shut(); toast(tx('บันทึกเป็นรูทีนแล้ว')); draw(); },
  shuffle() { seed++; preview(); if (tab === 'home') drawPlan(); }, startplan() { const s = set(), ids = build(s.mins, s.place, seed); shut(); start(ids, `${G().name} ${s.mins} ${tx('นาที')}`); },
  add() { pickFn = true; sheet(tx('เพิ่มท่า'), `<div class="lib">${filt()}<div class="res">${listHTML()}</div></div>`); },
  cancel() { const o = L; L = null; restEnd = 0; $('#rest').hidden = true; keepL(); draw(); toast(tx('ยกเลิกการฝึกแล้ว'), () => { L = o; keepL(); }); },
  saveM() { const m = { id: uid(), kind: 'measure', at: Date.now() }; for (const k of ['sh', 'ch', 'wa', 'hi', 'wt']) m[k] = num(D[k]) || null; if (!ratio(m)) return $('#er').textContent = `${tx('ใส่ค่า')}${byName().join(tx('กับ'))}${tx('อย่างน้อย เพื่อเทียบกับเป้า')}${G().name}`; if (['sh', 'ch', 'wa', 'hi'].some(k => m[k] > 90)) return $('#er').textContent = tx('ค่าดูสูงเกินไป ตรวจว่าใส่เป็นนิ้ว ไม่ใช่เซนติเมตร'); save(m); clearD('sh', 'ch', 'wa', 'hi', 'wt'); shut(); draw(); toast(tx('บันทึกค่าวัดแล้ว')); },
  saveF() { const n = (D.fn || '').trim(), p = num(D.fp), k = num(D.fk); if (!n || (p == null && k == null)) return $('#er').textContent = tx('ใส่ชื่ออาหาร และโปรตีนหรือพลังงานอย่างน้อยหนึ่งช่อง'); const t = tab === 'food' && fday ? +addD(day0(), fday) + 432e5 : Date.now(); save({ id: uid(), kind: 'food', at: t, name: n, p: p || 0, kcal: k || 0 }); clearD('fn', 'fp', 'fk'); shut(); draw(); toast(tx('บันทึกอาหารแล้ว')); },
  saveS() { setS({ height: num(D.s1) || null, protein: num(D.s2) || null, kcal: num(D.s3) || null, rest: Math.min(600, num(D.s4) || 90) }); shut(); draw(); toast(tx('บันทึกการตั้งค่าแล้ว')); },
};
const clearD = (...k) => { k.forEach(x => delete D[x]); LS.set('v1.draft', D); };
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.go) return go(d.go); if (d.act) return ACT[d.act](); if (b.id === 'gear') return settings(); if (b.id === 'lang') { setS({ lang: lang === 'en' ? 'th' : 'en' }); return draw(); } if (d.lang) { setS({ lang: d.lang }); draw(); return settings(); } if (b.id === 'turn') return turn();
  if (b.id === 'hist') return sheet(tx('ประวัติการฝึก'), sesRows(of('session').reverse()));
  if (d.day) { const t = +d.day, a = of('session').filter(x => +day0(x.at) === t), f = foods(new Date(t)); return sheet(dstr(t, { weekday: 'long', day: 'numeric', month: 'long' }), sesRows(a) + (f.length ? `<h2 style="margin-top:18px">${tx('อาหาร')}</h2>${f.map(x => `<div class="row"><span><b>${h(x.name)}</b><small>${tx('โปรตีน')} ${fx(x.p, 0)} ${tx('กรัม ·')} ${fx(x.kcal, 0)} kcal</small></span></div>`).join('')}` : '')); }
  if (d.psex) { P.sex = d.psex; $$('[data-psex]').forEach(x => x.setAttribute('aria-pressed', x.dataset.psex === P.sex)); $('#opts').innerHTML = opts(); return mount(); } if (d.pshape) { P.shape = d.pshape; $$('[data-pshape]').forEach(x => x.setAttribute('aria-checked', x.dataset.pshape === P.shape)); return mount(); }
  if (d.cm || d.cp) { if (d.cm) CM = +d.cm; else CP = d.cp; CN = $('#cnote')?.value || CN; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); return; } if (d.min) { setS({ mins: +d.min }); return drawPlan(); } if (d.place) { setS({ place: d.place }); return drawPlan(); }
  if (d.mus) return musSheet(d.mus); if (d.ex) return exSheet(d.ex); if (d.ses) return summary(items[d.ses]);
  if (d.tg) { const [m, n] = d.tg.split(','), v = Math.max(0, Math.min(30, tgt(m) + +n)); setS({ tby: { ...set().tby, [gk()]: { ...set().tby?.[gk()], [m]: v } } }); $('#tgv').textContent = v; const y = scrollY; ({ home: drawHome, shape: drawShape })[tab]?.(); scrollTo(0, y); return; }
  if (d.pick) { if (L) { L.ex.push(mk(d.pick)); keepL(); shut(); go('train'); $('#train .card:last-of-type')?.scrollIntoView({ block: 'center' }); toast(tx('เพิ่มท่าแล้ว')); } else { shut(); start([d.pick], tx('ฝึกเลือกเอง')); } return; }
  if (d.fm != null) { fm = d.fm; return relib(); } if (d.fe != null) { fe = d.fe; return relib(); } if (d.fd) { fday = Math.min(0, fday + +d.fd); return drawFood(); }
  if (d.run) { const r = items[d.run]; return start(r.ex.filter(exOf), r.name); }
  if (d.saver) { const s = items[d.saver]; save({ id: uid(), kind: 'routine', at: Date.now(), name: s.name, ex: s.ex.map(x => x.e) }); b.disabled = true; b.textContent = tx('บันทึกเป็นรูทีนแล้ว'); return; }
  if (d.qf) { const x = FF[+d.qf]; if (!x) return; const o = { id: uid(), kind: 'food', at: fday ? +addD(day0(), fday) + 432e5 : Date.now(), name: x.name, p: x.p, kcal: x.kcal }; save(o); fq = ''; draw(); return toast(`${tx('เพิ่ม')} ${x.name} ${tx('แล้ว')}`, () => { drop(o.id); draw(); }); }
  if (d.del) { const o = items[d.del]; drop(d.del); shut(); draw(); return toast(tx('ลบแล้ว'), () => save(o)); }
  if (d.rest) { if (+d.rest) { restEnd += 15000; restLen += 15; } else restEnd = 0, $('#rest').hidden = true; LS.set('v1.rest', restEnd); return clock(); }
  if (!L) return;
  if (d.rm) { const w = L, i = +d.rm, [o] = L.ex.splice(i, 1); keepL(); drawTrain(); return toast(tx('เอาท่าออกแล้ว'), () => { L = L || w; if (L === w) w.ex.splice(i, 0, o); keepL(); }); }
  if (d.more) { const s = L.ex[d.more].sets, a = s.at(-1); s.push({ kg: a?.kg ?? '', r: a?.r ?? 10, ok: false }); keepL(); return drawTrain(); } if (d.less) { L.ex[d.less].sets.pop(); keepL(); return drawTrain(); }
  const row = b.closest('.set'), x = row && L.ex[b.closest('.card').dataset.i]; if (!x) return; const s = x.sets[row.dataset.j];
  if (d.pv) { const p = prev(x.e)[d.pv]; s.kg = p.kg; s.r = p.r; row.querySelector('[data-f=kg]').value = p.kg; row.querySelector('[data-f=r]').value = p.r; return keepL(); }
  if ('tick' in d) { if (!s.ok && !num(s.r)) return toast(tx('ใส่จำนวนครั้งก่อน')); s.ok = !s.ok; row.classList.toggle('done', s.ok); b.setAttribute('aria-pressed', s.ok); if (s.ok) { restLen = set().rest; restEnd = Date.now() + restLen * 1000; LS.set('v1.rest', restEnd); clock(); } keepL(); }
});
document.addEventListener('input', e => {
  const t = e.target; if (t.id === 'morph') { morph = +t.value; body?.goal(morph / 100); return drawFig(); } if (t.id === 'goal') { goalText(); return chart(); }
  if (t.dataset.d) { D[t.dataset.d] = t.value; return LS.set('v1.draft', D); } if (t.id === 'fq') { fq = t.value; $('#fres').innerHTML = foodFind(); return; } if (t.classList.contains('q')) { q = t.value; t.parentElement.querySelector('.res').innerHTML = listHTML(); return; }
  if (t.dataset.f && L) { L.ex[t.closest('.card').dataset.i].sets[t.closest('.set').dataset.j][t.dataset.f] = t.value; keepL(); }
});
document.addEventListener('change', e => { if (e.target.id === 'goal') setS({ goals: { ...set().goals, [gk()]: +e.target.value / 100 } }); if (e.target.id === 'lab' && e.target.files[0]) { scan(e.target.files[0], true); e.target.value = ''; } if (e.target.id === 'restore' && e.target.files[0]) restore(e.target.files[0]); if (e.target.id === 'pic' && e.target.files[0]) { scan(e.target.files[0]); e.target.value = ''; } });
document.addEventListener('dblclick', e => e.preventDefault(), { passive: false });
addEventListener('hashchange', () => go(location.hash.slice(1)));
setLang(set().lang); restLen = set().rest; go(location.hash.slice(1) || 'home'); connect();
// first visit: ask once, after saved settings have had time to arrive
setTimeout(() => { if (!set().chosen && tab === 'home' && !dlg.open && !L) choose(); }, window.appHost?.use ? 3500 : 1200);

// works offline once it has been opened
if ('serviceWorker' in navigator && isSecureContext) {
  // a new version takes over by itself: reload once, and look for one each time the app comes back to the front
  const had = !!navigator.serviceWorker.controller; let done = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !done) { done = true; location.reload(); } });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => { }); })).catch(() => { });
}
navigator.storage?.persist?.();
