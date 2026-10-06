# claude---(cores-2)
# Emblema do face bolt do Counter Leone, DESENHADO por este script (Pillow): leão de frente, vermelho, com coroa, sobre o hexágono turquesa.
#   python emblema_counter_leone.py   (grava acervo/modelagem/_cores/emb-counter-leone.png; a chave `png` do bey está em blender/paleta_cores_2.py)
# Fonte do desenho: a Fandom (Face_Bolt_-_Counter_Leone, via busca de 06-10-2026) diz que este face bolt traz "Leo" com o leão virado para a
# FRENTE (o Leone I é de perfil) e as letras L E O com uma estrela embaixo; a conferência de cor da leva-dump-combos (CounterLeoneHasbro.jpg) diz
# face turquesa e leão vermelho-escuro coroado. Nenhum rip tem essa arte na cor certa: o atlas do DS (ds_metal-fusion-cyber-pegasus/texturas/
# 583604_Face_Bolt_Counter_Leone.png, 128x64, tingido de verde-água) e a arte do golpe especial do Wii (wii_battle-fortress/texturas/
# 497130_Special_Moves_Counter_Leone.png) só confirmam o desenho (juba em coroa, rosto de frente). aproximação: é uma estilização, não a
# arte original; a coroa dourada e a falta das letras LEO são escolha de arte. Convenção do dump: u = x / 16,05 mm + 0,5, hexágono de ponta
# para cima com circunraio de 7,66 mm; o que fica fora do hexágono não aparece no jogo.
import math
import os

from PIL import Image, ImageDraw

SAIDA = 'D:/beyblade/acervo/modelagem/_cores'
S = 1024                     # tela de desenho (sai em 512)
C = S / 2
RAIO_HEX = 7.66 * S / 16.05  # 489 px

FUNDO, CENTRO, ARO = (12, 104, 116), (44, 192, 198), (200, 244, 244)
VERM_ESC, VERM, VERM_CL, ROSA = (116, 10, 18), (176, 24, 30), (222, 44, 40), (238, 104, 80)
CONTORNO, NARIZ, OLHO, DENTE = (58, 0, 8), (70, 5, 10), (255, 226, 130), (255, 248, 232)
OURO, OURO_CONTORNO = (248, 200, 50), (118, 62, 6)


def hexagono(r):
    return [(C + r * math.cos(math.radians(-90 + 60 * i)), C + r * math.sin(math.radians(-90 + 60 * i))) for i in range(6)]


def estrela(cx, cy, ro, ri, n):
    """Juba: n pontas (n par: uma aponta para cima e outra para baixo), raio externo ro, interno ri."""
    return [(cx + (ro if i % 2 == 0 else ri) * math.cos(math.radians(-90 + i * 180 / n)),
             cy + (ro if i % 2 == 0 else ri) * math.sin(math.radians(-90 + i * 180 / n))) for i in range(2 * n)]


def espelho(pts):
    return [(S - x, y) for x, y in pts]


class Pincel:
    def __init__(self, im):
        self.d = ImageDraw.Draw(im)

    def poligono(self, pts, cor, contorno=CONTORNO, larg=8):
        self.d.polygon(pts, fill=cor)
        self.d.line(pts + [pts[0]], fill=contorno, width=larg, joint='curve')

    def elipse(self, cx, cy, rx, ry, cor, contorno=CONTORNO, larg=8):
        self.d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=cor, outline=contorno, width=larg)

    def par(self, pts, cor, contorno=CONTORNO, larg=8):
        """O mesmo polígono dos dois lados do eixo."""
        self.poligono(pts, cor, contorno, larg)
        self.poligono(espelho(pts), cor, contorno, larg)


def fundo(p):
    for r in range(int(S * 0.75), 0, -4):  # degradê radial: escuro na borda, claro no centro
        t = 1 - r / (S * 0.75)
        cor = tuple(int(a + (b - a) * t) for a, b in zip(FUNDO, CENTRO))
        p.d.ellipse([C - r, C - r, C + r, C + r], fill=cor)
    h = hexagono(RAIO_HEX - 26)
    p.d.line(h + [h[0]], fill=ARO, width=18, joint='curve')


def juba_e_orelhas(p, hy):
    p.poligono(estrela(C, hy, 392, 300, 14), VERM_ESC, CONTORNO, 10)
    p.poligono(estrela(C, hy, 335, 255, 14), VERM, CONTORNO, 8)
    for sinal in (-1, 1):
        p.elipse(C + sinal * 172, 372, 58, 58, VERM_ESC)
        p.elipse(C + sinal * 172, 376, 30, 30, ROSA, contorno=VERM_ESC, larg=4)


def rosto(p):
    p.elipse(C, 560, 185, 215, VERM_CL, larg=10)
    p.elipse(C, 765, 76, 38, VERM)  # queixo
    p.par([(345, 468), (470, 498), (482, 524), (352, 506)], VERM_ESC)  # sobrancelhas
    olho = [(358, 524), (436, 506), (480, 530), (440, 552), (372, 548)]
    p.par(olho, OLHO)
    for x in (438, S - 438):
        p.elipse(x, 529, 13, 17, (40, 0, 0), contorno=(40, 0, 0), larg=2)
    p.d.line([(C, 520), (C, 612)], fill=VERM, width=12)
    for x in (468, 556):  # focinho
        p.elipse(x, 692, 62, 46, ROSA, larg=8)
    p.poligono([(460, 610), (564, 610), (542, 650), (C, 670), (482, 650)], NARIZ, CONTORNO, 6)
    p.d.line([(C, 670), (C, 726), (448, 772)], fill=CONTORNO, width=9, joint='curve')
    p.d.line([(C, 726), (S - 448, 772)], fill=CONTORNO, width=9)
    p.par([(466, 748), (494, 746), (480, 792)], DENTE, CONTORNO, 5)  # presas


def coroa(p):
    pontas = [(398, 304), (398, 214), (452, 264), (C, 188), (S - 452, 264), (S - 398, 214), (S - 398, 304)]
    p.poligono(pontas, OURO, OURO_CONTORNO, 9)
    p.poligono([(398, 300), (S - 398, 300), (S - 398, 348), (398, 348)], OURO, OURO_CONTORNO, 9)
    for x, y in ((398, 214), (C, 188), (S - 398, 214)):
        p.elipse(x, y, 17, 17, (200, 20, 30), contorno=OURO_CONTORNO, larg=4)
    for x in (452, C, S - 452):
        p.elipse(x, 324, 12, 12, (200, 20, 30), contorno=OURO_CONTORNO, larg=3)


def desenhar():
    im = Image.new('RGB', (S, S), FUNDO)
    p = Pincel(im)
    fundo(p)
    juba_e_orelhas(p, 548)
    rosto(p)
    coroa(p)
    return im.resize((S // 2, S // 2), getattr(Image, 'Resampling', Image).LANCZOS)


if __name__ == '__main__':
    os.makedirs(SAIDA, exist_ok=True)
    desenhar().save(f'{SAIDA}/emb-counter-leone.png')
    print('emb-counter-leone.png')
