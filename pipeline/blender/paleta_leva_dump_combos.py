# claude---(leva-dump-combos)
# Cores de arte por bey (paleta.py importa este PALETA). Fontes: fotos e descrições da Fandom e da Beywiki (06-10-2026), conferidas
# contra as recolorações A, B e C das texturas do dump. As chaves "jade-jupiter-s130rb", "dark-gasher-ch120sf" e "earth-virgo-gb145bs"
# não são beys do jogo (faltam track ou ponta): só dão a cor das peças soltas nos renders de conferência.

AZUL_STONE = (0.10, 0.16, 0.72)        # Stone Face Ifraid: diamante azul translúcido (Fandom, Samifraid1/4, IfraidFace.png)
AZUL_STONE_FUNDO = (0.10, 0.13, 0.70)  # fundo do adesivo da face (o emblema, vermelho-escuro, fica)
VERMELHO_FACE_IFRIT = (0.93, 0.11, 0.14)  # o fundo do adesivo no dump (237, 28, 36)
AZUL_TRACK = (0.18, 0.22, 0.80)        # W145 e CF azul-violeta translúcido (Fandom, Samifraid2, vista de baixo)
VERMELHO_SAMURAI = (0.70, 0.03, 0.05)  # Element Wheel Samurai: vermelha translúcida (Samifraid4)

PALETA = {
    # Takara original: Energy Ring azul-oceano translúcido com letras laranja (Beywiki), roda "originalmente branca" (Beywiki), face branca com chama
    # laranja e amarela (Fandom, BakushinSusanow.jpg): a recoloração A do dump é essa. Track 90 e ponta WF: ciano translúcido (Fandom, Spin Track - 90)
    "bakushin-susanow-90wf": {
        "mw-bakushin": {"cor": (0.92, 0.93, 0.95), "tinta": True},
    },
    # Samurai Ifraid BBG-01 em Crystal Up Mode (Fandom, Samifraid4.jpg): cristal vermelho translúcido em cima, face azul com o Ifrit vermelho-escuro,
    # roda cromada embaixo (a de MW_Ifrit já é cromada com a joia vermelha), track e ponta azul-violeta (Samifraid2.jpg)
    "samurai-ifrit-w145cf": {
        "fo-ifrit": {"cor": AZUL_STONE, "fundo": (VERMELHO_FACE_IFRIT, AZUL_STONE_FUNDO)},
        "cw-samurai": {"cor": VERMELHO_SAMURAI, "transl": True},
        "tr-w145": {"cor": AZUL_TRACK},
        "bo-cf": {"cor": AZUL_TRACK},
    },
    # Counter Leone Hasbro (Fandom, CounterLeoneHasbro.jpg): roda azul-turquesa anodizada (a B do dump é essa), Energy Ring Leone I transparente
    # com adesivo camuflado. A face real é turquesa com um leão vermelho-escuro coroado; o dump não tem esse adesivo: fica o da Leone I
    "counter-leone-d125b": {
        "mw-counter": {"textura": "B"},
        "cw-leone": {"cor": (0.93, 0.97, 1.0), "transl": True},
    },
    # Jade Jupiter S130RB (BB-116; Fandom, Jade1.jpg; Beywiki): clear wheel roxa translúcida, face preta com a águia branca, frame cromado com bolas de aço,
    # S130 cinza-escuro ("dark grey hue", Beywiki). As recolorações A do dump são essas
    "jade-jupiter-s130rb": {
        "tr-s130": {"cor": (0.17, 0.17, 0.19)},
    },
    # Dark Cancer CH120SF (BB-55; Fandom, DarkCancerFront.jpg, SF.jpg): clear wheel vermelha translúcida, face laranja com o caranguejo, ponta SF vermelha.
    # A Hasbro (Gasher) põe um desenho roxo atrás do emblema (Beywiki); o dump não o tem. A recoloração C do dump é laranja e vermelha
    "dark-gasher-ch120sf": {
        "fo-gasher": {"textura": "C"},
        "cw-gasher": {"textura": "C", "transl": True},
    },
    # Earth Virgo GB145BS (BB-60; Beywiki: clear wheel "translucent yellow tint"; Fandom, EarthVirgoHasbroContents.jpg): amarela com a letra vermelha. A é essa
    "earth-virgo-gb145bs": {},
}
