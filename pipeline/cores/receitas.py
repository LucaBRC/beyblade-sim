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
}
