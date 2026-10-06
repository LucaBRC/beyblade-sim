# claude---(metal-b)
# Cor de arte dos beys da trilha metal-b (combos oficiais de peças que o jogo já tinha). As peças do dump trazem textura (recoloração A, a de onde vêm) e
# o que não tem entrada aqui fica com ela; o resto vem das fotos de produto da Fandom (beyblade.fandom.com, lidas em 06-10-2026; o arquivo vai em cada linha).
# Rodas de metal: Hell (Hades) e Galaxy são zinco prata nas fotos (a A do dump é amarela e azul chapadas); a Flame cai sozinha em RODAS_PRATA
# (paleta_combos_extras.py). Energy Ring: cor translúcida da foto (a textura de cada ER do dump é uma cor lisa).
# Emblemas de STL sem textura (chave `emblema`, ver emblema.py): Fang Leone Burning Claw = o hexágono preto e dourado de Fang_Leone_Faces.jpg recortado por
# pipeline/cores/emblema_hex.py (acervo/modelagem/_cores/emb-fang-burning-claw.png); Flame Serpent = o emb-serpent.png do Poison Serpent com o fundo vermelho
# virado laranja e a cobra verde virada amarelo-esverdeada, como na foto FlameSerpentSW145F.jpg (emb-flame-serpent.png).
EMBLEMA_FANG = "D:/beyblade/acervo/modelagem/_cores/emb-fang-burning-claw.png"
EMBLEMA_FLAME_SERPENT = "D:/beyblade/acervo/modelagem/_cores/emb-flame-serpent.png"

PRATA_HELL = {"cor": (0.72, 0.74, 0.77), "rug": 0.22}    # a mesma do Hell Beelzeb 125XF (paleta.py): zinco prata
PRATA_GALAXY = {"cor": (0.76, 0.78, 0.81), "rug": 0.18}  # Galaxy_Cancer_D125HF.jpg e Galaxy_Sagittario_145CS.jpg: zinco prata
AZUL_INFERNO = {"cor": (0.10, 0.50, 0.86), "rug": 0.18}  # Hell_Kerbecs_(Blue_Inferno).png e Hellkerbi4.jpg: roda anodizada azul-ciano
LARANJA_SERPENT = (0.95, 0.36, 0.05)                     # FlameSerpentSW145F.jpg: face laranja

