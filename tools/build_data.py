import json, random, base64, sys
sys.argv = ['x']
import bank_test, bank_bug, bank_prog, re
T = [dict(th=t[0], q=t[1], code=t[2], c=t[3], w=t[4]) for t in bank_test.T]
G = [dict(th=b[0], task=b[1], code=b[2], ln=b[3], fix=b[4], wrong=b[5]) for b in bank_bug.BG]
P = bank_prog.build()
import bank_prog_easy
PE = bank_prog.build()
P = [dict(th=p['th'], title=p['title'], text=p['text'], sig=p['sig'], calls=p['calls'], exp=p['exp']) for p in P + PE]
NH = len(P) - len(PE)
rng = random.Random(2026)
byth = {}
for i, t in enumerate(T): byth.setdefault(t['th'], []).append(i)
gth = {}
for i, g in enumerate(G): gth.setdefault(g['th'], []).append(i)
used_t = {k: [] for k in byth}; used_g = {k: [] for k in gth}
def take(pool, used, th):
    # least-used first to spread usage
    cands = sorted(pool[th], key=lambda i: (used[th].count(i), rng.random()))
    return cands[0]
order = list(range(len(P))); rng.shuffle(order)
K = []
for n in range(40):
    ths = list(range(1, 9)) + rng.sample(range(1, 9), 4)
    rng.shuffle(ths)
    ts = []
    for th in ths:
        for _ in range(10):
            i = take(byth, used_t, th)
            if i in ts: used_t[th].append(i); continue
            break
        used_t[th].append(i); ts.append(i)
    gs = []
    for th in rng.sample(range(1, 9), 4):
        i = take(gth, used_g, th); used_g[th].append(i); gs.append(i)
    K.append(dict(t=ts, g=gs, p=order[n]))
assert all(len(set(k['t'])) == 12 for k in K), 'dup test'
# ---- індивідуальна форма: теми 1-4 (практичні 1-6): основи, потік, функції, списки й кортежі
BAD_RE = re.compile(r'\{|set\(|dict|словник|множин|\.add\(|nonlocal|box=|__name__|пакет|замикан|\*\*kwargs|ABC')
easyT = {th: [i for i, t in enumerate(T) if t['th'] == th and not BAD_RE.search(t['q'] + (t['code'] or '') + t['c'])] for th in (1, 2, 3, 4)}
easyG = {th: [i for i, g in enumerate(G) if g['th'] == th and not BAD_RE.search(g['task'] + g['code'] + g['fix'])] for th in (1, 2, 3, 4)}
print('easy pools', {k: len(v) for k, v in easyT.items()}, {k: len(v) for k, v in easyG.items()})
ut = {k: [] for k in easyT}; ug = {k: [] for k in easyG}
rng2 = random.Random(77)
KI = []
porder = list(range(NH, NH + len(PE))) * 2; rng2.shuffle(porder)
for n in range(40):
    ts = []
    for th, cnt in ((1, 3), (2, 3), (3, 3), (4, 3)):
        for _ in range(cnt):
            c = sorted([i for i in easyT[th] if i not in ts], key=lambda i: (ut[th].count(i), rng2.random()))[0]
            ut[th].append(c); ts.append(c)
    rng2.shuffle(ts)
    gs = []
    for th in (1, 2, 3, 4):
        c = sorted(easyG[th], key=lambda i: (ug[th].count(i), rng2.random()))[0]; ug[th].append(c); gs.append(c)
    rng2.shuffle(gs)
    KI.append(dict(t=ts, g=gs, p=porder[n]))
data = dict(T=T, G=G, P=P, K=K, KI=KI)
raw = json.dumps(data, ensure_ascii=False, separators=(',', ':')).encode('utf-8')
key = b'PUET-OK16-zalik-2026'
x = bytes(b ^ key[i % len(key)] for i, b in enumerate(raw))
open('/home/claude/exam/dist/data.js', 'w').write('window.__D="' + base64.b64encode(x).decode() + '";')
print(len(raw), len(x), len(set(tuple(k['t']) for k in K)))
from collections import Counter
print(Counter(i for k in K for i in k['t']).most_common(3), Counter(i for k in K for i in k['g']).most_common(3))
