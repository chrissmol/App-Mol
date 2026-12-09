"""Gera v3/src/assets/mapa-muscular.png a partir dos dois desenhos (fontes/cinza.jpg e fontes/colorido.jpg).
Canal R = zona (0 fundo, 1..11 músculos na ordem de ZONAS, 12 corpo sem músculo), canal G = linha escura (0..255).
Uso: python3 -I scripts/boneco/gerar-mapa.py   (precisa de numpy, scipy e pillow)"""
import numpy as np
from pathlib import Path
from PIL import Image
from scipy import ndimage as ndi

AQUI = Path(__file__).parent
ZONAS = ['peito', 'costas', 'ombros', 'abdomen', 'biceps', 'triceps', 'antebraco', 'quadriceps', 'posterior', 'gluteo', 'panturrilha']
COR = np.array([[225, 55, 75], [245, 125, 10], [130, 60, 230], [250, 200, 100], [10, 175, 200], [110, 220, 10], [30, 75, 55], [30, 55, 100], [125, 60, 20], [245, 90, 135], [10, 125, 125]], float)
ESCALA = 0.75

cinza = np.asarray(Image.open(AQUI / 'fontes/cinza.jpg').convert('RGB')).astype(float)
cor = np.asarray(Image.open(AQUI / 'fontes/colorido.jpg').convert('RGB')).astype(float)
lum = cinza @ [0.299, 0.587, 0.114]; H, W = lum.shape

# zona de cada pixel pela cor mais próxima do desenho colorido
d = np.linalg.norm(cor[:, :, None, :] - COR[None, None], axis=3)
zona = np.where((d.min(2) < 75) & ((cor.max(2) - cor.min(2)) > 45), d.argmin(2), -1)
# o vermelho do trapézio (frente) e da escápula (costas) é "costas"; só o peito fica vermelho
cc, n = ndi.label(zona == 0)
for i in range(1, n + 1):
    ys, xs = np.where(cc == i)
    if xs.mean() > W / 2 or (ys.mean() < 0.2 * H and 0.35 * W < xs.mean() < 0.65 * W and len(ys) < 40000): zona[cc == i] = 1

# fundo = parte clara ligada às bordas
cc, _ = ndi.label(lum > 225)
bordas = set(np.unique(np.r_[cc[0], cc[-1], cc[:, 0], cc[:, -1]])) - {0}
fundo = np.isin(cc, list(bordas))
# a linha e a borda do desenho ao lado de um músculo ficam com a zona dele (sem depender de cor)
dist, (iy, ix) = ndi.distance_transform_edt(zona < 0, return_indices=True)
final = np.where((zona >= 0) | ((dist <= 3) & ~fundo & (lum < 200)), zona[iy, ix] + 1, 0)
final = np.where((final == 0) & ~fundo, 12, final)
linha = np.clip((100 - lum) / 45, 0, 1) ** 1.6 * ~fundo  # linha fina e suave: só o traço escuro do desenho

# recorta a área dos dois bonecos e reduz (zona por vizinho mais próximo, linha suavizada)
ys, xs = np.where(~fundo); y0, y1, x0, x1 = ys.min() - 8, ys.max() + 8, xs.min() - 8, xs.max() + 8
w, h = round((x1 - x0) * ESCALA), round((y1 - y0) * ESCALA)
R = Image.fromarray(final[y0:y1, x0:x1].astype('uint8')).resize((w, h), Image.NEAREST)
G = Image.fromarray((linha[y0:y1, x0:x1] * 255).astype('uint8')).resize((w, h), Image.LANCZOS)
saida = AQUI.parent.parent / 'v3/src/assets/mapa-muscular.png'
Image.merge('RGB', (R, G, Image.new('L', (w, h)))).save(saida, optimize=True)
print(saida, w, h, saida.stat().st_size, 'bytes')
