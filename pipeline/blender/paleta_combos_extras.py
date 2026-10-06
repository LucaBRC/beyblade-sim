# claude---(combos-extras)
# Cor de arte dos beys da leva combos-extras (combos oficiais de peças que o jogo já tinha). Só entra o que a malha não traz: as peças do dump
# trazem textura (recoloração A, a mesma dos beys de onde vêm) e os beys sem entrada aqui ficam com ela; a conferência com foto fica para a auditoria de cor (leva-cores).
# Cyber Pegasus 105F: a roda Cyber é um STL do Thingiverse, sem textura (cairia na cor de reserva). Mesma cor que a peça solta tem em paleta_pecas.py:
# Beywiki (Metal_Fight_Beyblade_-_Wheel_List): "original release ... painted a crimson red" (a foto da Fandom, CYBER.png, é a versão cromada)
# Serpent e Cetus: as faces e clear wheels são STL do dono (sem textura, cairiam no preto de reserva). As cores são as dos materiais dos glb
# prontos que o jogo já tem (acervo/modelagem/poison-serpent-sw145sd e grand-cetus-wd145rs, pintados pelas fotos do dono), convertidas de linear para sRGB.
# claude---(cores-3) Emblema do face bolt (chave `emblema` = PNG de 16,05 mm de lado, o mesmo mapa u = x / 16,05 + 0,5 do dump; o montar-bey.py o põe 0,05 mm acima do
# topo da face STL, ver emblema.py): Cetus = FO_Cetus0A.png do dump 3DS (o adesivo que o glb pronto do WD145RS já usa); Serpent = a foto da cobra do adesivo do glb pronto do
# Poison Serpent (modelo do Codex, fotos do dono), endireitada para a mesma convenção e com alfa fora do hexágono (acervo/modelagem/_cores/emb-serpent.png).
# Rodas: o dump traz as rodas de metal em cinza-chumbo escuro (a A) e o render sai quase preto. Fonte da cor: as fotos oficiais da Fandom das 6 rodas (Fusion Wheel -
# Storm/Dark/Burn/Flame/Rock/Grand: StormMetal.jpg, DARK.png, BURN.png, FLAME.png, BeybladeLegendsRockLeone145WBFusionWheel.png, GRAND.png): zamak cromado/prata, sem pintura
# (a Cyber é a exceção pintada, abaixo, e a Storm Aquario 100HF/S tem a roda branca da foto do dono). Mesmo acabamento de metal dos beys antigos (rug = rugosidade).
# Vale para o bey e para a peça: paleta.da_peca cai aqui quando o bey não tem entrada própria para a roda.
EMBLEMA_CETUS = "D:/beyblade/acervo/dump-3ds/obj/parts/FO_Cetus/FO_Cetus0A.png"
EMBLEMA_SERPENT = "D:/beyblade/acervo/modelagem/_cores/emb-serpent.png"

PRATA_VIVA = {"cor": (0.80, 0.82, 0.85), "rug": 0.12}  # a mesma da Flame do Flame Byxis 230WD (paleta.py)
RODAS_PRATA = {
    "mw-storm": PRATA_VIVA,
    "mw-flame": PRATA_VIVA,
    "mw-rock": PRATA_VIVA,
    "mw-dark": {"cor": (0.72, 0.74, 0.77), "rug": 0.2},   # a do Diablo Nemesis: o Dark é um pouco mais fosco que o Storm na foto
    "mw-burn": {"cor": (0.60, 0.62, 0.64), "rug": 0.42},  # a do Burn Fireblaze 135MS (paleta.py, foto do dono): zinco fosco; a peça e os beys novos ficam iguais
    "mw-grand": {"cor": (0.70, 0.72, 0.76), "rug": 0.2},  # Fandom GRAND.png: prata (o G4 Tournament Prize é gunmetal, e o glb do dono do WD145RS também)
}

VERMELHO_SERPENT = (0.37, 0.05, 0.05)  # "vermelho rubi ABS" do Poison Serpent
VERDE_SERPENT = (0.12, 0.50, 0.20)     # "verde esmeralda translúcido PC" do Poison Serpent

PALETA = {
    "cyber-pegasus-105f": {
        "mw-cyber": {"cor": (0.70, 0.03, 0.07), "tinta": True},
    },
    "burn-serpent-wa130es": {
        "fo-serpent": {"cor": VERMELHO_SERPENT, "emblema": EMBLEMA_SERPENT},
        "cw-serpent": {"cor": VERDE_SERPENT, "transl": True},
    },
    "storm-serpent-t125hf": {
        "fo-serpent": {"cor": VERMELHO_SERPENT, "emblema": EMBLEMA_SERPENT},
        "cw-serpent": {"cor": VERDE_SERPENT, "transl": True},
    },
    "grand-cetus-t125rs": {  # glb pronto do Grand Cetus WD145RS: clear wheel branco-azulada, face cinza-prata, roda prata (cores-3; a gunmetal do glb do dono era quase preta no render)
        "cw-cetus": {"cor": (0.88, 0.94, 1.0), "transl": True},
        "fo-cetus": {"cor": (0.79, 0.81, 0.82), "emblema": EMBLEMA_CETUS},
        "mw-grand": RODAS_PRATA["mw-grand"],
    },
}
