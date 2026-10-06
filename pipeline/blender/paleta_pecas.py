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
}
