# claude---(cores-reais)
# Cores de arte por bey, por cima das texturas do dump. O dump traz cada peça em 3 recolorações (A, B, C) e o
# pipeline usa a A; aqui troca a variante ou a cor quando o brinquedo real é diferente. É arte, não física.
# Fontes: as fotos de referência que o dono mandou em 02-10-2026 (Storm Pegasus de produto; Rock Leone desmontado e
# de lado) e a busca da Libra (clear wheel verde translúcida, face amarela: mfbeyblade.fandom, beybladebc.fandom).
#
# Chaves por peça:
#   textura: letra da recoloração do dump ("B", "b"...), trocada no nome do PNG (145A.png -> 145B.png)
#   cor: sRGB 0..1 que substitui a cor das malhas sólidas (não mexe nos adesivos)
#   transl: força o policarbonato translúcido (clear wheel colorida do brinquedo)
#   fundo: (cor de, cor para) troca o fundo do adesivo da face (claude---(leva-dump-combos))
#   borracha_ate_mm, cor_borracha: faces abaixo dessa altura (quadro da peça) viram borracha dessa cor (ponta RF)
#   mapa: {material do MTL: PNG} troca a textura de um material (claude---(leva-dump-soltas): o MTL errado da FO_Gil)

AZUL_PEGASUS = (0.05, 0.30, 0.85)  # anel translúcido da foto de produto
AZUL_ROYAL = (0.06, 0.18, 0.62)    # corpo da face e da ponta RF na foto
VERMELHO_RF = (0.80, 0.08, 0.08)   # borracha do RF na foto

