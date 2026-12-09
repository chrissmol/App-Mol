"""Refaz as bordas das zonas do boneco.glb com formas de músculo (curvas) em vez de faixas retas.
Uso: python3 -I refine.py entrada.glb saida.glb"""
import sys, json, struct, numpy as np
ZONES = ['peito','costas','ombros','abdomen','biceps','triceps','antebraco','quadriceps','posterior','gluteo','panturrilha']
Z = {n: i for i, n in enumerate(ZONES)}; NEUTRO = len(ZONES); LINHAS = NEUTRO + 1

def read_glb(path):
    b = open(path, 'rb').read(); jl = struct.unpack('<I', b[12:16])[0]
    gl = json.loads(b[20:20+jl]); bin0 = 20 + jl + 8
    def acc(i):
        a = gl['accessors'][i]; bv = gl['bufferViews'][a['bufferView']]
        dt = {5126: np.float32, 5123: np.uint16, 5125: np.uint32}[a['componentType']]; n = {'VEC3': 3, 'SCALAR': 1}[a['type']]
        return np.frombuffer(b, dt, a['count'] * n, bin0 + bv['byteOffset']).reshape(-1, n)
    V, N, F, L = [], [], [], []; off = 0
    for m in gl['meshes']:
        p = m['primitives'][0]; v = acc(p['attributes']['POSITION']); V.append(v); N.append(acc(p['attributes']['NORMAL']))
        F.append(acc(p['indices']).reshape(-1, 3).astype(np.int64) + off); off += len(v)
        L += [ZONES.index(m['name']) if m['name'] in ZONES else NEUTRO] * len(F[-1])
    return np.vstack(V), np.vstack(N), np.vstack(F), np.array(L)

def front_of(c, mask, key, width=0.01):
    out = np.zeros(len(c), bool)
    for side in (c[:, 0] > 0, c[:, 0] <= 0):
        m = mask & side
        if not m.any(): continue
        ia = np.where(m)[0]; b = np.floor(key[m] / width).astype(int); o = np.argsort(b); bs = b[o]
        for idx in np.split(ia[o], np.flatnonzero(np.diff(bs)) + 1):
            out[idx] = c[idx, 2] > (c[idx, 2].min() + c[idx, 2].max()) / 2
    return out

def ell(x, y, cx, cy, a, b, p=2):  # superelipse: p=2 elipse, maior = mais quadrada
    return (np.abs((x - cx) / a) ** p + np.abs((y - cy) / b) ** p) < 1

def partes(c, lab, fr):
    """Músculo individual dentro de cada zona (lado, cabeça do músculo, gomo do abdômen): vira linha escura entre eles."""
    x = np.abs(c[:, 0]); y = c[:, 1]; side = (c[:, 0] > 0).astype(int); sub = np.zeros(len(lab), int)
    def put(zone, mask, base):
        m = (lab == Z[zone]) & mask; sub[m] = np.broadcast_to(base, len(lab))[m]
    one = np.ones(len(lab), bool)
    put('peito', one, 1); put('ombros', one, 3); put('gluteo', one, 5)
    row = np.clip(np.floor((y - 0.545) / 0.038), 0, 3).astype(int)
    put('abdomen', x < 0.047, 10 + row * 2); put('abdomen', x >= 0.047, 30)
    trap = (x / 0.12 + np.abs(y - 0.80) / 0.10) < 1
    put('costas', trap, 50); put('costas', ~trap, 52); put('costas', ~trap & (x < 0.05) & (y < 0.64), 54)
    cx = 0.085 + 0.0 * x
    put('quadriceps', x - cx > 0.018, 70); put('quadriceps', np.abs(x - cx) <= 0.018, 72); put('quadriceps', x - cx < -0.018, 74)
    put('posterior', x > 0.085, 80); put('posterior', x <= 0.085, 82)
    put('panturrilha', x > 0.094, 90); put('panturrilha', x <= 0.094, 92)
    for zone in ('biceps', 'triceps', 'antebraco'): put(zone, one, 100)
    return sub * 2 + side

