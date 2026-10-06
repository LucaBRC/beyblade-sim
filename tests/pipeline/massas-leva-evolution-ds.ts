// claude---(leva-evolution-ds) Massas (g) e exceções por peça das malhas do Evolution (3DS), do DS e do mobile (acervo/rips-jogos). Massa publicada na
// Fandom (data/parts) ou, onde a Fandom não dá, volume da malha × densidade (comentário `aproximação:` no arquivo da peça). Cada exceção vale só para a
// peça e leva `aproximação:` (regra 9 de docs/agentes/LEIA-ME.md).
export const MASSA_LEVA_EVOLUTION_DS: Record<string, number> = {
  // Evolution (3DS): Warrior Wheels (volume × zamak 6,6), Stone Face Byakko, Beelzeb (ER 3,0 e face 1,0 pela Fandom), SD160 e PF (volume × 1,1)
  'mw-byakko': 30.43, 'mw-fenrir': 31.59, 'mw-garudas': 28.08, 'fo-byakko': 1.0, 'cw-beelzeb': 3.0, 'fo-beelzeb': 1.0, 'tr-sd160': 2.75, 'bo-pf': 0.64,
  // mobile (Beyblade Battles): Jupiter 3,1, Striker II 3,3 e o core Destructor 5,8 (Fandom)
  'cw-jupiter-mobile': 3.1, 'cw-striker-mobile': 3.3, 'cw-destructor-mobile': 5.8,
  // DS Metal Fight: as 6 rodas Metal System com peso publicado (Fandom, Wheel - <nome>), Pegasus e Leone (clear + metal fundidos: soma das peças do jogo,
  // aproximação: 30,4 + 2,9 e 31,4 + 3,0) e a face Cancer (1 g)
  'mw-aquario-ds': 35.5, 'mw-virgo-ds': 37.0, 'mw-pegasus-ds': 33.3, 'mw-bull-ds': 35.5, 'mw-sagittario-ds': 32.9, 'mw-quetzalcoatl-ds': 34.5,
  'mw-pisces-ds': 35.4, 'mw-leone-ds': 34.4, 'fo-cancer-ds': 1.0,
  // DS Metal Fusion, Metal Masters e Bakushin Susanow Attacks (sem peso publicado: volume × 6,35 nas rodas, × 1,1 no plástico; faces 1 g)
  'mw-disaster-ds': 49.58, 'mw-ancient-ds': 45.55, 'mw-big-ds': 74.36, 'fo-mac-ds': 1.0, 'cw-mac-ds': 10.79, 'tr-320-ds': 8.69, 'bo-yen-ds': 6.33,
};

/** Teto de densidade (g/cm³) só destas peças (o padrão é 7,5 no metal e 1,6 no plástico). */
export const TETO_DENSIDADE_LEVA_EVOLUTION_DS: Record<string, number> = {
  // aproximação: medido 8,57 g/cm³ (35,5 g em 4,145 cm³), teto 7,5. A malha do DS (coarse, 1164 triângulos, 45% de abertura) tem ~25% menos volume
  // que as outras rodas do mesmo jogo (média 6,35 g/cm³ nas 8 com peso publicado); o sim usa a massa da Fandom e só a forma
  'mw-bull-ds': 8.6,
};

/** Centroide fora do eixo (m) só destas peças (o padrão é 0,5 mm). */
export const TOLERANCIA_CENTRO_LEVA_EVOLUTION_DS: Record<string, number> = {
  // aproximação: Fenrir e Garudas são simétricas só da esquerda para a direita (Fandom: "symmetrical from left-to-right"), então o centroide fica fora
  // do eixo: Fenrir (−0,00; −0,98) mm, Garudas (1,45; −0,39) mm, arredondados para 0 no jogo. O compilar-bey.ts trata o bey como corpo de revolução e
  // ignora o desvio horizontal (como o M145: 0,9 mm). No brinquedo a Warrior Wheel é balanceada pela Element Wheel, que o jogo não tem
  'mw-fenrir': 1.0e-3, 'mw-garudas': 1.5e-3,
};
