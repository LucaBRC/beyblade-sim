# claude---(modelos-glb)
# Materiais das peças (Principled BSDF, que o exportador glTF entende) e as 3 variações de arte.
# Cor de cada malha: o pixel do PNG que o MTL liga (as texturas de cor sólida do dump são 8x8).
import colorsys
import os
import re
import struct
import zlib

import bpy

import paleta  # claude---(cores-reais)

# a: zinco polido + policarbonato bem translúcido; b: zinco acetinado + policarbonato fosco/leitoso;
# c: zinco escurecido + cores saturadas, "brinquedo".
VARIANTES = {
    "a": dict(zn_rug=0.12, zn_escuro=1.0, pc_trans=0.95, pc_rug=0.04, pc_leite=0.0, sat=1.0, pl_rug=0.5, bril=0.0),
    "b": dict(zn_rug=0.38, zn_escuro=1.0, pc_trans=0.55, pc_rug=0.45, pc_leite=0.4, sat=0.9, pl_rug=0.7, bril=0.0),
    "c": dict(zn_rug=0.28, zn_escuro=0.5, pc_trans=0.6, pc_rug=0.08, pc_leite=0.0, sat=1.45, pl_rug=0.25, bril=0.5),
}
COR_PADRAO = (0.14, 0.15, 0.18)  # sem textura no acervo (ponta RF, STL): plástico escuro, escolha de arte


def pixel_png(caminho):
    """Primeiro pixel (sRGB 0..1, RGBA) e o tamanho de um PNG 8 bits RGBA/RGB. Na 1a linha o filtro não muda o 1o pixel."""
    b = open(caminho, "rb").read()
    w, h, _, tipo = struct.unpack(">IIBB", b[16:26])
    # claude---(modelos-novos) PNG grande tem vários IDAT (o Big Bang): junta todos; só a 1a linha importa
    i, idat, plte = 8, b"", b""
    while i + 8 <= len(b):
        n, nome = struct.unpack(">I4s", b[i:i + 8])
        if nome == b"IDAT":
            idat += b[i + 8:i + 8 + n]
        elif nome == b"PLTE":
            plte = b[i + 8:i + 8 + n]
        i += 12 + n
    raw = zlib.decompressobj().decompress(idat, 8)
    if tipo == 3 and plte:  # paleta: o 1o pixel é um índice
        k = raw[1] * 3
        p = [c / 255 for c in plte[k:k + 3]]
    elif tipo in (0, 4):  # cinza
        p = [raw[1] / 255] * 3
    else:
        p = [c / 255 for c in raw[1:5 if tipo == 6 else 4]]
    return (p + [1.0])[:4], w, h


def lerp_mtl(caminho):
    """newmtl -> arquivo de textura (map_Kd), só o que o MTL do dump traz."""
    tex, atual = {}, None
    for linha in open(caminho, encoding="utf8"):
        p = linha.split()
        if len(p) >= 2 and p[0] == "newmtl":
            atual = p[1]
        elif len(p) >= 2 and p[0] == "map_Kd" and atual:
            tex[atual] = p[1]
            # claude---(leva-evolution-ds) o rip do Evolution (3DS) traz "FO_Tempo0A_Mat_mat.002"; o montar-bey.py corta o sufixo ".NNN" do Blender
            tex.setdefault(atual.split(".")[0], p[1])
    return tex


def linear(c):
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]


def ajustar(rgb, sat=1.0, leite=0.0, escuro=1.0):
    """Satura (no HSV sRGB), clareia em direção ao branco (leitoso) ou escurece; devolve linear."""
    h, s, v = colorsys.rgb_to_hsv(*rgb[:3])
    r, g, b = colorsys.hsv_to_rgb(h, min(1.0, s * sat), v * escuro)
    r, g, b = [x + (1 - x) * leite for x in (r, g, b)]
    return linear((r, g, b)) + [1.0]


def _principled(nome):
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    return m, m.node_tree.nodes["Principled BSDF"]


def _def(n, **entradas):
    for k, v in entradas.items():
        n.inputs[k].default_value = v


def recolorir(img, de, para, tol=0.2):
    """claude---(leva-dump-combos) pixels de `de` (sRGB 0..1, tolerância `tol` por canal) viram `para`: o fundo do adesivo (a face Ifrit do dump é vermelha; a real é azul)."""
    import numpy as np
    px = np.array(img.pixels[:], dtype=np.float32).reshape(-1, 4)
    px[np.abs(px[:, :3] - np.array(de, dtype=np.float32)).max(axis=1) < tol, :3] = para
    img.pixels.foreach_set(px.ravel())
    img.update()
    img.pack()


