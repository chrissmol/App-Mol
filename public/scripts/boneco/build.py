"""Gera o boneco leve do app a partir do GLB do Hitem3D (2 mi de triângulos).
Uso: python3 -I build.py entrada.glb saida.glb [triangulos=40000]
1) reduz para ~400 mil; 2) divide nas zonas; 3) reduz cada zona sem mexer na borda
(as bordas ficam lisas e sem fresta); 4) grava um GLB com uma malha por zona + 'neutro'."""
import sys, json, struct, numpy as np, trimesh, fast_simplification, pyfqmr
from scipy.spatial import cKDTree
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from segment import ZONES, label_faces

src, out = sys.argv[1], sys.argv[2]
target = int(sys.argv[3]) if len(sys.argv) > 3 else 40000
m = trimesh.load(src, force='mesh'); m.merge_vertices()
v, f = fast_simplification.simplify(m.vertices.astype(np.float32), m.faces, target_count=400000)
mid = trimesh.Trimesh(v, f, process=False)
lab = label_faces(v, f)
normals_tree = cKDTree(v); mid_normals = mid.vertex_normals
floor = v[:, 1].min()

gl = {'asset': {'version': '2.0', 'generator': 'Mol boneco'}, 'scene': 0, 'scenes': [{'nodes': []}], 'nodes': [], 'meshes': [], 'accessors': [], 'bufferViews': [], 'buffers': []}
blob = bytearray()

def add(arr, ctype, typ, target_kind, minmax=False):
    while len(blob) % 4: blob.append(0)
    gl['bufferViews'].append({'buffer': 0, 'byteOffset': len(blob), 'byteLength': arr.nbytes, 'target': target_kind}); blob.extend(arr.tobytes())
    a = {'bufferView': len(gl['bufferViews']) - 1, 'componentType': ctype, 'count': len(arr), 'type': typ}
    if minmax: a['min'] = arr.min(0).tolist(); a['max'] = arr.max(0).tolist()
    gl['accessors'].append(a); return len(gl['accessors']) - 1

total = 0
for i, name in enumerate(ZONES + ['neutro']):
    ff = f[lab == (i if i < len(ZONES) else -1)]
    used, inv = np.unique(ff, return_inverse=True)
    s = pyfqmr.Simplify(); s.setMesh(v[used], inv.reshape(-1, 3))
    s.simplify_mesh(target_count=max(200, int(target * len(ff) / len(f))), aggressiveness=7, preserve_border=True, verbose=False)
    pv, pf, _ = s.getMesh()
    nor = mid_normals[normals_tree.query(pv)[1]].astype(np.float32)  # normal do corpo inteiro: costura invisível
    pos = (pv - [0, floor, 0]).astype(np.float32)  # pés em y = 0
    idx = pf.reshape(-1).astype(np.uint16 if len(pv) < 65536 else np.uint32)
    p = add(pos, 5126, 'VEC3', 34962, True); n = add(nor, 5126, 'VEC3', 34962)
    ix = add(idx, 5123 if idx.dtype == np.uint16 else 5125, 'SCALAR', 34963)
    gl['meshes'].append({'name': name, 'primitives': [{'attributes': {'POSITION': p, 'NORMAL': n}, 'indices': ix}]})
    gl['nodes'].append({'name': name, 'mesh': i}); gl['scenes'][0]['nodes'].append(i)
    total += len(pf); print(name, len(pf))
while len(blob) % 4: blob.append(0)
gl['buffers'].append({'byteLength': len(blob)})
js = json.dumps(gl, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
with open(out, 'wb') as o:
    o.write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(blob)))
    o.write(struct.pack('<II', len(js), 0x4E4F534A)); o.write(js)
    o.write(struct.pack('<II', len(blob), 0x004E4942)); o.write(blob)
print(out, total, 'triângulos', 28 + len(js) + len(blob), 'bytes')
