# claude---(leva-cores)
# Emblema de face sem textura no dump: recorta o hexágono da face numa foto de referência e o leva (homografia pelos 6 vértices)
# ao hexágono do topo do parafuso, em PNG quadrado. Mesma convenção do dump: u = x / LADO_MM + 0.5, v = z / LADO_MM + 0.5
# (x, z no quadro da peça, em mm), com v para baixo; o hexágono do STL tem vértices em ±z (ângulos 30°, 90°, ...).
#   python emblema_hex.py <foto> <saida.png> x0,y0 x1,y1 x2,y2 x3,y3 x4,y4 x5,y5 [encolher%]
# Os vértices são dados em sentido horário na foto, o primeiro vai ao vértice de ângulo -90° (em cima na textura).
import math
import sys

import numpy as np
from PIL import Image

LADO_MM = 16.05  # largura da textura (a do dump, 62,3 por metro)
RAIO_MM = 7.66   # circunraio do hexágono do topo do parafuso (STL do dono, no plano y = 13 mm)
TAM = 256


def hexagono_canonico():
    k = TAM / LADO_MM
    return [(TAM / 2 + k * RAIO_MM * math.cos(math.radians(-90 + 60 * i)),
             TAM / 2 + k * RAIO_MM * math.sin(math.radians(-90 + 60 * i))) for i in range(6)]


def coeficientes(saida, entrada):
    """Mínimos quadrados da homografia saída -> entrada (os 8 coeficientes do PIL)."""
    A, b = [], []
    for (x, y), (X, Y) in zip(saida, entrada):
        A.append([x, y, 1, 0, 0, 0, -x * X, -y * X]); b.append(X)
        A.append([0, 0, 0, x, y, 1, -x * Y, -y * Y]); b.append(Y)
    return np.linalg.lstsq(np.array(A, float), np.array(b, float), rcond=None)[0]


def emblema(foto, vertices, encolher=0.0, tam=TAM):
    """PNG RGB do hexágono da foto; `encolher` (fração) afasta a borda da foto do vértice (a moldura escura não entra)."""
    v = np.array(vertices, float)
    c = v.mean(0)
    v = c + (v - c) * (1 - encolher)
    img = Image.open(foto).convert('RGB')
    return img.transform((tam, tam), Image.PERSPECTIVE, tuple(coeficientes(hexagono_canonico(), v.tolist())), Image.BICUBIC)


if __name__ == '__main__':
    foto, saida = sys.argv[1:3]
    pts = [tuple(float(t) for t in a.split(',')) for a in sys.argv[3:9]]
    enc = float(sys.argv[9]) / 100 if len(sys.argv) > 9 else 0.0
    emblema(foto, pts, enc).save(saida)