def recolorir_matiz(img, regras):  # claude---(juntar-6) a recolorir() da leva-dump-combos (fundo por cor) é outra; as duas convivem
    """claude---(leva-evolution-ds) Recolore o adesivo por matiz: cada regra (h0, h1, matiz, k_sat, k_valor) leva os pixels de matiz em [h0, h1) graus ao
    `matiz`, com a saturação e o valor multiplicados (e cortados em 1). O emblema do 3DS vem na paleta do jogo (a Beelzeb é roxa; o brinquedo é azul, com
    vermelho e dourado); cinza, preto e branco não mudam. O pixel de um PNG de 8 bits sai do Blender como o byte / 255 (sRGB)."""
    px = list(img.pixels)
    for i in range(0, len(px), 4):
        h, s, v = colorsys.rgb_to_hsv(px[i], px[i + 1], px[i + 2])
        if s < 0.12:
            continue
        for h0, h1, matiz, ks, kv in regras:
            if h0 <= h * 360 < h1:
                px[i], px[i + 1], px[i + 2] = colorsys.hsv_to_rgb(matiz / 360, min(1.0, s * ks), min(1.0, v * kv))
                break
    img.pixels[:] = px
    img.pack()


def decalque(nome, imagem, fundo=None, recolor=None):
    """Adesivo com alfa (emblema da face, estampas da clear wheel). `fundo` = (cor de, cor para): ver `recolorir`; `recolor` = regras de matiz: ver `recolorir_matiz`."""  # claude---(juntar-6)
    m, n = _principled(nome)
    t = m.node_tree.nodes.new("ShaderNodeTexImage")
    t.image = bpy.data.images.load(imagem)
    if fundo:  # claude---(leva-dump-combos)
        recolorir(t.image, *fundo)
    if recolor:  # claude---(leva-evolution-ds)
        recolorir_matiz(t.image, recolor)
    m.node_tree.links.new(t.outputs["Color"], n.inputs["Base Color"])
    m.node_tree.links.new(t.outputs["Alpha"], n.inputs["Alpha"])
    _def(n, Roughness=0.35)
    m.surface_render_method = "BLENDED"
    return m


def criar(nome, categoria, rgb, variante, borracha=False, metal_tinta=False, estampa=False, transl=False,
          tinta=False, rug=None, opaca=False):
    """categoria: ponta, track, roda, clearWheel ou face. `rgb` é a cor sRGB da malha.
    claude---(modelos-novos) tinta: roda pintada (Aquario branca); rug: rugosidade do metal; opaca: clear wheel opaca (perolada)."""
    v = VARIANTES[variante]
    m, n = _principled(f"{nome}-{variante}")
    if borracha:  # borracha da L-Drago II: fosca, sem brilho
        _def(n, **{"Base Color": ajustar(rgb, v["sat"]), "Roughness": 0.85})
    elif tinta and categoria == "roda":  # claude---(modelos-novos) metal pintado: tinta opaca com um pouco de brilho de metal
        _def(n, **{"Base Color": ajustar(rgb, v["sat"]), "Roughness": 0.3, "Metallic": 0.15})
    elif opaca and categoria == "clearWheel":  # claude---(modelos-novos) plástico opaco perolado (Horuseus dourada)
        _def(n, **{"Base Color": ajustar(rgb, v["sat"]), "Roughness": 0.25, "Metallic": 0.35})
    elif estampa or metal_tinta:  # tinta/estampa opaca (a laranja da Meteo, o desenho da clear wheel)
        _def(n, **{"Base Color": ajustar(rgb, v["sat"]), "Roughness": 0.3, "Metallic": 0.6 if metal_tinta else 0.0})
    elif categoria == "roda":  # zinco: cinza da textura, metal puro
        _def(n, **{"Base Color": ajustar(rgb, 1.0, 0.0, v["zn_escuro"]), "Metallic": 1.0,
                   "Roughness": v["zn_rug"] if rug is None else rug})  # claude---(modelos-novos) rug
    elif categoria == "face":  # claude---(cores-reais) o corpo da face é plástico opaco (fotos de referência)
        _def(n, **{"Base Color": ajustar(rgb, v["sat"]), "Roughness": 0.35})
    elif categoria == "clearWheel":  # policarbonato translúcido
        # claude---(cores-reais) textura quase branca (CW_L_Drago2): plástico branco OPACO, como no jogo e no
        # brinquedo (o dono confirmou). A estampa _S0 fica 0,1 mm abaixo da superfície; montar-bey.py a empurra.
        branco = min(rgb[:3]) > 0.8 and (max(rgb[:3]) - min(rgb[:3])) < 0.1 and not transl
        if branco:
            _def(n, **{"Base Color": ajustar(rgb, v["sat"], max(v["pc_leite"], 0.3)),
                       "Roughness": max(v["pc_rug"], 0.25)})
            return m
        _def(n, **{"Base Color": ajustar(rgb, v["sat"], v["pc_leite"]), "Roughness": v["pc_rug"],
                   "Transmission Weight": v["pc_trans"], "IOR": 1.58})
    else:  # track e ponta: plástico fosco (c: com verniz)
        _def(n, **{"Base Color": ajustar(rgb, v["sat"]), "Roughness": v["pl_rug"]})
        if v["bril"] > 0:
            _def(n, **{"Coat Weight": v["bril"], "Coat Roughness": 0.08})
    return m