PALETA = {
    # Hell_Crown_130FB: 0011.jpg. Face amarela com a coroa preta e o olho vermelho (a A do dump), Energy Ring rosa-choque translúcida, roda prata
    "hell-crown-130fb": {
        "mw-hades": PRATA_HELL,
        "cw-crown": {"cor": (0.93, 0.18, 0.48), "transl": True},
    },
    # Hell_Herculeo_100XF: T02200220 0250025011167093227.png. Face azul-marinho com o leão dourado (a A), Energy Ring violeta-azulada translúcida
    "hell-herculeo-100xf": {
        "mw-hades": PRATA_HELL,
        "cw-herculeo": {"cor": (0.30, 0.14, 0.78), "transl": True},
    },
    # Hell_Horuseus_85RS: T02200220 0250025011167093225.png e Hell Horuseus 85RS Contents.jpeg. Face preta com o emblema dourado e verde (a A), ER verde translúcida
    "hell-horuseus-85rs": {
        "mw-hades": PRATA_HELL,
        "cw-horuseus": {"cor": (0.04, 0.52, 0.22), "transl": True},
        "fo-horuseus": {"cor": (0.03, 0.04, 0.04)},
    },
    # Hades_Gil_100R2F: HadesGilHasbro.jpg. Energy Ring amarela translúcida e face âmbar com o dragão vermelho: a C do dump (fundo grená, desenho amarelo)
    # com o fundo levado ao âmbar e o desenho ao vermelho (recolor por matiz)
    "hades-gil-100r2f": {
        "mw-hades": PRATA_HELL,
        "cw-gil": {"cor": (0.98, 0.82, 0.10), "transl": True, "recolor": [(140, 210, 5, 1.0, 1.1)]},  # a estampa ciano do dump vira o vermelho da foto
        "fo-gil": {"textura": "C", "mapa": {"FO_Gil1C_Mat": "FO_Gil1A.png"}, "cor": (0.98, 0.60, 0.08),
                   "recolor": [(320, 360, 38, 1.0, 1.7), (40, 70, 5, 1.0, 0.95)]},
    },
    # Nightmare_Rex_UW145EWD: NightmareRex.png. Face e Energy Ring vermelhas translúcidas (a C do dump é a face vermelha com o T-Rex preto), roda de zinco
    # cinza-prata como a do Nightmare Rex SW145SD (paleta_leva_rex_serpent.py)
    "nightmare-rex-uw145ewd": {
        "mw-nightmare": {"cor": (0.66, 0.67, 0.69), "rug": 0.3},
        "fo-rex": {"textura": "C"},
        "cw-rex": {"cor": (0.85, 0.04, 0.08), "transl": True},
    },
    # Galaxy_Cancer_D125HF: Galaxy Cancer D125HF.jpg. Energy Ring incolor com as letras laranja, face âmbar com o caranguejo preto (a C do dump), roda prata
    "galaxy-cancer-d125hf": {
        "mw-galaxy": PRATA_GALAXY,
        "cw-gasher": {"cor": (0.93, 0.96, 1.0), "transl": True},
        "fo-gasher": {"textura": "C"},
    },
    # Galaxy_Sagittario_145CS: Galaxy_Sagittario_145CS.jpg. Face laranja com a flecha azul (a A do dump), Energy Ring vermelho-coral translúcida, roda prata
    "galaxy-sagittario-145cs": {
        "mw-galaxy": PRATA_GALAXY,
        "cw-sagittario": {"cor": (0.90, 0.22, 0.15), "transl": True},
    },
    # Flame_Cancer_D125RF: Flame Cancer D125RF.jpg. Energy Ring âmbar translúcida, face laranja-avermelhada com o caranguejo preto (a C do dump)
    "flame-cancer-d125rf": {
        "cw-gasher": {"cor": (1.0, 0.70, 0.10), "transl": True},
        "fo-gasher": {"textura": "C"},
    },
    # Flame_Bull_100F: Flame bull.jpg. Energy Ring laranja translúcida, face amarela com o touro claro (a B do dump), ponta F branca
    "flame-bull-100f": {
        "cw-bull": {"cor": (1.0, 0.50, 0.08), "transl": True},
        "fo-bull": {"textura": "B"},
        "bo-f": {"cor": (0.92, 0.93, 0.95)},
    },
    # Flame_Aries_H145FS: FlameAriesH145FS.jpg. Energy Ring de pedras cinza-claras, face grená (o fundo cinza do adesivo da A vira grená), track H145 laranja
    "flame-aries-h145fs": {
        "cw-aries": {"cor": (0.66, 0.67, 0.65), "opaca": True},
        "fo-aries": {"cor": (0.38, 0.05, 0.04), "fundo": ((99 / 255, 101 / 255, 99 / 255), (0.38, 0.05, 0.04))},
        "tr-h145": {"cor": (0.98, 0.65, 0.15)},
    },
    # Flame_Serpent_SW145F: FlameSerpentSW145F.jpg. Energy Ring vermelha-carmim translúcida, face laranja com a cobra amarelo-esverdeada
    "flame-serpent-sw145f": {
        "fo-serpent": {"cor": LARANJA_SERPENT, "emblema": EMBLEMA_FLAME_SERPENT},
        "cw-serpent": {"cor": (0.82, 0.03, 0.18), "transl": True},
    },
    # Hell_Kerbecs_BD145EWD (Blue Inferno Ver., edição limitada): Hell Kerbecs (Blue Inferno).png, Hellkerbi1.jpg e Hellkerbi4.jpg. Roda azul-ciano anodizada,
    # Energy Ring violeta translúcida, face azul-marinho escura (o fundo amarelo da A vira azul-marinho por matiz) com o leão preto
    "hell-kerbecs-bd145ewd": {
        "mw-hades": AZUL_INFERNO,
        "cw-kerbecs": {"cor": (0.50, 0.30, 0.85), "transl": True},
        "fo-kerbecs": {"cor": (0.03, 0.05, 0.18), "recolor": [(40, 75, 225, 1.0, 0.4)]},
    },
    # Fang_Leone_W105R2F (Burning Claw Ver., edição limitada): Bb106 wbba2.jpg e Fang Leone Burning Claw Defense Mode.jpg. Roda e Energy Ring vermelho-escuras
    # translúcidas, face preta com o leão dourado (Fang Leone Faces.jpg). aproximação: os adesivos dourados da roda não entram
    "fang-leone-w105r2f": {
        "mw-fang": {"cor": (0.36, 0.02, 0.04), "tinta": True},
        "cw-leone-ii": {"cor": (0.45, 0.02, 0.04), "transl": True},
        "fo-leone-ii": {"cor": (0.03, 0.03, 0.03), "emblema": EMBLEMA_FANG},
    },
}
