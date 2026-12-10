"""Why the by-election? The figures: every lower-house by-election in Plotlay's election archive with its cause (the
archive's causes table, built by scripts/publicdata/elections/causes.py), joined to the election's date and winner, into
data/byelections.csv, the decade counts into data/by_decade.csv, WA's ministerial share into data/wa_ministerial.csv, and
numbers.json for the page, the video and the post.
  python3 -I scripts/01_numbers.py <archive elections dir: .../au/elections>"""
import csv, gzip, json, os, sys
from collections import Counter, defaultdict
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = sys.argv[1]
JURS = {'fed': 'Federal', 'nsw': 'NSW', 'vic': 'Victoria', 'qld': 'Queensland', 'sa': 'South Australia', 'wa': 'Western Australia', 'nt': 'Northern Territory'}
CAUSES = ['Died', 'Resigned', 'Ministerial by-election', 'Moved to another parliament or office', 'Election void or unseated',
          'Insolvent or bankrupt', 'Disqualified, expelled or seat declared vacant', 'Elected for two seats', 'New seat']
rd = lambda j, t: list(csv.DictReader(gzip.open(os.path.join(A, j, f'{t}.csv.gz'), 'rt', encoding='utf-8')))
rows, total = [], Counter()
for j in JURS:
    el = {e['election_id']: e for e in rd(j, 'elections') if e['house'] == 'lower'}
    seats = {s['election_id']: s for s in rd(j, 'seats') if s['house'] == 'lower'}
    total[j] = sum(1 for e in el.values() if e['kind'] == 'by-election')
    for c in rd(j, 'causes'):
        e, s = el[c['election_id']], seats.get(c['election_id'], {})
        y = int(e['date'][:4])
        rows.append({'election_id': c['election_id'], 'jurisdiction': JURS[j], 'date': e['date'][:10], 'year': y, 'decade': f'{y // 10 * 10}s', 'seat': c['seat'],
                     'cause': c['cause'], 'detail': c['detail'], 'vacated_by': c['vacated_by'], 'winner': s.get('winner', ''), 'war': 'yes' if 'war' in c['notes'] else '',
                     'source': {'wikipedia': 'Wikipedia list', 'wa-history': 'WA Parliamentary Library', 'register': 'members register'}[c['source']], 'source_url': c['source_url']})
rows.sort(key=lambda r: (r['date'], r['election_id']))
cols = list(rows[0])
with open(os.path.join(HERE, 'data', 'byelections.csv'), 'w', newline='', encoding='utf-8') as fh:
    w = csv.DictWriter(fh, cols); w.writeheader(); w.writerows(rows)
dec = defaultdict(Counter)
for r in rows: dec[r['decade']][r['cause']] += 1
with open(os.path.join(HERE, 'data', 'by_decade.csv'), 'w', newline='', encoding='utf-8') as fh:
    w = csv.writer(fh); w.writerow(['decade'] + CAUSES + ['total'])
    for d in sorted(dec): w.writerow([d] + [dec[d][c] for c in CAUSES] + [sum(dec[d].values())])
wa = defaultdict(Counter)
for r in rows:
    if r['jurisdiction'] == 'Western Australia': wa[r['decade']]['all'] += 1; wa[r['decade']]['min'] += r['cause'] == 'Ministerial by-election'
with open(os.path.join(HERE, 'data', 'wa_ministerial.csv'), 'w', newline='', encoding='utf-8') as fh:
    w = csv.writer(fh); w.writerow(['decade', 'Ministerial by-elections', 'Other by-elections', 'byelections', 'ministerial_pct'])
    for d in sorted(wa): w.writerow([d, wa[d]['min'], wa[d]['all'] - wa[d]['min'], wa[d]['all'], round(100 * wa[d]['min'] / wa[d]['all'], 1)])
def era(a, b):
    s = [r for r in rows if a <= r['year'] <= b]; c = Counter(r['cause'] for r in s); n = len(s)
    return {'n': n, 'counts': dict(c), 'pct': {k: round(100 * v / n, 1) for k, v in c.items()}}
D = {d: {'n': sum(v.values()), **{c: v[c] for c in CAUSES}} for d, v in dec.items()}
N = {'byelections': len(rows), 'held': dict(total), 'with_cause': dict(Counter(r['jurisdiction'] for r in rows)), 'first': rows[0]['date'], 'last': rows[-1]['date'],
     'causes': dict(Counter(r['cause'] for r in rows)), 'decades': D,
     'eras': {'1856-1900': era(1856, 1900), '1901-1950': era(1901, 1950), '1951-2000': era(1951, 2000), '2000-2026': era(2000, 2026), '1950-1959': era(1950, 1959)},
     'wa_ministerial': {d: {'ministerial': wa[d]['min'], 'all': wa[d]['all']} for d in sorted(wa)},
     'wa_ministerial_total': sum(wa[d]['min'] for d in wa), 'wa_last_ministerial': max(r['date'] for r in rows if r['jurisdiction'] == 'Western Australia' and r['cause'] == 'Ministerial by-election'),
     'war': [{k: r[k] for k in ('election_id', 'jurisdiction', 'seat', 'vacated_by', 'detail')} for r in rows if r['war']],
     'deaths_by_year': {str(y): sum(1 for r in rows if r['year'] == y and r['cause'] == 'Died') for y in range(1910, 1925)},
     'insolvent': {'n': sum(1 for r in rows if r['cause'] == 'Insolvent or bankrupt'), 'by_decade': dict(Counter(r['decade'] for r in rows if r['cause'] == 'Insolvent or bankrupt')),
                   'by_jur': dict(Counter(r['jurisdiction'] for r in rows if r['cause'] == 'Insolvent or bankrupt'))},
     'disq_2010s': [r['election_id'] for r in rows if r['decade'] == '2010s' and r['cause'].startswith('Disqualified')],
     'sources': dict(Counter(r['source'] for r in rows))}
json.dump(N, open(os.path.join(HERE, 'numbers.json'), 'w'), indent=1)
print(len(rows), N['causes'], N['eras']['2000-2026']['pct'], N['eras']['1950-1959']['pct'])
print(N['wa_ministerial'], N['wa_last_ministerial'], N['deaths_by_year'], N['disq_2010s'])
