"""Divide o corpo nas 11 zonas do mapa muscular por regras de posição.
Vale para o modelo do Hitem3D: pose em A, frente = +z, altura 1 (y de -0,5 a 0,5)."""
import numpy as np

ZONES = ['peito', 'costas', 'ombros', 'abdomen', 'biceps', 'triceps', 'antebraco', 'quadriceps', 'posterior', 'gluteo', 'panturrilha']
Z = {n: i for i, n in enumerate(ZONES)}


def label_faces(v, f):
    c = v[f].mean(1); x = np.abs(c[:, 0]); y = c[:, 1]; z = c[:, 2]
    lab = np.full(len(f), -1)

    def front_of(mask, key, width=0.01):
        # frente = mais à frente que o meio (z) da fatia; fatias por 'key', lados separados
        out = np.zeros(len(f), bool)
        for side in (c[:, 0] > 0, c[:, 0] <= 0):
            m = mask & side
            if not m.any(): continue
            idx_all = np.where(m)[0]; b = np.floor(key[m] / width).astype(int)
            order = np.argsort(b); bs = b[order]; cuts = np.flatnonzero(np.diff(bs)) + 1
            for idx in np.split(idx_all[order], cuts):
                mid = (z[idx].min() + z[idx].max()) / 2
                out[idx] = z[idx] > mid
        return out

    # braço: por fora da linha do tronco; eixo ombro -> cotovelo -> punho
    S = np.array([0.165, 0.28]); E = np.array([0.225, 0.135]); W = np.array([0.305, 0.02])
    axis = (W - S) / np.linalg.norm(W - S)
    t = (np.stack([x, y], 1) - S) @ axis; tE = (E - S) @ axis; tW = (W - S) @ axis
    arm = (y < 0.225) & (x > 0.124 + np.clip(0.22 - y, 0, None) * 0.3) & (y > -0.12)
    delt = (np.hypot(x - 0.168, y - 0.272) < 0.062) & (x > 0.122)
    torso = ~arm & ~delt & (y > -0.02)
    legs = ~arm & (y <= 0.06)

    fa = front_of(arm & ~delt, t)
    lab[arm & (t < tE) & fa] = Z['biceps']; lab[arm & (t < tE) & ~fa] = Z['triceps']
    lab[arm & (t >= tE + 0.01) & (t < tW)] = Z['antebraco']
    lab[delt] = Z['ombros']

    ft = front_of(torso & (y > 0.04), y)
    lab[torso & ft & (y >= 0.18) & (y < 0.335)] = Z['peito']
    lab[torso & ft & (y >= 0.035) & (y < 0.18) & (x < 0.125)] = Z['abdomen']
    lab[torso & ~ft & (y >= 0.055) & (y < 0.375) & (lab < 0)] = Z['costas']

    fl = front_of(legs & (y > -0.46), y)
    lab[legs & ~fl & (y >= -0.075) & (y < 0.055) & (x < 0.17)] = Z['gluteo']
    lab[legs & fl & (y >= -0.245) & (y < -0.02)] = Z['quadriceps']
    lab[legs & ~fl & (y >= -0.245) & (y < -0.075)] = Z['posterior']
    lab[legs & (y >= -0.43) & (y < -0.275)] = Z['panturrilha']
    return lab
