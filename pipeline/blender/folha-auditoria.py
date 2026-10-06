# claude---(leva-cores)
# python folha-auditoria.py <pasta-renders> <saida.png> <bey> <pasta-fotos>
# Linha 1: render antes (cima, 3/4, lado, se houver <bey>/antes); linha 2: render atual; linha 3: fotos de referência.
import glob
import os
import sys

from PIL import Image, ImageDraw

ren, saida, bey, fotos = sys.argv[1:5]
W, H = 480, 405
VISTAS = ('cima', 'tres-quartos', 'lado')
antes = os.path.exists(f'{ren}/{bey}/antes')
linhas = 3 if antes else 2
folha = Image.new('RGB', (W * 4, H * linhas), (20, 20, 20))
d = ImageDraw.Draw(folha)
for r, pasta in enumerate((f'{ren}/{bey}/antes', f'{ren}/{bey}') if antes else (f'{ren}/{bey}',)):
    for k, n in enumerate(VISTAS):
        im = Image.open(f'{pasta}/{n}.png').convert('RGB').crop((160, 0, 800, 540)).resize((W, H))
        folha.paste(im, (W * k, H * r))
    d.text((4, H * r + 4), f'{bey} ' + ('antes' if antes and r == 0 else 'depois'), fill=(255, 255, 0))
pref = ['perspectiva-1', 'cima-1', 'pecas-1', 'lado-1', 'pecas-2', 'pecas-3', 'baixo-1', 'ponta-1']
ok = []
for p in pref:  # qualquer extensão, na pasta das fotos do lote ou na de fotos-medidas
    achou = glob.glob(f'{fotos}/fotos/{p}.*') + glob.glob(f'{fotos}/{p}.*')
    if achou:
        ok.append((p, achou[0]))
for k, (p, f) in enumerate(ok[:4]):
    im = Image.open(f).convert('RGB')
    im.thumbnail((W, H))
    folha.paste(im, (W * k, H * (linhas - 1)))
    d.text((W * k + 4, H * (linhas - 1) + 4), p, fill=(255, 255, 0))
folha.save(saida)
