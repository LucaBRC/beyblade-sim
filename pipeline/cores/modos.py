# claude---(modos-malhas)
# python modos.py   Os glb de modo (pipeline/modelos-modos.ts) com as cores e os emblemas do glb de fábrica (aplicar.py). A face bolt é a mesma peça nos
# dois modos: as primitivas da face que o de fábrica tem e o de modo não (o emblema, o decalque) passam do de fábrica para o de modo, com material e
# textura; depois, os passos 'cor' da receita do bey (receitas.py). Lê <modo>.antes-cores.glb (a 1ª vez copia o atual para lá): idempotente.
# Nenhum vértice existente muda; erro se a primitiva-base da face não for igual nos dois (a face do modo não é a de fábrica).
import json
import os
import shutil
import sys

import numpy as np

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glb_cores as g  # noqa: E402
from receitas import ACERVO, RECEITA  # noqa: E402

# bey → (glb de fábrica, glb do modo), relativos ao acervo/modelagem (os mesmos de MODELOS_PRONTOS e MODELOS_DE_MODO)
MODOS = {
    'death-quetzalcoatl-125rdf': ('death-quetzalcoatl-125rdf/death-quetzalcoatl-125rdf.glb', 'death-quetzalcoatl-125rdf/death-quetzalcoatl-125rdf-defesa.glb'),
    'duo-uranus-230wd': ('duo-uranus-230wd/duo-uranus-230wd.glb', 'duo-uranus-230wd/duo-uranus-230wd-modo-trocado.glb'),
    'flash-sagittario-230wd': ('flash-sagittario-230wd/flash-sagittario-230wd.glb', 'flash-sagittario-230wd/flash-sagittario-230wd-ataque.glb'),
    'phantom-orion-b-d': ('phantom-orion-b-d/phantom-orion-b-d.glb', 'phantom-orion-b-d/phantom-orion-b-d-ataque.glb'),
    'omega-dragonis-85xf': ('omega-dragonis-85xf/omega-dragonis-85xf.glb', 'omega-dragonis-85xf/omega-dragonis-85xf-barrage.glb'),
    'kreis-cygnus-145wd': ('kreis-cygnus-145wd/kreis-cygnus-145wd.glb', 'kreis-cygnus-145wd/kreis-cygnus-145wd-ataque.glb'),
    'lightning-l-drago-100hf': ('lightning-l-drago-100hf/lightning-l-drago-100hf.glb', 'lightning-l-drago-100hf/lightning-l-drago-100hf-rapido.glb'),
}


def _copia_acessor(fj, fbn, i, mj, mbn, alvo):
    a = fj['accessors'][i]
    return g._novo_acessor(mj, mbn, g._acessor(fj, fbn, i).copy(), a['type'], a['componentType'], alvo)


def _copia_textura(fj, fbn, ti, mj, mbn):
    t = fj['textures'][ti]
    img = fj['images'][t['source']]
    bv = fj['bufferViews'][img['bufferView']]
    dados = bytes(fbn[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']])
    mj.setdefault('images', []).append({'bufferView': g._acrescentar(mj, mbn, dados), 'mimeType': img.get('mimeType', 'image/png')})
    nova = {'source': len(mj['images']) - 1}
    if 'sampler' in t:
        mj.setdefault('samplers', []).append(dict(fj['samplers'][t['sampler']]))
        nova['sampler'] = len(mj['samplers']) - 1
    mj.setdefault('textures', []).append(nova)
    return len(mj['textures']) - 1


def _copia_material(fj, fbn, mi, mj, mbn):
    m = json_copia(fj['materials'][mi])
    cor = m.get('pbrMetallicRoughness', {}).get('baseColorTexture')
    if cor is not None:
        cor['index'] = _copia_textura(fj, fbn, cor['index'], mj, mbn)
    for k in ('normalTexture', 'occlusionTexture', 'emissiveTexture'):
        if k in m:
            raise ValueError(f"material {m['name']}: {k} não suportado")
    mj['materials'].append(m)
    return len(mj['materials']) - 1


def json_copia(x):
    return json.loads(json.dumps(x))


def _malha_da_face(j):
    nos = [n for n in j['nodes'] if n.get('name', '').startswith('fo-') and 'mesh' in n]
    if len(nos) != 1:
        raise ValueError(f'esperava 1 nó de face com malha, achei {[n.get("name") for n in nos]}')
    return nos[0]['name'], j['meshes'][nos[0]['mesh']]


def passar_face(fj, fbn, mj, mbn):
    """As primitivas da face do de fábrica que faltam no de modo (por nome de material); devolve os nomes passados."""
    nf, face_f = _malha_da_face(fj)
    nm, face_m = _malha_da_face(mj)
    if nf != nm:
        raise ValueError(f'face {nf} ≠ {nm}')
    base_f, base_m = face_f['primitives'][0], face_m['primitives'][0]
    pf = g._acessor(fj, fbn, base_f['attributes']['POSITION'])
    pm = g._acessor(mj, mbn, base_m['attributes']['POSITION']).copy()  # cópia: a vista prenderia o bytearray, que cresce abaixo
    if pf.shape != pm.shape or not np.allclose(pf, pm, atol=1e-6):
        raise ValueError(f'{nf}: a primitiva-base da face difere entre o de fábrica e o de modo')
    tem = {mj['materials'][p['material']]['name'] for p in face_m['primitives']}
    passadas = []
    for p in face_f['primitives']:
        nome = fj['materials'][p['material']]['name']
        if nome in tem:
            continue
        nova = {'attributes': {k: _copia_acessor(fj, fbn, i, mj, mbn, 34962) for k, i in p['attributes'].items()}}
        if 'indices' in p:
            nova['indices'] = _copia_acessor(fj, fbn, p['indices'], mj, mbn, 34963)
        if 'mode' in p:
            nova['mode'] = p['mode']
        existente = next((i for i, m in enumerate(mj['materials']) if m.get('name') == nome), None)
        nova['material'] = existente if existente is not None else _copia_material(fj, fbn, p['material'], mj, mbn)
        face_m['primitives'].append(nova)
        passadas.append(nome)
    return passadas


def aplicar(bey):
    fab, modo = (f'{ACERVO}/{x}' for x in MODOS[bey])
    antes = modo[:-4] + '.antes-cores.glb'
    if not os.path.exists(antes):
        shutil.copyfile(modo, antes)
    fj, fbn = g.ler(fab)
    mj, mbn = g.ler(antes)
    passadas = passar_face(fj, fbn, mj, mbn)
    cores = [p for p in RECEITA.get(bey, []) if p[0] == 'cor']
    for p in cores:
        g.cor_do_material(mj, p[1], p[2], **(p[3] if len(p) > 3 else {}))
    g.gravar(modo, mj, mbn)
    print(bey, 'face:', passadas, 'cores:', [p[1] for p in cores])


if __name__ == '__main__':
    for b in sys.argv[1:] or list(MODOS):
        aplicar(b)
