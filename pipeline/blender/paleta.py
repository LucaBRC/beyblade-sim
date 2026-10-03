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
#   borracha_ate_mm, cor_borracha: faces abaixo dessa altura (quadro da peça) viram borracha dessa cor (ponta RF)

AZUL_PEGASUS = (0.05, 0.30, 0.85)  # anel translúcido da foto de produto
AZUL_ROYAL = (0.06, 0.18, 0.62)    # corpo da face e da ponta RF na foto
VERMELHO_RF = (0.80, 0.08, 0.08)   # borracha do RF na foto

PALETA = {
    "storm-pegasus-105rf": {
        "cw-pegasus": {"cor": AZUL_PEGASUS, "transl": True},
        "fo-pegasus": {"cor": AZUL_ROYAL},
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
    "gravity-destroyer-ad145wd": {"mw-gravity": {"solida": True}},  # A do MW_Gravity é 16x16 de uma cor: não é adesivo
    "big-bang-pegasis-f-d": {  # pecas-2, ponta-2/3, cima-1: roda Cosmic de zinco claro, face azul, F:D azul-petróleo
        "mw-cosmic": {"cor": (0.66, 0.68, 0.72), "rug": 0.32},
        "fo-pegasus-iii": {"cor": (0.07, 0.22, 0.72)},
        "bo-f-d": {"cor": (0.10, 0.50, 0.78)},
    },
    # Meteo: ele confirmou o branco opaco e as cores do jogo (A). Libra: sem fonte para T125/ES, fica a A.
}


def da_peca(bey, peca):
    return PALETA.get(bey, {}).get(peca, {})


def trocar_textura(arquivo_png, letra):
    """'TR_145A.png' + 'B' -> 'TR_145B.png' (a letra da recoloração é o último caractere antes da extensão)."""
    base, ext = arquivo_png.rsplit(".", 1)
    return f"{base[:-1]}{letra}.{ext}" if base and base[-1].upper() in "ABC" else arquivo_png