def relabel(v, f, old):
    c = v[f].mean(1); x = np.abs(c[:, 0]); y = c[:, 1]
    arm = np.isin(old, [Z['biceps'], Z['triceps'], Z['antebraco']])
    lab = np.where(arm, old, NEUTRO)
    body = ~arm & (x < 0.14) | (~arm & (y > 0.69) & (y < 0.88) & (x < 0.25))  # tronco, pernas e ombros (sem mãos e pés)
    torso = body & (y > 0.52)
    legs = body & (y <= 0.52) & (x < 0.14)
    fr = np.zeros(len(f), bool)
    fr |= front_of(c, torso & (y > 0.52), y); fr |= front_of(c, legs & (y > 0.06), y)
    # ombro (deltoide): calota arredondada em volta da articulação
    delt = ell(x, y, 0.172, 0.768, 0.062, 0.078) & (x > 0.105) & body & ~arm
    lab[delt] = Z['ombros']
    # frente do tronco
    lab[torso & fr & ~delt & ell(x, y, 0.062, 0.752, 0.064, 0.063, 2.6)] = Z['peito']
    lab[torso & fr & ~delt & ell(x, y, 0.0, 0.612, 0.088, 0.078, 3.2)] = Z['abdomen']
    # costas: do trapézio até a lombar, menos ombro e glúteo
    top = 0.862 - 0.35 * np.clip(x - 0.03, 0, None)
    glute = ell(x, y, 0.058, 0.492, 0.068, 0.075, 2.4) & (y < 0.57)
    back = torso & ~fr & ~delt & (y > 0.545) & (y < top) & (x < 0.14)
    lab[back] = Z['costas']
    lab[body & ~fr & glute & (y <= 0.58)] = Z['gluteo']
    # pernas
    fold = 0.445 + 0.45 * np.clip(x - 0.015, 0, None)          # dobra da virilha, sobe para fora
    kneeF = 0.262 + 0.035 * np.clip(np.abs(x - 0.085) / 0.045, 0, 1) ** 2  # fim da coxa arredondado, sobe nas laterais
    lab[legs & fr & (y < fold) & (y > kneeF + 0.0)] = Z['quadriceps']
    lab[legs & ~fr & (y < 0.428) & (y > kneeF) & ~glute] = Z['posterior']
    calf = ell(x, y, 0.094, 0.19, 0.066, 0.092, 2.2)  # barriga da panturrilha: larga em cima, afina até o tornozelo
    lab[legs & ~fr & (y < 0.238) & calf] = Z['panturrilha']
    return lab, partes(c, lab, fr)

def smooth(v, f, lab, passes=3):
    key = np.round(v * 1e5).astype(np.int64); _, vid = np.unique(key, axis=0, return_inverse=True); vid = vid.reshape(-1); F = vid[f]
    e = np.sort(np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1); fi = np.tile(np.arange(len(f)), 3)
    o = np.lexsort((e[:, 1], e[:, 0])); e = e[o]; fi = fi[o]
    same = np.all(e[1:] == e[:-1], 1); a = fi[:-1][same]; b = fi[1:][same]
    A = np.concatenate([a, b]); B = np.concatenate([b, a])
    for _ in range(passes):
        n = len(ZONES) + 1; cnt = np.zeros((len(f), n), int); np.add.at(cnt, (A, lab[B]), 1)
        best = cnt.argmax(1); take = cnt[np.arange(len(f)), best] > cnt[np.arange(len(f)), lab] + 0
        lab = np.where(take & (cnt.sum(1) >= 2), best, lab)
    return lab

def write(path, v, N, f, lab):
    gl = {'asset': {'version': '2.0', 'generator': 'Mol boneco'}, 'scene': 0, 'scenes': [{'nodes': []}], 'nodes': [], 'meshes': [], 'accessors': [], 'bufferViews': [], 'buffers': []}
    blob = bytearray()
    def add(arr, ct, typ, tg, mm=False):
        while len(blob) % 4: blob.append(0)
        gl['bufferViews'].append({'buffer': 0, 'byteOffset': len(blob), 'byteLength': arr.nbytes, 'target': tg}); blob.extend(arr.tobytes())
        a = {'bufferView': len(gl['bufferViews']) - 1, 'componentType': ct, 'count': len(arr), 'type': typ}
        if mm: a['min'] = arr.min(0).tolist(); a['max'] = arr.max(0).tolist()
        gl['accessors'].append(a); return len(gl['accessors']) - 1
    for i, name in enumerate(ZONES + ['neutro', 'linhas']):
        ff = f[lab == i]; used, inv = np.unique(ff, return_inverse=True)
        idx = inv.reshape(-1).astype(np.uint16 if len(used) < 65536 else np.uint32)
        p = add(v[used].astype(np.float32), 5126, 'VEC3', 34962, True); n = add(N[used].astype(np.float32), 5126, 'VEC3', 34962)
        ix = add(idx, 5123 if idx.dtype == np.uint16 else 5125, 'SCALAR', 34963)
        gl['meshes'].append({'name': name, 'primitives': [{'attributes': {'POSITION': p, 'NORMAL': n}, 'indices': ix}]})
        gl['nodes'].append({'name': name, 'mesh': i}); gl['scenes'][0]['nodes'].append(i); print(name, len(ff))
    while len(blob) % 4: blob.append(0)
    gl['buffers'].append({'byteLength': len(blob)})
    js = json.dumps(gl, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
    with open(path, 'wb') as o:
        o.write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(blob))); o.write(struct.pack('<II', len(js), 0x4E4F534A)); o.write(js)
        o.write(struct.pack('<II', len(blob), 0x004E4942)); o.write(blob)

