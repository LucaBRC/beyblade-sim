# claude---(leva-cores)
# Edita um .glb pronto (acervo/modelagem/<bey>/<bey>.glb) sem passar pelo Blender: acrescenta o emblema na face e muda cor de
# material. Só cor, textura e emblema; nenhum vértice existente muda (forma, nós e translações ficam como estão).
import json
import math
import struct

import numpy as np

LADO_MM = 16.05       # largura da textura do emblema (como o decalque do dump: u = x / 16,05 mm + 0,5)
ELEVA_M = 0.00005     # o decalque sobe 0,05 mm (o do dump sobe 0,043) para não brigar com o topo
MAGICO = 0x46546C67


def ler(caminho):
    b = open(caminho, 'rb').read()
    n = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + n])
    m = struct.unpack('<I', b[20 + n:24 + n])[0]
    return j, bytearray(b[28 + n:28 + n + m])


def gravar(caminho, j, binario):
    while len(binario) % 4:
        binario.append(0)
    texto = json.dumps(j, separators=(',', ':')).encode()
    texto += b' ' * (-len(texto) % 4)
    total = 12 + 8 + len(texto) + 8 + len(binario)
    with open(caminho, 'wb') as f:
        f.write(struct.pack('<III', MAGICO, 2, total))
        f.write(struct.pack('<II', len(texto), 0x4E4F534A) + texto)
        f.write(struct.pack('<II', len(binario), 0x004E4942) + bytes(binario))


def _acessor(j, bn, i):
    a = j['accessors'][i]
    bv = j['bufferViews'][a['bufferView']]
    n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]
    dt = {5126: np.float32, 5125: np.uint32, 5123: np.uint16}[a['componentType']]
    return np.frombuffer(bn, dtype=dt, count=a['count'] * n, offset=bv.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, n)


def _acrescentar(j, bn, dados, alvo=None, **acessor):
    """Põe `dados` (bytes) no fim do binário como bufferView; devolve o índice dele."""
    while len(bn) % 4:
        bn.append(0)
    j['bufferViews'].append({'buffer': 0, 'byteOffset': len(bn), 'byteLength': len(dados), **({'target': alvo} if alvo else {})})
    bn.extend(dados)
    j['buffers'][0]['byteLength'] = len(bn)
    return len(j['bufferViews']) - 1


def _novo_acessor(j, bn, matriz, tipo, comp, alvo=None):
    m = np.ascontiguousarray(matriz)
    bv = _acrescentar(j, bn, m.tobytes(), alvo)
    a = {'bufferView': bv, 'componentType': comp, 'count': len(m), 'type': tipo}
    if tipo == 'VEC3' and comp == 5126:
        a['min'] = m.min(0).tolist(); a['max'] = m.max(0).tolist()
    j['accessors'].append(a)
    return len(j['accessors']) - 1


def no_por_nome(j, nome):
    return next(n for n in j['nodes'] if n.get('name') == nome)


def triangulos_do_topo(j, bn, no):
    """Posições (T,3,3) dos triângulos de normal para cima no plano mais alto da malha da face (quadro local do nó, m)."""
    pr = j['meshes'][no['mesh']]['primitives'][0]
    P = _acessor(j, bn, pr['attributes']['POSITION'])
    N = _acessor(j, bn, pr['attributes']['NORMAL'])
    I = _acessor(j, bn, pr['indices']).reshape(-1, 3) if 'indices' in pr else np.arange(len(P)).reshape(-1, 3)
    topo = P[:, 1].max()
    ok = (N[I].mean(1)[:, 1] > 0.9) & (P[I][:, :, 1].min(1) > topo - 0.0001)
    return P[I[ok]]


def emblema_na_face(j, bn, no_nome, png, rugosidade=0.35):
    """Primitiva nova na malha do nó `no_nome`: os triângulos do topo, 0,05 mm acima, com o PNG (UV planar de cima)."""
    no = no_por_nome(j, no_nome)
    tri = triangulos_do_topo(j, bn, no)
    if len(tri) == 0:
        raise ValueError(f'{no_nome}: sem triângulos no topo')
    pos = tri.reshape(-1, 3).astype(np.float32).copy()
    pos[:, 1] += ELEVA_M
    uv = np.stack([pos[:, 0] * 1000 / LADO_MM + 0.5, pos[:, 2] * 1000 / LADO_MM + 0.5], 1).astype(np.float32)
    nor = np.tile(np.array([0, 1, 0], np.float32), (len(pos), 1))
    dados = open(png, 'rb').read()
    img = _acrescentar(j, bn, dados)
    j.setdefault('images', []).append({'bufferView': img, 'mimeType': 'image/png'})
    j.setdefault('samplers', []).append({'magFilter': 9729, 'minFilter': 9987, 'wrapS': 33071, 'wrapT': 33071})
    j.setdefault('textures', []).append({'sampler': len(j['samplers']) - 1, 'source': len(j['images']) - 1})
    j['materials'].append({'name': f'{no_nome}-emblema', 'pbrMetallicRoughness': {
        'baseColorTexture': {'index': len(j['textures']) - 1}, 'metallicFactor': 0.0, 'roughnessFactor': rugosidade}})
    prim = {'attributes': {'POSITION': _novo_acessor(j, bn, pos, 'VEC3', 5126, 34962),
                           'NORMAL': _novo_acessor(j, bn, nor, 'VEC3', 5126, 34962),
                           'TEXCOORD_0': _novo_acessor(j, bn, uv, 'VEC2', 5126, 34962)},
            'material': len(j['materials']) - 1, 'mode': 4}
    j['meshes'][no['mesh']]['primitives'].append(prim)


def _linear(c):
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]


def cor_do_material(j, nome, srgb, **extra):
    """Troca a cor-base (sRGB 0..1) do material `nome`. Extras: rug, metal, transmissao (peso), opaco (tira a transmissão)."""
    m = next(x for x in j['materials'] if x.get('name') == nome)
    pb = m.setdefault('pbrMetallicRoughness', {})
    pb['baseColorFactor'] = _linear(srgb) + [pb.get('baseColorFactor', [1, 1, 1, 1.0])[3]]  # mantém o alfa original
    if 'rug' in extra:
        pb['roughnessFactor'] = extra['rug']
    if 'metal' in extra:
        pb['metallicFactor'] = extra['metal']
    ext = m.get('extensions', {})
    if 'transmissao' in extra and 'KHR_materials_transmission' in ext:
        ext['KHR_materials_transmission']['transmissionFactor'] = extra['transmissao']
    if extra.get('opaco'):
        ext.pop('KHR_materials_transmission', None)
        ext.pop('KHR_materials_volume', None)
        if not ext:
            m.pop('extensions', None)
        else:
            m['extensions'] = ext


def troca_imagem(j, bn, material, png):
    """Substitui a textura de cor do material `material` por um PNG novo (mesma UV): o desenho do dump recolorido."""
    m = next(x for x in j['materials'] if x.get('name') == material)
    t = j['textures'][m['pbrMetallicRoughness']['baseColorTexture']['index']]
    j['images'].append({'bufferView': _acrescentar(j, bn, open(png, 'rb').read()), 'mimeType': 'image/png'})
    t['source'] = len(j['images']) - 1
