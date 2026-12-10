// The example project (templates/why-the-by-election), made through Plotlay's connector as an agent would make it: the
// by-elections and their causes as a table (add_table, from the archive's causes table via scripts/01_numbers.py), the
// causes by decade as columns stacked to 100%, Western Australia's ministerial by-elections by decade with the 1947 Act,
// the year each parliament ended ministerial by-elections as a timeline, and the map: every by-election on the closest
// seat shape the archive holds (seat_shape, through mapStep below), coloured by cause, played by year.
//   node scripts/03_project.mjs <plotlay repo> <build dir> [--no-map]
import fs from 'node:fs';
import path from 'node:path';
import { setup } from '../../electorates-common/lib.mjs';
const [PL, B, ...flags] = process.argv.slice(2);
const L = await setup(PL);
const A = await L.core('agent.js');
const p = A.newProject({ name: 'Why the by-election? 1,625 by-elections and their causes', lat: -28.5, lng: 134.5, basemap: 'quiet' });
p.id = 'p_why_the_by_election';
const pid = L.add(p);
const say = (k, r) => console.log(k, JSON.stringify(r).slice(0, 300));
const N = JSON.parse(fs.readFileSync(path.join(B, 'numbers.json'), 'utf8'));
const CR = 'Causes: Wikipedia lists of by-elections (CC BY-SA 4.0); WA Parliamentary Library, By-elections in Western Australia (2023); members registers. Plotlay election archive';
const CAUSES = ['Died', 'Resigned', 'Ministerial by-election', 'Moved to another parliament or office', 'Election void or unseated', 'Insolvent or bankrupt', 'Disqualified, expelled or seat declared vacant', 'Elected for two seats', 'New seat'];
export const CAUSE_COLOURS = { Died: '#1f2a37', Resigned: '#1d4f91', 'Ministerial by-election': '#c8321d', 'Moved to another parliament or office': '#16865f', 'Election void or unseated': '#9f7406',
    'Insolvent or bankrupt': '#c2508a', 'Disqualified, expelled or seat declared vacant': '#6f4fa0', 'Elected for two seats': '#8a5236', 'New seat': '#5d6b80' };
// short names on the key and the charts (a phone's Map key sets each in a narrow column); the table keeps the full ones
export const SHORT = { Died: 'Died', Resigned: 'Resigned', 'Ministerial by-election': 'Ministerial', 'Moved to another parliament or office': 'Took another office', 'Election void or unseated': 'Void election',
    'Insolvent or bankrupt': 'Insolvent', 'Disqualified, expelled or seat declared vacant': 'Disqualified', 'Elected for two seats': 'Elected twice', 'New seat': 'New seat' };
const csvRaw = (f) => fs.readFileSync(path.join(B, 'data', f), 'utf8');
const csv = (f) => { let t = csvRaw(f); if (f !== 'by_decade.csv') return t; const [h, ...r] = t.split('\n'); let head = h; for (const [k, v] of Object.entries(SHORT)) head = head.replace(k.includes(',') ? `"${k}"` : new RegExp(`(^|,)${k}(?=,|$)`), (m, a) => (k.includes(',') ? v : `${a}${v}`)); // (a chart takes 8 series: members elected for two seats and new seats, 21 in all, share one)
    const H = head.split(','), i2 = H.indexOf('Elected twice'), iN = H.indexOf('New seat');
    const fold = (cells) => cells.filter((_, j) => j !== iN).map((c, j) => (j === i2 ? String(+cells[i2] + +cells[iN]) : c));
    return [H.filter((_, j) => j !== iN).map((c, j) => (j === i2 ? TWO : c)).join(','), ...r.filter(Boolean).map((l) => fold(l.split(',')).join(','))].join('\n'); };
const TWO = 'Two seats or new seat';
const table = async (name, f, source) => say('table ' + name, await L.call(pid, 'add_table', { name, csv: csv(f), source }));
const T_ALL = 'By-elections and why they were held', T_DEC = 'Causes by decade', T_WA = 'WA ministerial by-elections by decade', T_END = 'When ministerial by-elections ended';
await table(T_ALL, 'byelections.csv', CR);
await table(T_DEC, 'by_decade.csv', CR);
await table(T_WA, 'wa_ministerial.csv', 'WA Parliamentary Library, By-elections in Western Australia (2023); Wikipedia, List of Western Australian state by-elections (CC BY-SA 4.0)');
await table(T_END, 'abolition.csv', 'Victor Isaacs, "The Case of the Missing Premier", Australasian Parliamentary Review 20(1), 2005, and the Acts it cites');
const chart = async (a) => { const r = await L.call(pid, 'make_chart', a); const c = L.get(pid).charts?.at(-1); if (!c) throw new Error(JSON.stringify(r)); return c; };
const both = async (spec, sq = {}) => [await chart({ ...spec, size: '16:9' }), await chart({ ...spec, ...sq, size: '1:1' })];
const style = (m) => Object.fromEntries(Object.entries(m).map(([k, c]) => [k, { colour: c }]));
const dec = await both({ source: T_DEC, type: 'column', x: 'decade', y: [...CAUSES.slice(0, 7).map((c) => SHORT[c]), TWO], stack: 'percent', seriesStyle: style({ ...Object.fromEntries(Object.entries(CAUSE_COLOURS).map(([k, v]) => [SHORT[k], v])), [TWO]: CAUSE_COLOURS['Elected for two seats'] }), yLabel: 'Share of by-elections, %', xLabel: 'Decade',
    title: 'Death gave way to resignation', subtitle: `Why ${N.byelections.toLocaleString('en-AU')} lower-house by-elections were held, by decade: federal, NSW, Victoria, Queensland, SA, WA, NT`, credit: CR },
    { title: 'Death gave way to resignation', subtitle: 'Why each by-election was held, by decade' });