def eh_estampa(nome_mtl):
    """claude---(leva-cores) material da estampa da clear wheel (CW_<nome>_S_Mat, CW_L_Drago2_S0_Mat), não o corpo (CW_StrikerA_Mat)."""
    return re.search(r"_S\d?_Mat", nome_mtl) is not None


def material_da_malha(obj_dir, mtl, nome_mtl, nome_malha, categoria, variante, borracha_malha, extra=None):
    """Escolhe e cria o material de uma malha do OBJ pelo MTL e pelo nome. `extra`: a entrada de paleta.py."""
    extra = extra or {}
    arq = mtl.get(nome_mtl)
    if arq and nome_mtl in extra.get("mapa", {}):  # claude---(leva-dump-soltas) MTL do dump errado (FO_Gil: os dois materiais ligam a FO_Gil0A.png, o corpo vira adesivo)
        arq = extra["mapa"][nome_mtl]
    if arq and "textura" in extra:  # claude---(cores-reais) outra recoloração do dump
        trocado = paleta.trocar_textura(arq, extra["textura"])
        arq = trocado if os.path.exists(os.path.join(obj_dir, trocado)) else arq
    cor = list(COR_PADRAO) + [1.0]
    if arq and os.path.exists(os.path.join(obj_dir, arq)):
        cor, larg, _ = pixel_png(os.path.join(obj_dir, arq))
        if larg > 8 and not extra.get("solida"):  # claude---(modelos-novos) solida: textura 16x16 de uma cor só (MW_Gravity)
            # claude---(leva-cores) png: emblema recolorido (pipeline/cores/recolorir.py), mesma UV do desenho do dump
            return decalque(f"{nome_mtl}-decal", extra.get("png", os.path.join(obj_dir, arq)), extra.get("fundo"), extra.get("recolor"))  # claude---(leva-dump-combos) claude---(leva-evolution-ds) claude---(juntar-6)
    estampa = categoria == "clearWheel" and eh_estampa(nome_mtl)  # claude---(leva-cores) o "_S" também está em CW_Striker, CW_Sagittario, CW_Scorpio...
    borracha = nome_malha == borracha_malha
    detalhe = categoria == "roda" and eh_estampa(nome_mtl)  # claude---(leva-cores) detalhe pintado da roda (os olhos vermelhos do Gravity): fica com a cor do dump
    if "cor" in extra and not (estampa or borracha or detalhe):  # claude---(cores-reais) cor do brinquedo real
        cor = list(extra["cor"]) + [1.0]
    s = (max(cor[:3]) - min(cor[:3])) / max(max(cor[:3]), 1e-6)  # saturação: zinco é cinza
    return criar(nome_mtl, categoria, cor, variante, borracha=borracha,
                 metal_tinta=categoria == "roda" and s > 0.25 and "cor" not in extra,
                 estampa=estampa, transl=extra.get("transl", False),
                 tinta=extra.get("tinta", False), rug=extra.get("rug"), opaca=extra.get("opaca", False))  # claude---(modelos-novos)