def weld(v, N, f, old):
    key = np.round(v * 1e5).astype(np.int64); _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True)
    return v[first], N[first], inv.reshape(-1)[f], old

def refine(v, N, f, old, thr=0.0035, rounds=4):
    for r in range(rounds):
        lab, sub = relabel(v, f, old); key = lab * 1000 + sub
        vl = [set() for _ in range(len(v))]
        for t in range(len(f)):
            for k in f[t]: vl[k].add(key[t])
        bv = np.array([len(s) > 1 for s in vl])
        e = lambda a, b: np.linalg.norm(v[a] - v[b], axis=1)
        mark = {}
        cand = np.where(bv[f].any(1))[0]
        for t in cand:
            a, b, c = f[t]
            for p, q in ((a, b), (b, c), (c, a)):
                if np.linalg.norm(v[p] - v[q]) > thr: mark[(min(p, q), max(p, q))] = None
        if not mark: break
        nv = [v]; nn = [N]; base = len(v)
        for i, k in enumerate(mark): mark[k] = base + i
        ks = np.array(list(mark.keys())); nv.append((v[ks[:, 0]] + v[ks[:, 1]]) / 2)
        m = N[ks[:, 0]] + N[ks[:, 1]]; nn.append(m / np.linalg.norm(m, axis=1, keepdims=True).clip(1e-9))
        nf = []; no = []
        for t in range(len(f)):
            a, b, c = f[t]; mk = [mark.get((min(a, b), max(a, b))), mark.get((min(b, c), max(b, c))), mark.get((min(c, a), max(c, a)))]
            n = sum(x is not None for x in mk); o = old[t]
            if n == 0: nf.append((a, b, c)); no.append(o); continue
            tri = [a, b, c]
            if n == 3:
                ab, bc, ca = mk; out = [(a, ab, ca), (ab, b, bc), (ca, bc, c), (ab, bc, ca)]
            else:
                # gira até a(s) aresta(s) marcada(s) ficar(em) em ab (n=1) ou ab e bc (n=2)
                for _ in range(3):
                    mk_ = [mk[0] is not None, mk[1] is not None, mk[2] is not None]
                    if (n == 1 and mk_[0]) or (n == 2 and mk_[0] and mk_[1]): break
                    tri = tri[1:] + tri[:1]; mk = mk[1:] + mk[:1]
                a, b, c = tri
                if n == 1: out = [(a, mk[0], c), (mk[0], b, c)]
                else: out = [(mk[0], b, mk[1]), (a, mk[0], mk[1]), (a, mk[1], c)]
            nf += out; no += [o] * len(out)
        v = np.vstack(nv); N = np.vstack(nn); f = np.array(nf); old = np.array(no)
        print('rodada', r, len(f), 'triângulos')
    return v, N, f, old

if __name__ == '__main__':
    v, N, f, old = read_glb(sys.argv[1]); v, N, f, old = weld(v, N, f, old); v, N, f, old = refine(v, N, f, old)
    lab, sub = relabel(v, f, old); key = lab * 1000 + sub
    vl = [set() for _ in range(len(v))]
    for t in range(len(f)):
        for k in f[t]: vl[k].add(key[t])
    touch = np.array([max(len(vl[k]) for k in tri) > 1 for tri in f])
    lab = np.where(touch & (lab != NEUTRO), LINHAS, lab)  # faixa fina escura entre músculos e em volta deles
    if len(sys.argv) > 3: np.savez(sys.argv[3], v=v, f=f, lab=lab)
    write(sys.argv[2], v, N, f, lab)
