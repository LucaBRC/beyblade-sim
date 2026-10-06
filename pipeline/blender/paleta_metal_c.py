# claude---(metal-c)
# Cor de arte dos 22 beys oficiais da trilha metal-c (combos Hybrid Wheel System que fecham com peças que o jogo já tinha). Fonte de cada cor: a foto de produto da página do bey
# na Fandom (beyblade.fandom.com, 06-10-2026; o arquivo vem citado em cada bey) e o texto da página. As faces e clear wheels do dump trazem textura (recoloração A; `textura`
# troca a letra) e as de STL do dono (Serpent, Cetus, Befall, L-Drago I) ganham `emblema`. A roda de metal sai prata como a das levas anteriores (paleta_combos_extras.py).
# Sem pintura de roda nas fotos de fábrica: zamak cromado. As LE (Gold Red, Gold Inferno, Galaxy Red, Gold Ver., Crystal Wolf) têm a cor lida da foto da própria página.
from paleta_combos_extras import EMBLEMA_CETUS, EMBLEMA_SERPENT, PRATA_VIVA

DUMP = "D:/beyblade/acervo/dump-3ds/obj/parts/"
AZUL_CLARO_PEGASUS = (139 / 255, 209 / 255, 244 / 255)  # fundo do adesivo FO_Pegasus_baku0A (A do dump)
VERMELHO_LE = (0.80, 0.05, 0.04)
OURO_LE = (0.88, 0.68, 0.16)
PRETO = (0.04, 0.04, 0.045)
CINZA_GASHER = (0.36, 0.37, 0.39)
AMARELO_HERCULEO = (0.93, 0.88, 0.15)
AZUL_TEMPO = (0.10, 0.18, 0.62)
RODA_PRATA = dict(PRATA_VIVA)
RODA_OURO = {"cor": OURO_LE, "rug": 0.22}  # Sol Pegasis Gold Ver. e Storm Pegasis Gold Red/Inferno: a roda aparece dourada nas fotos das páginas
# adesivo da face Pegasus (azul-claro com o cavalo azul e rosa) levado a vermelho com o cavalo branco (Gold Red, Gold Inferno, Galaxy Red): o azul e o rosa do cavalo viram branco
FACE_PEGASUS_VERMELHA = {
    "cor": (0.75, 0.04, 0.04), "fundo": (AZUL_CLARO_PEGASUS, VERMELHO_LE),
    "recolor": [(190, 235, 0, 0.0, 3.0), (330, 360, 0, 0.0, 3.0)],
}
# a mesma face em ouro com o cavalo escuro (Sol Pegasis Gold Ver.: foto SolPegtop.jpg, hexágono dourado com o cavalo marrom-escuro)
FACE_PEGASUS_OURO = {
    "cor": OURO_LE, "fundo": (AZUL_CLARO_PEGASUS, (0.80, 0.60, 0.15)),
    "recolor": [(190, 235, 40, 0.5, 0.25), (330, 360, 40, 0.5, 0.25)],
}
TRACK_VERMELHO_LE = {"cor": (0.80, 0.05, 0.05)}  # track vermelho translúcido das fotos do Gold Red (StormPegasisGoldRed1.jpg) e do Galaxy Red (StormPegasisGalaxyRedScan.jpg)