PALETA = {
    "storm-pegasus-105rf": {
        "cw-pegasus": {"cor": AZUL_PEGASUS, "transl": True},
        "fo-pegasus": {"cor": AZUL_ROYAL, "png": "D:/beyblade/acervo/modelagem/_cores/rec-fo-pegasus-storm.png"},  # claude---(leva-cores) face azul com o cavalo claro (fotos do dono)
        "bo-rf": {"cor": AZUL_ROYAL, "borracha_ate_mm": 1.6, "cor_borracha": VERMELHO_RF},
    },
    "rock-leone-145wb": {
        "tr-145": {"textura": "B"},                          # 145 branco (B do dump é branco 231)
        "bo-wb": {"textura": "b", "cor": (0.92, 0.92, 0.90)},  # o b do dump é bege; a foto mostra branco (escolha de arte)
        "cw-leone": {"cor": (0.0, 0.58, 0.52), "transl": True},  # verde-água translúcido das duas fotos
    },
    # claude---(modelos-novos) os 11 beys novos. Fotos: D:\searchbeyblade\lote-N\<bey>\fotos (produto, peças soltas, de lado).
    # Sem foto no disco (Rock Aries, Rock Scorpio, Rock Zurafa, Thermal Lacerta, Gravity Destroyer): fica a recoloração A do
    # dump, que nos beys com foto bateu com o brinquedo (Capricorn, Fireblaze, Kerbecs, Horuseus); só o Destroyer ganha `solida`.
    "storm-aquario-100hf-s": {  # pecas-3, lado-1, baixo-1: roda Storm BRANCA pintada, clear wheel azul-marinho translúcida
        "mw-storm": {"cor": (0.92, 0.93, 0.96), "tinta": True},
        "cw-aquario": {"cor": (0.05, 0.10, 0.62), "transl": True},
    },
    "burn-fireblaze-135ms": {  # lado-1, baixo-1: roda Burn de zinco fosco, track e ponta amarelo-palha (B do dump)
        "mw-burn": {"cor": (0.60, 0.62, 0.64), "rug": 0.42},
        "tr-135": {"textura": "B"},
    },
    "vulcan-horuseus-145d": {  # lado-1, pecas-4, ponta-1: track e ponta D dourados (C do dump), clear wheel dourada perolada
        "tr-145": {"textura": "C"},
        "bo-d": {"textura": "c"},
        "cw-horuseus": {"cor": (0.85, 0.66, 0.04), "opaca": True},  # a A do dump (206,158,49) sai pálida sob a luz
        "fo-horuseus": {"cor": (0.04, 0.05, 0.05)},  # perspectiva-1, cima-1: face preta (a A é verde-petróleo escuro)
    },
    "hades-kerbecs-bd145ds": {  # pecas-1/3, lado-1, ponta-1: roda de metal DOURADO (a A do dump é amarelo chapado); track e ponta pretos
        "mw-hades": {"cor": (0.85, 0.64, 0.13), "rug": 0.2},
        "tr-bd145": {"cor": (0.05, 0.05, 0.06)},
        "bo-ds": {"cor": (0.05, 0.05, 0.06)},
    },
    "diablo-nemesis-x-d": {  # claude---(modelos-novos) pecas-1, lado-1, perspectiva-1: roda de cromo claro, clear wheel preta, X:D azul-violeta
        "mw-diablo": {"cor": (0.72, 0.74, 0.77), "rug": 0.2},  # a A do dump (132,142,148) sai escura sob a luz
        "bo-x-d": {"cor": (0.22, 0.14, 0.80)},
    },
    # claude---(leva-cores) A do MW_Gravity é 16x16 de uma cor: não é adesivo; a roda é gunmetal escuro e não preta (lote-4/gravity-perseus-ad145wd/fotos/cima-1.jpg)
    "gravity-destroyer-ad145wd": {"mw-gravity": {"solida": True, "cor": (0.24, 0.25, 0.28), "rug": 0.28}},
    "big-bang-pegasis-f-d": {  # pecas-2, ponta-2/3, cima-1: roda Cosmic de zinco claro, face azul, F:D azul-petróleo
        "mw-cosmic": {"cor": (0.66, 0.68, 0.72), "rug": 0.32},
        "fo-pegasus-iii": {"cor": (0.07, 0.22, 0.72)},
        "bo-f-d": {"cor": (0.10, 0.50, 0.78)},
    },
    # claude---(assets-l1b) Scythe Kronos, Spiral Lyre e Flame Byxis. Fotos: searchbeyblade/lote-3/scythe-kronos-t125eds (cima-1),
    # lote-4/spiral-lyre (cima-1, lado-1, pecas-1) e lote-2/flame-byxis-230wd (perspectiva-1, lado-1, pecas-1). As de anime não valem.
    "scythe-kronos-t125eds": {  # cima-1: roda de zinco cinza-chumbo fosco, clear wheel violeta fumê translúcida, face dourada
        "mw-scythe": {"cor": (0.60, 0.61, 0.65), "rug": 0.38},
        "cw-kronos": {"cor": (0.36, 0.26, 0.66), "transl": True},
        "fo-kronos": {"cor": (0.90, 0.64, 0.10)},
        "tr-t125": {"cor": (0.10, 0.10, 0.12)},  # track e ponta escuros (cima-1: cinza-chumbo quase preto)
        "bo-eds": {"cor": (0.18, 0.18, 0.20)},
    },
    "spiral-lyre-ed145mf": {  # cima-1, lado-1: roda cromada, clear wheel preta translúcida, face cinza-prata com a lira preta
        "mw-spiral": {"cor": (0.82, 0.84, 0.87), "rug": 0.12},
        "cw-lyre": {"cor": (0.03, 0.035, 0.04), "transl": True},
        "fo-lyre": {"cor": (0.66, 0.67, 0.68)},
        "tr-ed145": {"cor": (0.06, 0.06, 0.07)},  # track preto (hasbro-1, pecas-1)
        "bo-mf": {"cor": (0.62, 0.63, 0.65)},  # metal flat
    },
    "flame-byxis-230wd": {  # perspectiva-1, lado-1: roda cromada, clear wheel verde translúcida, face magenta, track 230 magenta
        "mw-flame": {"cor": (0.80, 0.82, 0.85), "rug": 0.12},
        "cw-byxis": {"cor": (0.18, 0.85, 0.50), "transl": True},
        "fo-byxis": {"cor": (0.78, 0.12, 0.72), "transl": True},
        "tr-230": {"cor": (0.55, 0.04, 0.50)},
        "bo-wd": {"cor": (0.12, 0.12, 0.14)},
    },
    # claude---(leva-dump-soltas) os 6 beys do dump (versão Takara, BB-116/BB-91/BB-51). Fotos de produto da Fandom (beyblade.fandom.com, páginas dos beys):
    # 0010.jpg (Divine Crown), Randomboostervol8divine2.jpg (Divine Fox), 0014.jpg e 0013.jpg (Forbidden Eonis ED145FB vermelho e 130D verde), RayGil.jpg, Rockorso.jpg.
    # O dump traz a face com o emblema (FO_x0A/B/C) e as 3 recolorações; aqui só a letra que bate com a foto. Ponta e track de baixo não aparecem nas fotos: ficam na A do dump.
    "divine-crown-tr145d": {  # 0010.jpg: face amarela com a coroa preta e o olho vermelho (A), anel translúcido amarelo-limão (B), roda cinza-prata, TR145 vermelho translúcido (A)
        "cw-crown": {"textura": "B"},
    },
    "divine-fox-90w2d": {  # Randomboostervol8divine2.jpg: face roxo-escuro com a raposa branca e vermelha (A), anel incolor (B, prata translúcido), track 90 azul-claro, roda cinza com listras roxas
        "cw-fox": {"textura": "B"},
        "tr-90": {"cor": (0.55, 0.80, 0.95)},  # a A do dump é roxa; a foto mostra o aro azul-claro em volta da face
    },
    "forbidden-ionis-ed145fb": {  # 0014.jpg (vermelho): face magenta-escuro com o touro roxo (A), anel vermelho translúcido (C), ED145 azul-marinho translúcido (Fandom: Takara)
        "cw-ionis": {"textura": "C"},
        "tr-ed145": {"cor": (0.16, 0.18, 0.55)},  # as 3 recolorações do dump são amarela, branca e cinza; a foto e a Fandom dizem azul-marinho claro
    },
    "forbidden-ionis-130d": {  # 0013.jpg (verde): a mesma face (A), anel verde translúcido (B)
        "cw-ionis": {"textura": "B"},
    },
    "ray-gil-100rsf": {  # RayGil.jpg: face azul-marinho com o esqueleto em azul-água (B), anel roxo-azulado translúcido com manchas azuis (A), roda cinza-chumbo com adesivos verdes
        # o MTL da FO_Gil liga os dois materiais (0C e 1C) à FO_Gil0A.png: o corpo da face sairia como um 2º adesivo translúcido; o corpo é a FO_Gil1B.png
        "fo-gil": {"textura": "B", "mapa": {"FO_Gil1C_Mat": "FO_Gil1B.png"}},
        "mw-ray": {"cor": (0.40, 0.42, 0.46), "rug": 0.35},  # a A do dump (156,178,189) sai clara demais; a foto mostra metal escuro
    },
    "rock-orso-d125b": {  # Rockorso.jpg: face preta com o urso laranja (A), anel âmbar-escuro translúcido (B), roda Rock cromada
        "cw-orso": {"textura": "B"},
        "fo-orso": {"cor": (0.03, 0.05, 0.04)},  # o corpo da face é preto na foto; a 1A do dump é verde-petróleo escuro (24,60,57)
    },
    # claude---(leva-cores) auditoria de cor (06-10-2026). Fotos em D:\searchbeyblade\lote-N\<bey>\fotos. `png` = emblema recolorido de pipeline/cores/recolorir.py
    "dark-wolf-df145fs": {"cw-wolf": {"cor": (0.30, 0.24, 0.20), "transl": True}},  # lote-2/dark-wolf-df145fs cima-1: clear wheel fumê (cinza-marrom translúcido), não vermelha
    "ray-unicorno-d125cs": {"cw-unicorno": {"cor": (0.04, 0.68, 0.70), "transl": True}},  # lote-4/ray-striker-d125cs cima-1/pecas-1: aqua translúcida, não menta opaca
    "earth-eagle-145wd": {  # lote-1/earth-eagle-145wd cima-1/pecas-1: clear wheel violeta vivo translúcida; face vermelha com a águia escura
        "cw-eagle": {"cor": (0.58, 0.16, 0.80), "transl": True},
        "fo-eagle": {"png": "D:/beyblade/acervo/modelagem/_cores/rec-fo-eagle.png"},
    },
    "flame-sagittario-c145s": {"cw-sagittario": {"cor": (0.80, 0.90, 0.06), "transl": True}},  # lote-2/flame-sagittario-c145s cima-1: amarelo-limão translúcido
    # Meteo: ele confirmou o branco opaco e as cores do jogo (A). Libra: sem fonte para T125/ES, fica a A.
    # claude---(leva-evolution-ds) Hell Beelzeb 125XF. Fotos da Fandom (Hell_Beelzeb_125XF, galeria, 06-10-2026): roda Hell de zinco prata (a dourada é a do
    # Hell Kerbecs), Energy Ring cinza-fumê translúcido (a C do Evolution é quase preta), Face Bolt azul-petróleo com a mosca preta, vermelha e amarela
    # (o adesivo FO_Beelzeb.png vem do rip), track 125 rosa translúcido (o material do track aqui é opaco: só a cor), ponta XF azul perolado
    "hell-beelzeb-125xf": {
        "mw-hades": {"cor": (0.72, 0.74, 0.77), "rug": 0.22},
        "cw-beelzeb": {"cor": (0.55, 0.55, 0.58), "transl": True},
        # o adesivo do 3DS é roxo (fundo, matiz ~270) com magenta (preenchimento, ~300): vira azul-petróleo e laranja-vermelho, como na foto
        "fo-beelzeb": {"cor": (0.03, 0.33, 0.50), "recolor": [(255, 285, 195, 1.5, 1.0), (285, 345, 28, 1.9, 1.35)]},
        "tr-125": {"cor": (0.93, 0.20, 0.40)},
        "bo-xf": {"cor": (0.05, 0.17, 0.72)},
    },
}

