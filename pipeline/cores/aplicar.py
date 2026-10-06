# claude---(leva-cores)
# python aplicar.py [bey ...]   (sem argumento: todos da RECEITA)
# Lê o glb original de cada bey pronto (acervo/modelagem/<bey>/<bey>.antes-cores.glb; a 1ª vez copia o atual para lá), aplica a
# receita (receitas.py) e grava o resultado em <bey>/<bey>.glb, que o `npm run pipeline:modelos` instala. Idempotente.
import os
import shutil
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glb_cores as g  # noqa: E402
from receitas import ACERVO, RECEITA  # noqa: E402


def aplicar(bey):
    pasta = f'{ACERVO}/{bey}'
    atual, antes = f'{pasta}/{bey}.glb', f'{pasta}/{bey}.antes-cores.glb'
    if not os.path.exists(antes):
        shutil.copyfile(atual, antes)
    j, bn = g.ler(antes)
    for passo in RECEITA[bey]:
        if passo[0] == 'emblema':
            g.emblema_na_face(j, bn, passo[1], passo[2])
        elif passo[0] == 'cor':
            g.cor_do_material(j, passo[1], passo[2], **(passo[3] if len(passo) > 3 else {}))
        elif passo[0] == 'imagem':
            g.troca_imagem(j, bn, passo[1], passo[2])
    g.gravar(atual, j, bn)
    print(bey, 'ok')


if __name__ == '__main__':
    for b in sys.argv[1:] or list(RECEITA):
        aplicar(b)
