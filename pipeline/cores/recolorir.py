# claude---(leva-cores)
# Recolore o emblema de face do dump quando o brinquedo real tem outras cores: cada cor da paleta do PNG (a do fundo e as do desenho)
# vai para a cor nova, com mistura suave nas bordas. É arte, não física.  python recolorir.py   (grava os PNG em acervo/modelagem/_cores)
import os
import sys

import numpy as np
from PIL import Image

DUMP = 'D:/beyblade/acervo/dump-3ds/obj/parts'
SAIDA = 'D:/beyblade/acervo/modelagem/_cores'

# nome de saída -> (PNG do dump, [(cor antiga, cor nova), ...]); a cor real vem da foto citada
RECOLORIDOS = {
    # Beat Lynx: face âmbar com o lince marrom-escuro (lote-4/beat-lynx-th170wd/fotos/cima-1.jpg); o dump 0B tem fundo ouro
    'fo-lynx': ('FO_Lynx/FO_Lynx0B.png', [((214, 178, 66), (236, 140, 24)), ((132, 81, 33), (86, 38, 14))]),
    # Blitz Striker: face azul-marinho com o unicórnio laranja (lote-4/blitz-striker-100rsf/fotos/cima-1.jpg)
    'fo-striker': ('FO_Striker_baku/FO_Striker_baku0A.png', [((86, 103, 176), (18, 28, 72)), ((255, 214, 0), (244, 128, 34)), ((119, 192, 67), (250, 172, 60))]),
    # Earth Eagle: face vermelha com a águia escura (lote-1/earth-eagle-145wd/fotos/cima-1.jpg)
    'fo-eagle': ('FO_Eagle/FO_Eagle0A.png', [((181, 32, 33), (181, 32, 33)), ((66, 0, 66), (18, 0, 24)), ((255, 182, 16), (40, 14, 52))]),
    # Storm Pegasus: fundo azul, cabeça branca de contorno vermelho, asas vermelhas (lote-1/storm-pegasus-105rf/fotos/lado-1.jpg; a pasta referencias-dono/pegasus é o Big Bang Pegasis, não o Storm)
    'fo-pegasus-storm': ('FO_Pegasus_baku/FO_Pegasus_baku0A.png', [((139, 209, 244), (24, 64, 190)), ((0, 93, 170), (226, 38, 28)), ((237, 24, 73), (236, 52, 40))]),
    # Wing Pegasis: face azul-marinho quase preta com as asas bege (lote-2/wing-pegasis-90wf/fotos/pecas-1.jpg)
    'fo-pegasus-wing': ('FO_Pegasus_4D/FO_Pegasus_4D0A.png', [((0, 113, 189), (20, 18, 66)), ((255, 255, 255), (206, 190, 172)), ((0, 85, 165), (60, 56, 110)), ((231, 28, 140), (120, 100, 120)), ((132, 134, 140), (150, 140, 130))]),
}


# miolo do desenho (fundo que não toca a borda) -> cor
INTERIOR = {'fo-pegasus-storm': (250, 248, 246)}


def recolorir(origem, pares, interior=None):
    a = np.asarray(Image.open(origem).convert('RGBA'), dtype=np.float64)
    rgb = a[..., :3]
    antigas = np.array([p[0] for p in pares], float)
    novas = np.array([p[1] for p in pares], float)
    d2 = ((rgb[..., None, :] - antigas) ** 2).sum(-1) + 1.0
    w = 1.0 / d2 ** 2
    w /= w.sum(-1, keepdims=True)
    saida = (w[..., None] * novas).sum(-2)
    if interior:  # a cor do fundo que não toca a borda (o cavalo do Storm Pegasus) vira `interior`
        perto = ((rgb - antigas[0]) ** 2).sum(-1) < 40 ** 2
        fora = np.zeros_like(perto)
        h, w_ = perto.shape
        pilha = [(y, x) for y in range(h) for x in (0, w_ - 1)] + [(y, x) for x in range(w_) for y in (0, h - 1)]
        while pilha:
            y, x = pilha.pop()
            if 0 <= y < h and 0 <= x < w_ and perto[y, x] and not fora[y, x]:
                fora[y, x] = True
                pilha += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
        saida[perto & ~fora] = interior
    return Image.fromarray(np.dstack([saida, a[..., 3]]).clip(0, 255).astype(np.uint8), 'RGBA')


if __name__ == '__main__':
    os.makedirs(SAIDA, exist_ok=True)
    for nome, (png, pares) in RECOLORIDOS.items():
        recolorir(f'{DUMP}/{png}', pares, INTERIOR.get(nome)).save(f'{SAIDA}/rec-{nome}.png')
        print(nome)
