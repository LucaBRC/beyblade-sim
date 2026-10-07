// claude---(integra-assets) Massas (Fandom, as de data/parts) e exceções por peça das malhas do pedido de integração dos assets do dono
// (acervo/modelagem/<bey>/ficha.json). Cada exceção vale só para a peça e leva `aproximação:` (regra 9 de docs/agentes/LEIA-ME.md).
export const MASSA_ASSETS: Record<string, number> = {
  // M1: Storm Pegasus 105RF v2, Lightning L-Drago 100HF, Kreis Cygnus 145WD, Flash Sagittario 230WD
  'fo-pegasus-v2': 1.0, 'cw-pegasus-i': 2.9, 'bo-rf-v2': 0.8,
  'fo-l-drago-i': 1.0, 'cw-l-drago-i': 3.9, 'mw-lightning': 30.0,
  'fo-cygnus': 1.0, 'cw-cygnus': 3.3, 'mw-kreis': 42.9,
  'fo-sagittario-ii': 1.0, 'cw-sagittario-ii': 3.3, 'mw-flash': 45.6,
  // M2: Beat Lynx TH170WD, Twisted Tempo 145WD, Blitz Striker 100RSF, Proto Nemesis AD145D
  'fo-lynx': 1.0, 'cw-lynx': 3.0, 'mw-beat': 38.6, 'tr-th170': 4.4,
  'fo-tempo': 1.0, 'cw-tempo': 2.7, 'mw-twisted': 47.6,
  'fo-striker-ii': 1.0, 'cw-striker-ii': 3.3, 'mw-blitz': 43.7, 'bo-rsf': 0.8,
  'fo-nemesis-x': 1.0, 'cw-nemesis-x': 3.3, 'mw-proto': 29.5,
  // M3: Phantom Orion B:D, Variares D:D, Duo Uranus 230WD, Fusion Hades AD145SWD
  'fo-orion': 1.0, 'cw-orion': 3.0, 'mw-phantom': 42.8, 'bo-bd': 3.5,
  'fo-variares': 1.0, 'mw-variares-frame': 39.7, 'cw-variares-pc': 3.9, 'bo-dd': 5.5,
  'fo-uranus': 1.0, 'cw-uranus': 2.4, 'mw-duo': 42.3,
  'fo-hades': 1.0, 'cw-hades': 3.2, 'mw-fusion': 44.1, 'bo-swd': 0.8,
  // M4: Death Quetzalcoatl 125RDF, Omega Dragonis 85XF, Mercury Anubis 85XF, Wing Pegasis 90WF
  'fo-quetzalcoatl': 1.0, 'cw-quetzalcoatl': 2.6, 'mw-death': 43.6, 'tr-125': 1.0, 'bo-rdf': 1.1,
  'fo-dragonis': 1.0, 'cw-dragonis': 2.9, 'mw-omega': 37.8, 'tr-85': 0.86, 'bo-xf': 0.68,
  'fo-anubius': 1.0, 'cw-anubius': 2.9, 'mw-mercury': 29.0,
  'mw-wing': 45.1, 'tr-90': 0.9, 'bo-wf': 0.6,
  // claude---(modos-assets) a roda na pose do 2º modo: a mesma peça, a mesma massa
  'mw-kreis-ataque': 42.9, 'mw-flash-ataque': 45.6, 'mw-phantom-ataque': 42.8, 'mw-duo-ataque': 42.3, 'mw-death-defesa': 43.6, 'mw-omega-barrage': 37.8,
  'mw-fusion-defesa': 44.1, // claude---(modos-malhas)
};

