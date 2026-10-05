// claude---(calibrar-pontas)
// SUPERADO (decisão do dono, 05-10-2026): o tempo solo vem da PONTA, não do tipo do bey. As faixas por família de ponta
// estão propostas em docs/agentes/nuvem/calibrar-pontas-2-resultado.md e substituem esta tabela quando o dono escolher.
// Alvos dos beys cujas pontas não são as 4 de referência (alvos.ts). O TIPO de cada bey é o que `data/beys/*.ts`
// declara (`tipo`, Beywiki); a faixa de tempo solo é a do tipo. O acervo só tem tempo medido do Pegasus 105RF e
// do Leone 145WB (alvos.ts): aqui tudo é `design`, ancorado nessas faixas. Fidelidade (tests/fidelidade) NÃO entra:
// ela confere, não guia. Sem exceção por nome de bey: a faixa é a do tipo, e o teste confere o tipo com o dado.
// Ponta usada por muitos beys (a wd tem 8): um bey por tipo presente, o primeiro em ordem alfabética (regra fixa,
// sem escolha a dedo); os outros wd (earth-eagle, flame-byxis, flash-sagittario, kreis-cygnus, twisted-tempo) ficam de fora.

import type { Alvo } from './alvos.ts';

export type Tipo = 'ataque' | 'equilibrio' | 'stamina' | 'defesa';

export const TIPOS: Readonly<Record<Tipo, { min: number; max: number; fonte: string }>> = {
  ataque: { min: 20, max: 69, fonte: 'design, ataque: a faixa do Pegasus 105RF (fórum 20–25 s; outra fonte 1:09), que gasta o giro para bater' },
  equilibrio: { min: 40, max: 120, fonte: 'design, equilíbrio: entre o ataque (20–69 s) e a stamina (60–200 s); aguenta mais que o ataque sem virar stamina' },
  stamina: { min: 60, max: 200, fonte: 'design, stamina: a faixa do Libra T125ES (ES é fraca, Beywiki: "muito decepcionante")' },
  defesa: { min: 150, max: 300, fonte: 'design, defesa: a faixa do Leone 145WB (≈ 250 s, confiança baixa, pesquisa-codex)' },
};

/** bey → tipo declarado em data/beys (conferido por tests/tools/calibrar-pontas.test.ts) */
export const BEYS_POR_TIPO: Readonly<Record<Tipo, readonly string[]>> = {
  ataque: [
    'big-bang-pegasis-f-d', 'blitz-striker-100rsf', 'galaxy-pegasus-w105r2f', 'l-drago-destroy-f-s',
    'lightning-l-drago-100hf', 'mercury-anubis-85xf', 'omega-dragonis-85xf', 'ray-unicorno-d125cs',
    'spiral-lyre-ed145mf', 'storm-aquario-100hf-s', 'storm-capricorn-m145q', 'storm-pegasus-105rf-v2',
    'wing-pegasis-90wf',
  ],
  equilibrio: [
    'beat-lynx-th170wd', 'dark-bull-h145sd', 'dark-wolf-df145fs', 'death-quetzalcoatl-125rdf', 'diablo-nemesis-x-d',
    'evil-befall-uw145ewd', 'fusion-hades-ad145swd', 'sol-blaze-v145as', 'thermal-lacerta-wa130hf',
  ],
  stamina: [
    'burn-fireblaze-135ms', 'duo-uranus-230wd', 'flame-sagittario-c145s', 'hades-kerbecs-bd145ds',
    'phantom-orion-b-d', 'scythe-kronos-t125eds',
  ],
  defesa: [
    'fang-leone-130w2d', 'grand-cetus-wd145rs', 'gravity-destroyer-ad145wd', 'proto-nemesis-ad145d',
    'rock-aries-ed145b', 'rock-scorpio-t125jb', 'rock-zurafa-r145wb', 'variares-d-d', 'vulcan-horuseus-145d',
  ],
};

/** Os alvos gerados: tempo solo na faixa do tipo e nenhuma eliminação sozinho (design: arcade). */
export const ALVOS_PONTAS: readonly Alvo[] = (Object.keys(TIPOS) as Tipo[]).flatMap((tipo) => BEYS_POR_TIPO[tipo].flatMap((bey) => [
  { bey, medida: 'tempoSolo' as const, min: TIPOS[tipo].min, max: TIPOS[tipo].max, fonte: TIPOS[tipo].fonte },
  { bey, medida: 'autoKO' as const, min: 0, max: 0, fonte: 'design: arcade, sozinho no lançamento normal o bey não se elimina' },
]));
