// claude---(calibrar-pontas)
// Alvos por PONTA (decisão do dono, 05-10-2026: na física o tempo solo vem da ponta, não do tipo do bey; o Arcade
// diferencia os tipos pelo STA). Cada ponta cai numa família pela forma e pelo μ do dado, e a faixa é a da família
// (opção B de docs/agentes/nuvem/calibrar-pontas-2-resultado.md: ar recalibrado, a stamina gira mais que a defesa).
// Reais: a flat de borracha (Pegasus 105RF) e o teto da bola (Leone 145WB). O resto é `design`. Um bey por ponta mede a
// ponta: o de referência quando há, senão o primeiro em ordem alfabética (regra fixa, sem escolha a dedo).
// Fidelidade (tests/fidelidade) NÃO entra: ela confere, não guia.

import type { Alvo } from './alvos.ts';

export type Familia = 'flatBorracha' | 'afiadaBorracha' | 'flatPlastico' | 'bola' | 'stamina';

export const FAMILIAS: Readonly<Record<Familia, { min: number; max: number; fonte: string }>> = {
  flatBorracha: { min: 20, max: 69, fonte: 'real: Storm Pegasus 105RF, fórum 20–25 s; outra fonte 1:09 (acervo/medicao-video-audio/RELATORIO.md)' },
  afiadaBorracha: { min: 20, max: 69, fonte: 'design: a borracha agarra e gasta o giro como a flat de borracha' },
  flatPlastico: { min: 40, max: 120, fonte: 'design: menos agarre que a borracha, mais que a bola' },
  bola: { min: 150, max: 250, fonte: 'real no teto: Rock Leone DF145WB ≈ 250 s, confiança baixa (pesquisa-codex/comportamento-e-placares.md); piso design' },
  stamina: { min: 250, max: 380, fonte: 'design: decisão do dono (05-10-2026), a stamina gira mais que a defesa' },
};

