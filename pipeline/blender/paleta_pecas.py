# claude---(oficina-visual)
# Cor de arte por PEÇA (id da geometria: fo-, cw-, mw-, tr-, bo- + id), para a peça que nenhum bey de fábrica usa e que o dump não pinta
# (STL sem textura). Mesmas chaves de paleta.py (textura, cor, transl, rug...). Peça solta com textura do dump não precisa de linha aqui
# (a recoloração A do dump, ou a entrada que a leva dela deixou em paleta_leva_*.py sob a chave de um combo que o jogo não tem); sem
# textura e sem cor o pipeline para com erro (pipeline/gerar-pecas.ts), nunca cai no cinza de reserva. Cada linha com a fonte da cor.
PALETA_PECAS = {
    # Spin Track S130 (Shield 130, STL do Thingiverse 7138790, sem textura): cinza-escuro. Fonte: Beywiki, Jade_Jupiter_S130RB
    # (http://wiki.worldbeyblade.org/index.php?title=Jade_Jupiter_S130RB), "dark grey hue", como a leva-dump-combos anotou em 06-10-2026
    # (paleta_leva_dump_combos.py; não reconferido nesta trilha: a Beywiki estava fora do ar). O render de conferência mostra cinza-chumbo.
    "tr-s130": {"cor": (0.17, 0.17, 0.19)},
    # claude---(juntar-6) as 16 peças do Thingiverse da leva 7 (STL sem textura): as cores e as fontes são as de pipeline/cores-thingiverse.ts (CORES), a pesquisa da leva
    # (render de conferência em D:\beyblade\renders\levas-tudo\<id>). plástico: só a cor; translúcido: transl; metal: a cor da roda.
    "tr-160": {"cor": (0.48, 0.18, 0.82)},  # foto oficial da peça (Takara Tomy, via beyblade.fandom.com): Track_160_img1.jpg (violeta)
    "tr-sr200": {"cor": (0.05, 0.55, 0.38)},  # foto oficial da peça (Takara Tomy, via beyblade.fandom.com): Track_sr200_img.jpg (verde esmeralda)
    "bo-bsf": {"cor": (0.85, 0.18, 0.08)},  # foto oficial da peça (Takara Tomy, via beyblade.fandom.com): Bottom_bsf_img.jpg (vermelho)
    "bo-bwd": {"cor": (0.07, 0.62, 0.52)},  # foto oficial da peça (Takara Tomy, via beyblade.fandom.com): Bottom_bwd_img.jpg (verde-água)
    "bo-gf": {"cor": (0.20, 0.20, 0.22)},  # foto oficial da peça (Takara Tomy, via beyblade.fandom.com): Bottom_gf_img.jpg (cinza-escuro; o miolo é cinza mais claro)
    "bo-sb": {"cor": (0.50, 0.16, 0.88)},  # foto oficial da peça (Takara Tomy, via beyblade.fandom.com): Bottom_sb_img1.jpg (violeta)
    "bo-wsf": {"cor": (0.30, 0.62, 0.85)},  # foto oficial da peça (Takara Tomy, via beyblade.fandom.com): Bottom_wsf_img.jpg (azul-claro)
    # LRF: corpo ciano translúcido e borracha rosa-magenta (foto oficial da peça (Takara Tomy, via beyblade.fandom.com): Bottom_lrf_img.jpg). aproximação: a borracha é a ponta exposta, de 0 a 2,77 mm (o corpo começa em 2,768 mm no STL do Thingiverse; a borracha sobe até 7,37 mm por dentro dele)
    "bo-lrf": {"cor": (0.20, 0.78, 0.90), "transl": True, "borracha_ate_mm": 2.77, "cor_borracha": (0.82, 0.12, 0.40)},
    "bo-cf-thingiverse": {"cor": (0.30, 0.20, 0.78)},  # foto oficial da peça (Takara Tomy, via beyblade.fandom.com): Bottom_cf_img.jpg (violeta-azulado)
    "bo-pf-thingiverse": {"cor": (0.55, 0.14, 0.10)},  # foto oficial da peça (Takara Tomy, via beyblade.fandom.com): Performance_Tip_-_PF.png (render do jogo, vermelho-escuro)
    "mw-clay": {"cor": (0.92, 0.92, 0.92)},  # foto oficial da peça (Takara Tomy, via beyblade.fandom.com): Clay.png e LightWheelClay.jpg (Light Wheel branca, plástico)
    "mw-mad": {"cor": (0.92, 0.92, 0.92)},  # foto oficial da peça (Takara Tomy, via beyblade.fandom.com): Mad.png e LightWheelMad.jpg (Light Wheel branca, plástico)
    "mw-cyber": {"cor": (0.70, 0.03, 0.07), "tinta": True},  # Beywiki (Metal_Fight_Beyblade_-_Wheel_List): "original release ... painted a crimson red" (a foto da Fandom, CYBER.png, é a versão cromada)
    "mw-khaosx": {"cor": (0.66, 0.68, 0.72)},  # sem foto nem página (a roda não existe na Fandom nem na Beywiki): zinco claro, o acabamento padrão das rodas do jogo
    "cw-gemios": {"cor": (0.90, 0.75, 0.20), "transl": True},  # foto oficial da peça (Takara Tomy, via beyblade.fandom.com): GEMIOS.jpg (amarelo-dourado translúcido; os detalhes pintados não entram)
    "cw-pisces": {"cor": (0.14, 0.18, 0.28), "transl": True},  # foto oficial da peça (Takara Tomy, via beyblade.fandom.com): PISCES.jpg (fumê azul-escuro translúcido; os dentes de tubarão prateados não entram)
    # claude---(metal-pecas) as 6 peças de revolução da saga Metal (STL por medidas, sem textura): a cor é a da foto oficial da peça (Takara Tomy, via
    # beyblade.fandom.com), lida em 06-10-2026. Track e ponta são plástico fosco (só a cor; a translucidez da foto não entra: `transl` só vale na clear wheel)
    "bo-bs": {"cor": (0.95, 0.78, 0.08)},  # BottomBallSharp.jpg (amarelo)
    "bo-mb": {"cor": (0.14, 0.14, 0.15), "transl": True},  # Bottom_mb_img.jpg (corpo fumê; a bola de aço prateada não tem cor própria: a malha é uma só)
    "bo-rb": {"cor": (0.14, 0.14, 0.15), "transl": True, "borracha_ate_mm": 3.06, "cor_borracha": (0.78, 0.10, 0.50)},  # Bottom_rb_img.jpg (corpo fumê, bola de borracha rosa-magenta: a calota até 3,06 mm)
    "tr-df105": {"cor": (0.20, 0.78, 0.92)},  # Track_df105_img.jpg (azul-ciano)
    "tr-ch120": {"cor": (0.82, 0.05, 0.18)},  # CH120.jpg (vermelho-carmim)
    "tr-gb145": {"cor": (0.80, 0.92, 0.10)},  # Track_gb145.jpg (verde-limão)
}