PALETA = {
    "ray-serpent-m145ms": {  # RaySerpentM145MS.jpg: face magenta com a cobra escura, anel verde-oliva opaco, roda cromada
        "fo-serpent": {
            "cor": (0.55, 0.08, 0.38),
            "emblema": {"png": EMBLEMA_SERPENT, "recolor": [(335, 360, 315, 1.0, 0.95), (0, 25, 315, 1.0, 0.95), (80, 170, 100, 1.0, 0.3)]},
        },
        "cw-serpent": {"cor": (0.52, 0.58, 0.10), "opaca": True},
        "mw-ray": RODA_PRATA,
    },
    "rock-aquario-125sf": {  # RockAquario.jpg: face verde-água com o polvo amarelo (B), anel verde-vivo, track âmbar, ponta preta
        "fo-aquario": {"textura": "B"},
        "cw-aquario": {"cor": (0.25, 0.85, 0.20), "transl": True},
        "tr-125": {"cor": (0.90, 0.62, 0.10)},
        "bo-sf": {"cor": (0.08, 0.08, 0.10)},
    },
    "rock-aries-145d": {  # Rock aries 145d.jpg e Rock Aries with stickers.jpg: face cinza-lavanda com o carneiro roxo (C), anel verde-água translúcido
        "fo-aries": {"textura": "C"},
        "cw-aries": {"cor": (0.10, 0.72, 0.72), "transl": True},
    },
    "rock-aries-ed145d": {  # rock aries ed145d.jpg e Rockareisblackparts.jpg: todas as peças pretas, o carneiro branco na face, roda de cromo preto
        "fo-aries": {"cor": PRETO, "fundo": ((0.39, 0.40, 0.39), PRETO)},
        "cw-aries": {"cor": (0.05, 0.05, 0.06), "transl": True},
        "mw-rock": {"cor": (0.08, 0.08, 0.09), "rug": 0.3},
        "tr-ed145": {"cor": PRETO},
        "bo-d": {"cor": PRETO},
    },
    "rock-gasher-df145wb": {  # Gasher.jpeg: face cinza com o emblema amarelo (C, fundo trocado), anel laranja translúcido
        "fo-gasher": {"textura": "C", "cor": CINZA_GASHER, "fundo": ((233 / 255, 91 / 255, 29 / 255), CINZA_GASHER)},
        "cw-gasher": {"cor": (0.88, 0.42, 0.12), "transl": True},
    },
    "rock-orso-ed145d": {  # Ursa orso.jpg: face preta com o urso laranja, anel azul-fumê translúcido (Fandom: "translucent blue dark")
        "fo-orso": {"cor": (0.03, 0.05, 0.04)},
        "cw-orso": {"cor": (0.38, 0.38, 0.52), "transl": True},
    },
    "sol-pegasis-v145r2f": {  # Sol Pegasis.jpg e SolPegtop.jpg (Gold Ver.): face e roda dourados, anel preto com ornamentos dourados
        "fo-pegasus": FACE_PEGASUS_OURO,
        # a estampa do anel (CW_Pegasus2_S, 8x8 vermelho) vira dourada: o pixel do PNG 8x8 dourado do anel Horuseus A (206,158,49) a substitui pelo `mapa`
        "cw-pegasus-ii": {"cor": (0.03, 0.03, 0.04), "opaca": True, "mapa": {"CW_Pegasus2_S_Mat": DUMP + "CW_Horuseus/CW_HoruseusA.png"}},
        "mw-sol": RODA_OURO,
    },
    "spiral-capricorn-90mf": {  # 4-014.jpg: anel azul-claro translúcido, face lavanda com o bode amarelo (B), roda cromada
        "fo-capricorn": {"textura": "B"},
        "cw-capricorn": {"cor": (0.15, 0.55, 0.95), "transl": True},
        "mw-spiral": RODA_PRATA,
    },
    "spiral-fox-130d": {  # Spira Fox130D.jpg e 0016.jpg: face roxo-escuro com a raposa branca e vermelha (A), anel e track azuis
        "fo-fox": {"textura": "A"},
        "cw-fox": {"textura": "A"},
        "mw-spiral": RODA_PRATA,
        "tr-130": {"cor": (0.10, 0.30, 0.85)},
    },
    "spiral-fox-tr145w2d": {  # ScrewFox 0011.jpg: face roxo-escuro com a raposa branca e vermelha (A), anel azul translúcido
        "fo-fox": {"textura": "A"},
        "cw-fox": {"textura": "A"},
        "mw-spiral": RODA_PRATA,
    },
    "spiral-herculeo-s130wd": {  # SpiralHerculeo.jpg: face amarelo-limão com o leão escuro, anel azul translúcido (C)
        "fo-herculeo": {"textura": "B", "cor": AMARELO_HERCULEO, "fundo": ((0.0, 134 / 255, 133 / 255), AMARELO_HERCULEO)},
        "cw-herculeo": {"textura": "C"},
        "mw-spiral": RODA_PRATA,
    },
    "spiral-tempo-s130mf": {  # Spitempo.png e SpiralTempoHasbro.jpg: face azul com o emblema preto, anel verde translúcido com os algarismos prata
        "fo-tempo": {"cor": AZUL_TEMPO, "fundo": ((211 / 255, 213 / 255, 212 / 255), AZUL_TEMPO)},
        "cw-tempo": {"cor": (0.08, 0.78, 0.28), "transl": True},
        "mw-spiral": RODA_PRATA,
    },
    "storm-l-drago-wd145b": {  # StormLDrago.jpg e StormLDragoParts.jpg (Crystal Wolf Ver.): peças incolores, a estampa branca, roda cromada azulada
        "fo-l-drago-i": {
            "cor": (0.70, 0.80, 0.85),
            "emblema": {"png": DUMP + "FO_L_Drago_baku/FO_L-Drago_baku0C.png", "recolor": [(200, 260, 200, 0.15, 1.0)]},
        },
        "cw-wolf": {"cor": (0.80, 0.90, 0.94), "transl": True},
        "mw-storm": {"cor": (0.58, 0.66, 0.72), "rug": 0.2},
        "tr-wd145": {"cor": (0.80, 0.88, 0.92)},
        "bo-b": {"cor": (0.80, 0.88, 0.92)},
    },
    "storm-pegasis-100hf": {  # StormPegasisGoldRed1/2.jpg (Gold Red Ver.)
        "fo-pegasus": FACE_PEGASUS_VERMELHA,
        "cw-pegasus-i": {"cor": (0.85, 0.04, 0.04), "transl": True},
        "mw-storm": RODA_OURO,
        "tr-100": TRACK_VERMELHO_LE,
    },
    "storm-pegasis-105hf": {  # SPegasisGR.jpg e GRPegasisDVD.jpg (Gold Inferno Ver.): o mesmo esquema do Gold Red
        "fo-pegasus": FACE_PEGASUS_VERMELHA,
        "cw-pegasus-i": {"cor": (0.85, 0.04, 0.04), "transl": True},
        "mw-storm": RODA_OURO,
        "tr-105": TRACK_VERMELHO_LE,
    },
    "storm-pegasis-c145wf": {  # StormPegasusC145WF.jpg e GalaxyRedSPegasis.jpg (Galaxy Red Ver.): o mesmo esquema, com o track C145 vermelho
        "fo-pegasus": FACE_PEGASUS_VERMELHA,
        "cw-pegasus-i": {"cor": (0.85, 0.04, 0.04), "transl": True},
        "mw-storm": RODA_OURO,
        "tr-c145": TRACK_VERMELHO_LE,
    },
    "storm-phoenix-130b": {  # StormPhoenix.jpg: face creme com a fênix laranja (C), anel azul-turquesa translúcido, roda cromada
        "fo-fireblaze": {"textura": "C"},
        "cw-fireblaze": {"cor": (0.05, 0.68, 0.78), "transl": True},
    },
    "tornado-horuseus-130rsf": {  # T02200220...5.png e a folha de adesivos: face preta com o Hórus verde e dourado (A), anel preto (B), roda cromada
        "fo-horuseus": {"textura": "A"},
        "cw-horuseus": {"textura": "B"},
        "mw-cyclone": RODA_PRATA,
    },
    "twisted-befall-bd145rsf": {  # TwistedBefallBD145RSF.jpg: face, anel e track verde-água translúcidos, roda cromada (o texto da Fandom diz violeta e rosa, mas é o do Evil Befall; a foto do bey manda)
        "fo-befall": {
            "cor": (0.10, 0.62, 0.58),
            "emblema": {"png": DUMP + "FO_Befall/FO_Befall0A.png", "recolor": [(320, 350, 175, 1.0, 0.8), (270, 320, 195, 1.0, 1.1)]},
        },
        "cw-befall": {"cor": (0.10, 0.80, 0.62), "transl": True},
        "mw-twisted": RODA_PRATA,
        "tr-bd145": {"cor": (0.05, 0.55, 0.50)},
    },
    "vulcan-cetus-r145ds": {  # Keel crusher.jpg (a caixa do Keel Crusher 2-Pack): anel rosa-escuro (Fandom: "dark pink"), face prata, roda cromada
        "fo-cetus": {"cor": (0.79, 0.81, 0.82), "emblema": EMBLEMA_CETUS},
        "cw-cetus": {"cor": (0.92, 0.28, 0.45), "transl": True},
        "mw-vulcan": RODA_PRATA,
    },
    "vulcan-herculeo-130ds": {  # Vulcan Herculeo 130DS Top View.jpeg e a folha de adesivos: face azul com o leão dourado (A), anel amarelo translúcido (B)
        "fo-herculeo": {"textura": "A"},
        "cw-herculeo": {"textura": "B"},
        "mw-vulcan": RODA_PRATA,
    },
    "vulcan-horogium-bd145rs": {  # 6965502695_96acf343ff_b.jpg: face prata com o emblema preto (A), anel vermelho translúcido, roda cromada, track incolor
        "fo-tempo": {"textura": "A"},
        "cw-tempo": {"cor": (0.62, 0.05, 0.07), "transl": True},
        "mw-vulcan": RODA_PRATA,
        "tr-bd145": {"cor": (0.82, 0.88, 0.92)},
    },
}