/** Teto de densidade (g/cm³) só destas peças (o padrão é 7,5 no metal e 1,6 no plástico). */
export const TETO_DENSIDADE_ASSETS: Record<string, number> = {
  // M1
  // aproximação: medido 9,36 g/cm³ (30,0 g em 3,205 cm³), teto 7,5. A malha do STL do dono é uma casca fina fechada por voxel (ficha.json,
  // "mw-lightning: casca fina"); o sim usa a massa da Fandom e só a forma, que é a da peça (roda de 45,7 mm, 6 saliências)
  'mw-lightning': 9.4,
  // aproximação: medido 7,56 g/cm³ (45,6 g em 6,029 cm³), teto 7,5. A roda Flash (frame + core, STL do dono) tem ~1% menos volume que o zamak pede;
  // o sim usa a massa da Fandom e só a forma
  'mw-flash': 7.6,
  // M2
  // aproximação: medido 8,68 g/cm³ (43,7 g em 5,037 cm³), teto 7,5. A MW_Blitz do dump é uma casca aberta (frame e core fundidos, 29% de abertura): o
  // voxel dá 20% menos volume que o zamak (~6,9 g/cm³) pede; o sim usa a massa da Fandom e só a forma, que é a da peça
  'mw-blitz': 8.7,
  // M3
  // aproximação: medido 8,25 g/cm³ (42,8 g em 5,190 cm³), teto 7,5. A MW_Phantom do dump (frame de metal + core de PC + esferas, 34% de abertura) tem
  // ~15% menos volume que o zamak pede; o sim usa a massa da Fandom e só a forma
  'mw-phantom': 8.3,
  // M4
  // aproximação: medido 8,06 g/cm³ (43,6 g em 5,410 cm³), teto 7,5. A roda Death do STL do dono (frame + core) mede 15 a 20% acima do zinco (ficha.json,
  // "densidade da roda ~8,1 g/cm3"); o sim usa a massa da Fandom e só a forma, que é a da peça
  'mw-death': 8.1,
  // claude---(modos-assets) as poses do 2º modo têm o mesmo problema das de fábrica: Flash 7,61 (45,6 g em 5,995 cm³), Death 8,13 (43,6 g em 5,361 cm³).
  // O Phantom no Ataque é o STL do dono (sem a abertura do dump): 7,98 (42,8 g em 5,362 cm³); o sim usa a massa da Fandom e só a forma
  'mw-flash-ataque': 7.7, 'mw-death-defesa': 8.2, 'mw-phantom-ataque': 8.0,
};

/** Piso de densidade (g/cm³) só destas peças (o padrão é 4,5 no metal e 0,7 no plástico). */
export const PISO_DENSIDADE_ASSETS: Record<string, number> = {
  // M3
  // aproximação: medido 3,65 g/cm³ (44,1 g em 12,068 cm³), piso 4,5. A roda Fusion (frame de metal + frame de borracha + core, STL do dono) é a união dos
  // três corpos, com pedaços do core dentro dos anéis (ficha.json: "volume do core inclui pedaços dos anéis"); o sim usa a massa da Fandom e só a forma
  'mw-fusion': 3.6,
  'mw-fusion-defesa': 3.6, // claude---(modos-malhas) a mesma união de três corpos, na pose Defesa: 44,1 g em 12,069 cm³
};

/** Centroide fora do eixo (m) só destas peças (o padrão é 0,5 mm). */
export const TOLERANCIA_CENTRO_ASSETS: Record<string, number> = {
  // M1
  // aproximação: centroide da roda Lightning em (0,75; −1,30) mm, 1,5 mm do eixo, arredondado para 0 no jogo. A casca fina do STL do dono não é
  // simétrica (a roda tem 6 saliências, 3 cobertas pela ring); o compilar-bey.ts trata o bey como corpo de revolução e ignora o desvio horizontal
  'mw-lightning': 1.4e-3,
  // claude---(modos-assets) aproximação: no Ataque do Duo o frame girado 90° deixa a roda descentrada (Fandom: "heavily unbalanced, lopsided"),
  // centroide em (0,48; −0,34) mm; o compilar-bey.ts trata o bey como corpo de revolução e ignora o desvio horizontal
  'mw-duo-ataque': 0.6e-3,
};
