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
    # Meteo: ele confirmou o branco opaco e as cores do jogo (A). Libra: sem fonte para T125/ES, fica a A.
}


def da_peca(bey, peca):
    return PALETA.get(bey, {}).get(peca, {})


def trocar_textura(arquivo_png, letra):
    """'TR_145A.png' + 'B' -> 'TR_145B.png' (a letra da recoloração é o último caractere antes da extensão)."""
    base, ext = arquivo_png.rsplit(".", 1)
    return f"{base[:-1]}{letra}.{ext}" if base and base[-1].upper() in "ABC" else arquivo_png
