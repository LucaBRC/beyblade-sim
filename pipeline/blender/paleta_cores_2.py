# claude---(cores-2)
# Cores e emblemas dos beys do dump que ficaram sem fonte na leva-cores (Rock Aries, Rock Scorpio, Rock Zurafa, Thermal Lacerta) e o emblema do
# Counter Leone. A paleta.py junta isto POR BEY E POR PEÇA (nunca `PALETA.update`, que apagaria o que a leva-dump-combos já pôs no Counter Leone).
# Fontes: o texto da Fandom (beyblade.fandom.com, páginas do bey e da peça) lido pela ferramenta de busca em 06-10-2026, com a frase entre aspas;
# a Fandom e a Beywiki recusaram o acesso direto (402 / conexão recusada), sem foto dessas peças no disco. As recolorações A, B e C do dump
# (CW_<x>A/B/C.png, 16x16 de uma cor) serviram para ver qual delas bate com o texto; "cor" só onde nenhuma bate.
EMB = "D:/beyblade/acervo/modelagem/_cores"
TURQUESA = (0.09, 0.60, 0.64)        # corpo do face bolt do Counter Leone: turquesa (leva-dump-combos, CounterLeoneHasbro.jpg)
VIOLETA_ARIES = (0.38, 0.14, 0.66)   # Energy Ring Aries violeta-escuro translúcido

AJUSTES = {
    # Face Bolt Counter Leone: leão de FRENTE, vermelho, coroado, em hexágono turquesa. A Fandom (Face_Bolt_-_Counter_Leone): "this variant displays the
    # lion facing forwards rather than to the side" (a Leone I, FO_Leone_baku do dump, é o punho com LEO e o leão de perfil, que o Rock Leone usa).
    # Emblema desenhado por pipeline/cores/emblema_counter_leone.py (nenhum rip tem a arte na cor certa: ver o cabeçalho dele). O id de peça `leone` é
    # compartilhado com o Rock Leone, então o emblema vai na paleta DESTE bey, não da peça (mudar de peça mexeria nos dados do jogo).
    "counter-leone-d125b": {
        "fo-leone": {"png": f"{EMB}/emb-counter-leone.png", "cor": TURQUESA},
    },
    # Rock Aries ED145B (Hasbro BB-45). Fandom, Energy Ring - Aries: "originally released as a bright pink" Energy Ring and "then released in a new
    # color, a dark violet" (a rosa é a CW_AriesB do dump, a Clay Aries da Takara; a A do dump, verde-oliva escuro, não existe no brinquedo). O Rock
    # Aries é o relançamento da Hasbro, a cor nova: violeta. DÚVIDA: se o dono preferir a rosa, trocar por {"textura": "B"}. Face Bolt Aries:
    # "ram skull" com "ARIES" (o FO_Aries do dump, A: crânio claro em fundo cinza; no jogo o texto fica em cima, na Fandom embaixo). Rock cinza e ED145
    # (três asas livres, Fandom): sem fonte de cor, ficam a A do dump.
    "rock-aries-ed145b": {
        "cw-aries": {"cor": VIOLETA_ARIES, "transl": True},
    },
    # Rock Scorpio T125JB (BB-65). Fandom, Rock Scorpio T125JB / Energy Ring - Scorpio: o Energy Ring "is a brownish-red color"; Face Bolt Scorpio "Green on
    # a brown face" (o FO_Scorpio A do dump, escorpião verde em fundo marrom: bate). A CW_ScorpioC do dump é o marrom-avermelhado: textura C.
    "rock-scorpio-t125jb": {
        "cw-scorpio": {"textura": "C"},
    },
    # Thermal Lacerta WA130HF (BB-74). Fandom, Thermal Lacerta WA130HF / Energy Ring - Lacerta: o Energy Ring "is translucent bright pink-red" e "Lacerta has a
    # bright red plastic clear wheel and face bolt" (face vermelha com a lagartixa azul-esverdeada: FO_Lacerta A do dump, bate; a CW_LacertaA do dump é
    # rosa-vivo, bate com o "pink-red": nada muda, o escuro do render é a translucidez sobre o interior, igual aos outros Energy Rings). Thermal: a roda
    # "appears to be red" só na versão WBBA (a comum fica cromada, A). WA130 e HF sem fonte de cor. A entrada fica só para registrar a conferência.
    "thermal-lacerta-wa130hf": {},
    # Rock Zurafa R145WB (BB-78). Fandom, Rock Zurafa R145WB: "a yellow-green Qilin with 'GIRAFFE' written across" (o FO_Zurafa A do dump, quilin amarelo
    # de contorno verde: bate) e o Energy Ring é "elliptical" com "an opaque flame-like design along the points" (a CW_ZurafaA do dump, amarelo translúcido).
    # Sem fonte de cor para o resto: nada muda; a entrada fica só para registrar a conferência.
    "rock-zurafa-r145wb": {},
}