const wa = await both({ source: T_WA, type: 'column', x: 'decade', y: ['Ministerial by-elections', 'Other by-elections'], stack: 'stacked', seriesStyle: style({ 'Ministerial by-elections': '#c8321d', 'Other by-elections': '#8d96a3' }), yLabel: 'By-elections', xLabel: 'Decade',
    title: 'Western Australia: ministers stopped facing the voters in 1947', subtitle: `${N.wa_ministerial_total} of WA's by-elections from 1891 to 1947 re-elected a member just made a minister; none since`, credit: 'WA Parliamentary Library, By-elections in Western Australia (2023); Wikipedia (CC BY-SA 4.0)' },
    { title: 'WA: ministers stopped facing the voters in 1947', subtitle: 'Ministerial by-elections in red, every other by-election in grey' });
const tl = await both({ source: T_END, type: 'timeline', x: 'date', label: 'event', series: 'parliament', seriesOrder: ['Queensland', 'Tasmania', 'New South Wales', 'Victoria', 'Western Australia'],
    title: 'Ministers re-elected on appointment, until each parliament ended it', subtitle: 'South Australia and the Commonwealth never required it', credit: 'Victor Isaacs, Australasian Parliamentary Review 20(1), 2005, and the Acts it cites' },
    { title: 'When each parliament ended it' });
// the map: one adapter over the boundaries agent's seat_shape (the closest shape held: the exact set, else the nearest
// year with the same seat name, else a town point), so the method can be named on the map
const JUR = { Federal: 'fed', NSW: 'nsw', Victoria: 'vic', Queensland: 'qld', 'South Australia': 'sa', 'Western Australia': 'wa', 'Northern Territory': 'nt' };
async function mapStep() {
    const rows = csv('byelections.csv').trim().split('\n').slice(1).map((l) => l.match(/("([^"]|"")*"|[^,]*)(,|$)/g).map((x) => x.replace(/,$/, '').replace(/^"|"$/g, '').replace(/""/g, '"')));
    const seats = rows.map((r) => ({ jurisdiction: JUR[r[1]], seat: r[5], date: r[2] }));
    const r = await L.call(pid, 'seat_shape', { seats, add_to_project: true, name: MAP });
    say('seat_shape', r.counts || r);
    // each shape back to its by-election (seat and date), then the causes linked by the shape's own key
    const q = L.get(pid), dl = q.dataLayers.find((d) => d.name === MAP);
    const byKey = new Map(rows.map((x) => [`${JUR[x[1]]}|${x[5]}|${x[2]}`, x]));
    const link = [], seenKey = new Set();
    for (const a of q.annotations || []) {
        if (a.kind !== 'data' || a.data?.layer !== dl.id) continue;
        const pr = a.data.props || {}, x = byKey.get(`${pr.jurisdiction}|${pr.seat}|${pr.election}`);
        if (!x || seenKey.has(a.data.key)) continue;
        seenKey.add(a.data.key);
        link.push({ key: a.data.key, decade: x[4], year: x[3], 'Why it was held': SHORT[x[6]], cause: x[6], 'by-election': `${x[5]}, ${x[1]}, ${x[2]}`, 'in the source': x[7], 'member who left': x[8], 'shape': pr.how, 'by-elections': 1 });
    }
    say('linked rows', link.length);
    say('link', await L.call(pid, 'link_dataset', { layer: MAP, rows: link, name: 'Why each by-election was held', key_column: 'key', form: 'long', date_column: 'decade', period: 'value' }));
    const present = CAUSES.filter((c) => link.some((x) => x.cause === c)).sort((a, b) => SHORT[a].localeCompare(SHORT[b]));   // categories take their colours in A to Z order
    const st = await L.call(pid, 'style_data_layer', { layer: MAP, by: 'Why it was held', palette: 'custom', custom_type: 'cat', custom_colours: present.map((c) => CAUSE_COLOURS[c]), filter: { hide: ['No data'] }, point_size: 7, labels: 'none', date: '1900s', opacity: 0.12, symbols: { by: 'by-elections', max: 6 } }); say('legend', st.legend || st.style?.legend);
    const counts = r.counts;
    // how the shapes were chosen, in plain words, in the layer's credit (the Map key and every map picture show it)
    const n = (k) => counts[k].toLocaleString('en-AU');
    const dl2 = L.get(pid).dataLayers.find((d) => d.name === MAP);
    dl2.attribution = `By-elections placed: ${n('exact')} on the boundaries in force at the time, ${n('nearest')} on the same seat's boundaries from the nearest year Plotlay holds, ${n('town')} at a point at the town of that name; ${n('none')} not placed. Two by-elections in one seat and year share one shape. ${dl2.attribution || ''} ${CR}.`.trim();
    fs.writeFileSync(path.join(B, 'app', 'map_methods.json'), JSON.stringify({ ...counts, linked: link.length }));
    return r;
}
const MAP = 'By-elections by cause';
if (!flags.includes('--no-map')) {
    try { await mapStep(); } catch (e) { console.log('map step not run:', e.message); }
}
{ const q = L.get(pid); q.view = { center: [-28.5, 134.5], zoom: 4 }; }
console.log(L.get(pid).charts.length, 'charts', dec.map((c) => c.id), wa.map((c) => c.id), tl.map((c) => c.id));
fs.writeFileSync(path.join(B, 'app', 'chart_ids.json'), JSON.stringify({ decade: dec.map((c) => c.id), wa: wa.map((c) => c.id), timeline: tl.map((c) => c.id) }));
fs.rmSync(path.join(PL, 'templates', 'why-the-by-election'), { recursive: true, force: true });
console.log(L.saveTemplate(pid, 'why-the-by-election'));
