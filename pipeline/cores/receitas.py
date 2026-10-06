# claude---(leva-cores)
# Receita de cor de cada glb pronto: passos ('emblema', nó, png), ('cor', material, sRGB, {extras}) ou ('imagem', material, png).
# Fonte de cada passo no comentário (fotos em D:\searchbeyblade\lote-N\<bey>\fotos).
ACERVO = 'D:/beyblade/acervo/modelagem'
EMB = f'{ACERVO}/_cores'

RECEITA = {
    # lote-4/omega-dragonis-85xf/fotos/cima-1.jpg: face violeta com o dragão claro
    'omega-dragonis-85xf': [('emblema', 'fo-dragonis', f'{EMB}/emb-omega.png')],
    # lote-3/death-quetzalcoatl-125rdf/fotos/cima-1.jpg: face bronze com o dragão prata e escuro
    'death-quetzalcoatl-125rdf': [('emblema', 'fo-quetzalcoatl', f'{EMB}/emb-quetzalcoatl.png')],
    # lote-3/duo-uranus-230wd/fotos/cima-1.jpg: face verde-limão translúcida com a caveira preta
    'duo-uranus-230wd': [('emblema', 'fo-uranus', f'{EMB}/emb-uranus.png')],
    # lote-4/fusion-hades-ad145swd/fotos/cima-1.jpg: face laranja-vermelha com a chama violeta
    # + clear wheel lilás-prata translúcida, não roxa (mesmas fotos: cima-1, pecas-1)
    'fusion-hades-ad145swd': [('emblema', 'fo-hades', f'{EMB}/emb-hades.png'), ('cor', 'hades-roxo-fume', (0.74, 0.68, 0.86))],
    # lote-2/kreis-cygnus-145wd/fotos/pecas-2.png: face preta com o cisne azul-claro de contorno branco
    'kreis-cygnus-145wd': [('emblema', 'fo-cygnus', f'{EMB}/emb-kreis.png')],
    # lote-4/mercury-anubis-85xf/fotos/perspectiva-1.jpg: face azul-aço com o Anúbis vinho de contorno branco
    'mercury-anubis-85xf': [('emblema', 'fo-anubius', f'{EMB}/emb-anubis.png')],
    # emblemas recoloridos do dump (recolorir.py; a cor vem da foto citada lá)
    'beat-lynx-th170wd': [('imagem', 'FO_Lynx0A_Mat-decal', f'{EMB}/rec-fo-lynx.png')],
    'blitz-striker-100rsf': [('imagem', 'FO_Striker_baku0A_Mat-decal', f'{EMB}/rec-fo-striker.png')],
    'wing-pegasis-90wf': [('imagem', 'FO_Pegasus_4D0A_Mat-decal', f'{EMB}/rec-fo-pegasus-wing.png')],
    # v2 do STL do dono = o mesmo Storm Pegasus 105RF (Takara BB-28): clear wheel azul translúcida e a face da v1 (fotos do dono e lote-1)
    'storm-pegasus-105rf-v2': [('imagem', 'FO_Pegasus_baku0A_Mat-decal', f'{EMB}/rec-fo-pegasus-storm.png'),
                               ('cor', 'pegasus-i-azul', (0.08, 0.30, 0.85))],
    # claude---(cores-2) Flash Sagittario 230WD (BB-126). Emblema: o glb trazia o adesivo da Sagittario I (arco e flecha, "2010"), emprestado; o certo é a máscara
    # amarela sobre raios laranja da caixa (lote-2/flash-sagittario-230wd/fotos/caixa-1.jpg), que está no rip do Evolution (emblema_rip.py -> emb-sagittario-ii.png).
    # Roda: a caixa (caixa-1, caixa-2 com a roda explodida, ponta-1 nos dois modos) e o cartão da Hasbro (hasbro-1) mostram o metal frame e o core PRATA/cromados
    # com o 4D Clear Wheel dourado por cima; o glb tinha frame dourado e core bronze (cima-1, perspectiva-1 e lado-1 da pasta são prints do anime: não valem).
    # Track 230 e ponta WD já estão em creme translúcido (wd-branco, track-branco), como na caixa (ponta-1) e no cartão: sem mudança. Clear wheel âmbar e face laranja: ok.
    'flash-sagittario-230wd': [('imagem', 'FO_Sagittario0A_Mat-decal', f'{EMB}/emb-sagittario-ii.png'),
                               ('cor', 'flash-frame-ouro', (0.80, 0.82, 0.85), {'rug': 0.16, 'metal': 1.0}),
                               ('cor', 'flash-core-bronze', (0.72, 0.74, 0.78), {'rug': 0.26, 'metal': 1.0})],
    # Sol Blaze V145AS: SEM receita (o glb em acervo/modelagem/sol-blaze/ já bate com a Fandom, Sol_Blaze_V145AS, lida pela busca de 06-10-2026): face bolt "a
    # scorching-yellow Sun on a red Face Bolt" (fo-vermelho + o decalque do sol, facebolt-topo.png: emblema sim), Energy Ring Blaze "bright orange" (blaze-laranja-
    # translucido, sRGB ~255/178/20), roda Sol "painted a metallic red" com um destaque amarelo a cada segundo espinho (sol-metal-vermelho + sol-metal-chamas). V145 e AS
    # vermelhos translúcidos: sem fonte de cor contra, ficam.
}