/** ponta → família e o bey que a mede (a regra está no topo; o teste confere que o bey usa a ponta) */
export const PONTAS: Readonly<Record<string, { familia: Familia; bey: string }>> = {
  rf: { familia: 'flatBorracha', bey: 'storm-pegasus-105rf' },
  'rf-v2': { familia: 'flatBorracha', bey: 'storm-pegasus-105rf-v2' },
  r2f: { familia: 'flatBorracha', bey: 'fang-leone-w105r2f' }, // claude---(metal-b) o primeiro em ordem alfabetica mudou
  rsf: { familia: 'flatBorracha', bey: 'blitz-striker-100rsf' },
  rdf: { familia: 'flatBorracha', bey: 'death-quetzalcoatl-125rdf' },
  // claude---(hybrid-regra) referência fixa: o counter-tempo-130rs entrou e viria primeiro em ordem alfabética, mas um bey novo não move a calibração de uma
  // ponta (o patch da RS teria de ser reconferido pelo medidor); a RS segue medida no grand-cetus-t125rs. claude---(pacote-no-portao) o motivo dado antes,
  // "o novo é estimado", não distinguia os dois: o grand-cetus-t125rs também é estimado (±0,3 mm, sem STL)
  rs: { familia: 'afiadaBorracha', bey: 'grand-cetus-t125rs' }, // claude---(combos-extras) o primeiro em ordem alfabetica mudou
  cs: { familia: 'afiadaBorracha', bey: 'galaxy-sagittario-145cs' }, // claude---(metal-b) idem
  lf: { familia: 'flatPlastico', bey: 'meteo-l-drago-lw105lf' },
  hf: { familia: 'flatPlastico', bey: 'burn-sagittario-105hf' }, // claude---(metal-a) o primeiro em ordem alfabetica mudou
  'hf-s': { familia: 'flatPlastico', bey: 'storm-aquario-100hf-s' },
  mf: { familia: 'flatPlastico', bey: 'spiral-capricorn-90mf' }, // claude---(metal-c) o primeiro em ordem alfabetica mudou
  sf: { familia: 'flatPlastico', bey: 'rock-aquario-125sf' }, // claude---(metal-c) a SF (Semi-Flat de plastico, forma flat) entrou no Rock Aquario 125SF
  wf: { familia: 'flatPlastico', bey: 'bakushin-susanow-90wf' }, // claude---(juntar-6) o primeiro em ordem alfabetica mudou
  xf: { familia: 'flatPlastico', bey: 'bakushin-beelzeb-t125xf' }, // claude---(metal-a) o primeiro em ordem alfabetica mudou
  // claude---(metal-d) referência fixa: o poison-scorpio-m145q viria primeiro em ordem alfabética, mas tem hR ±1,0 mm (sem bey com STL que divida peça)
  q: { familia: 'flatPlastico', bey: 'storm-aquario-m145q' }, // claude---(combos-extras) o primeiro em ordem alfabetica mudou
  'f-s': { familia: 'flatPlastico', bey: 'l-drago-destroy-f-s' },
  'f-d': { familia: 'flatPlastico', bey: 'big-bang-pegasis-f-d' },
  'x-d': { familia: 'flatPlastico', bey: 'diablo-nemesis-x-d' },
  // claude---(juntar-6) pontas das levas com bey; as soltas (sem bey) nao se medem sozinhas e ficam fora da calibracao
  cf: { familia: 'flatPlastico', bey: 'samurai-ifrit-w145cf' },
  f: { familia: 'flatPlastico', bey: 'bakushin-susanow-105f' }, // claude---(metal-a) o primeiro em ordem alfabetica mudou
  fb: { familia: 'bola', bey: 'forbidden-ionis-ed145fb' },
  'hf-s-v2': { familia: 'stamina', bey: 'storm-aquario-100hf-s-v2' },
  wb: { familia: 'bola', bey: 'rock-leone-145wb' },
  wd: { familia: 'bola', bey: 'beat-lynx-th170wd' },
  w2d: { familia: 'bola', bey: 'divine-fox-90w2d' }, // claude---(juntar-6) o primeiro em ordem alfabetica mudou
  d: { familia: 'bola', bey: 'counter-leone-145d' }, // claude---(metal-a) o primeiro em ordem alfabetica mudou
  dd: { familia: 'bola', bey: 'variares-d-d' },
  sd: { familia: 'bola', bey: 'dark-bull-h145sd' },
  b: { familia: 'bola', bey: 'counter-leone-d125b' }, // claude---(juntar-6) idem
  jb: { familia: 'bola', bey: 'burn-unicorno-sw145jb' }, // claude---(combos-extras) o primeiro em ordem alfabetica mudou
  es: { familia: 'stamina', bey: 'flame-libra-t125es' },
  s: { familia: 'stamina', bey: 'flame-sagittario-c145s' },
  eds: { familia: 'stamina', bey: 'scythe-kronos-t125eds' },
  ds: { familia: 'stamina', bey: 'hades-kerbecs-bd145ds' },
  ms: { familia: 'stamina', bey: 'burn-fireblaze-135ms' },
  as: { familia: 'stamina', bey: 'sol-blaze-v145as' },
  fs: { familia: 'stamina', bey: 'dark-wolf-df145fs' },
  swd: { familia: 'stamina', bey: 'fusion-hades-ad145swd' },
  bd: { familia: 'stamina', bey: 'phantom-orion-b-d' },
  ewd: { familia: 'stamina', bey: 'evil-befall-uw145ewd' },
};

/** Tempo solo na faixa da família e nenhuma eliminação sozinho (design: arcade), um bey por ponta. */
export const ALVOS_PONTAS: readonly Alvo[] = Object.values(PONTAS).flatMap(({ familia, bey }) => [
  { bey, medida: 'tempoSolo' as const, min: FAMILIAS[familia].min, max: FAMILIAS[familia].max, fonte: FAMILIAS[familia].fonte },
  { bey, medida: 'autoKO' as const, min: 0, max: 0, fonte: 'design: arcade, sozinho no lançamento normal o bey não se elimina' },
]);