from paleta_leva_rex_serpent import PALETA_LEVA_REX_SERPENT  # claude---(leva-rex-serpent)
PALETA.update(PALETA_LEVA_REX_SERPENT)  # claude---(leva-rex-serpent)


# claude---(leva-dump-combos) Samurai Ifrit, Bakushin Susanow, Counter Leone e as peças soltas de Jade Jupiter, Dark Gasher e Earth Virgo
from paleta_leva_dump_combos import PALETA as _PALETA_LEVA_DUMP_COMBOS  # noqa: E402
PALETA.update(_PALETA_LEVA_DUMP_COMBOS)


from paleta_combos_extras import PALETA as _PALETA_COMBOS_EXTRAS, RODAS_PRATA  # noqa: E402  claude---(combos-extras) Cyber Pegasus 105F (roda Cyber sem textura) claude---(cores-3) RODAS_PRATA
PALETA.update(_PALETA_COMBOS_EXTRAS)
from paleta_metal_b import PALETA as _PALETA_METAL_B  # noqa: E402  claude---(metal-b)
PALETA.update(_PALETA_METAL_B)  # claude---(metal-b)

from paleta_metal_c import PALETA as _PALETA_METAL_C  # noqa: E402  claude---(metal-c) 22 beys oficiais com peças que o jogo já tinha
PALETA.update(_PALETA_METAL_C)
from paleta_metal_d import PALETA as _PALETA_METAL_D  # noqa: E402  claude---(metal-d) 8 beys oficiais que a metal-b deixou de fora
PALETA.update(_PALETA_METAL_D)
# claude---(cores-2) ajustes por bey e por peça, SOBRE o que as levas acima já puseram (o Counter Leone guarda mw-counter e cw-leone lá)
from paleta_cores_2 import AJUSTES as _AJUSTES_CORES_2  # noqa: E402
for _bey, _pecas in _AJUSTES_CORES_2.items():
    for _peca, _extra in _pecas.items():
        PALETA.setdefault(_bey, {}).setdefault(_peca, {}).update(_extra)


