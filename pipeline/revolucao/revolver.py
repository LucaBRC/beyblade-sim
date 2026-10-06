# claude---(metal-pecas)
# Perfil 2D (r, y) -> sólido de revolução fechado (STL binário em mm, Y para cima, eixo em x = z = 0). Só numpy.
# O contorno é uma curva fechada (o último ponto liga ao primeiro): nas pontas que tocam o eixo (r = 0) os polos são um vértice só
# (leque, sem triângulo degenerado); o segmento que fica sobre o eixo não gera superfície.
import math
import struct

import numpy as np

N_AZIMUTE = 128  # o mesmo n dos contornos gerados (pipeline/medir-contornos.ts)


def arco(centro_y, raio, graus0, graus1, passos):
    """Pontos (r, y) de um arco de esfera centrado no eixo: o ângulo é o polar a partir do fundo (0° = ponto mais baixo)."""
    pts = []
    for i in range(passos + 1):
        a = math.radians(graus0 + (graus1 - graus0) * i / passos)
        pts.append((raio * math.sin(a), centro_y - raio * math.cos(a)))
    return pts


def malha(contorno, n=N_AZIMUTE):
    """(vértices Nx3, faces Mx3 com índices) do sólido de revolução, com a orientação para fora."""
    verts, idx = [], []
    for r, y in contorno:
        if r == 0.0:
            idx.append([len(verts)])
            verts.append((0.0, y, 0.0))
        else:
            idx.append(list(range(len(verts), len(verts) + n)))
            verts += [(r * math.cos(2 * math.pi * k / n), y, r * math.sin(2 * math.pi * k / n)) for k in range(n)]
    faces = []
    for i in range(len(contorno)):
        a, b = idx[i], idx[(i + 1) % len(contorno)]
        if len(a) == 1 and len(b) == 1:
            continue
        for k in range(n):
            k1 = (k + 1) % n
            if len(a) == 1:
                faces.append((a[0], b[k], b[k1]))
            elif len(b) == 1:
                faces.append((a[k], b[0], a[k1]))
            else:
                faces.append((a[k], b[k], b[k1]))
                faces.append((a[k], b[k1], a[k1]))
    v, f = np.array(verts), np.array(faces)
    if volume(v, f) < 0:
        f = f[:, ::-1]
    return v, f


def volume(v, f):
    """mm³ pela divergência (positivo = normais para fora)."""
    a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]
    return float(np.einsum('ij,ij->i', a, np.cross(b, c)).sum() / 6.0)


def confere(v, f):
    """Toda aresta em exatamente 2 faces, em sentidos opostos, e volume > 0 (para o pipeline medir por divergência)."""
    arestas = {}
    for t in f:
        for i in range(3):
            e = (int(t[i]), int(t[(i + 1) % 3]))
            arestas[e] = arestas.get(e, 0) + 1
    ruins = [e for e, c in arestas.items() if c != 1 or arestas.get((e[1], e[0]), 0) != 1]
    return len(ruins) == 0 and volume(v, f) > 0, len(ruins)


def escrever_stl(caminho, v, f):
    t = v[f].astype('<f4')
    n = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0])
    n = (n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-30)).astype('<f4')
    with open(caminho, 'wb') as h:
        h.write(b'claude---(metal-pecas) revolucao'.ljust(80, b'\0'))
        h.write(struct.pack('<I', len(f)))
        reg = np.zeros(len(f), dtype=[('n', '<f4', 3), ('v', '<f4', (3, 3)), ('a', '<u2')])
        reg['n'], reg['v'] = n, t
        h.write(reg.tobytes())