# claude---(oficina-visual) cor por PEÇA, para a peça sem bey de fábrica e sem textura (ver paleta_pecas.py)
from paleta_pecas import PALETA_PECAS  # noqa: E402


def da_peca(bey, peca):
    """A entrada da peça na paleta do bey. claude---(oficina-visual) `bey` None = peça solta (nenhum bey de fábrica a usa): PALETA_PECAS, depois
    a primeira entrada dela em qualquer chave de PALETA (as levas guardam as soltas sob a chave de um combo que o jogo não tem), senão vazio."""
    if bey is not None:
        return PALETA.get(bey, {}).get(peca) or RODAS_PRATA.get(peca, {})  # claude---(cores-3) roda de metal de fábrica sem entrada no bey: prata (paleta_combos_extras.py)
    if peca in PALETA_PECAS:
        return PALETA_PECAS[peca]
    if peca in RODAS_PRATA:  # claude---(cores-3)
        return RODAS_PRATA[peca]
    return next((entradas[peca] for entradas in PALETA.values() if peca in entradas), {})


def trocar_textura(arquivo_png, letra):
    """'TR_145A.png' + 'B' -> 'TR_145B.png' (a letra da recoloração é o último caractere antes da extensão)."""
    base, ext = arquivo_png.rsplit(".", 1)
    return f"{base[:-1]}{letra}.{ext}" if base and base[-1].upper() in "ABC" else arquivo_png
