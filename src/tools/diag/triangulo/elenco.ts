// claude---(triangulo-tipos)
// O elenco da medida do triângulo e a lista de duelos. Regra de escolha (por tipo oficial, data/beys): Big Bang e Blitz ficam fora
// (o domínio deles vem da massa e do I3, balanceamento-diag-resultado.md); em ataque e defesa entram os 8 de maior nota do papel
// (ATK / DEF do Arcade, atributos v3), o que os deixa com massa 35–54 g, a mesma faixa dos 8 stamina (38–55 g, todos os que existem).
// Equilíbrio (só informativo): 4 beys de peças medianas. Nada aqui entra no jogo: é só o diagnóstico.
export const FORA = ['big-bang-pegasis-f-d', 'blitz-striker-100rsf'];
export const ATAQUE = [
  'wing-pegasis-90wf', 'l-drago-destroy-f-s', 'omega-dragonis-85xf', 'spiral-lyre-ed145mf', 'meteo-l-drago-lw105lf', 'lightning-l-drago-100hf',
  'galaxy-pegasus-w105r2f', 'storm-capricorn-m145q'
];
export const DEFESA = [
  'twisted-tempo-145wd', 'fang-leone-130w2d', 'rock-scorpio-t125jb', 'rock-zurafa-r145wb', 'rock-aries-ed145b', 'kreis-cygnus-145wd', 'rock-leone-145wb',
  'variares-d-d'
];
export const STAMINA = [
  'burn-fireblaze-135ms', 'duo-uranus-230wd', 'flame-libra-t125es', 'flame-sagittario-c145s', 'flash-sagittario-230wd', 'hades-kerbecs-bd145ds',
  'phantom-orion-b-d', 'scythe-kronos-t125eds'
];
export const EQUILIBRIO = ['beat-lynx-th170wd', 'dark-bull-h145sd', 'earth-eagle-145wd', 'sol-blaze-v145as'];

export type Tipo = 'ataque' | 'defesa' | 'stamina' | 'equilibrio';
export const ELENCO: Record<Tipo, string[]> = { ataque: ATAQUE, defesa: DEFESA, stamina: STAMINA, equilibrio: EQUILIBRIO };
/** as setas do triângulo: [vencedor esperado, perdedor esperado]; ataque > stamina > defesa > ataque (decisão do dono, 04-10-2026) */
export const SETAS: [Tipo, Tipo][] = [['ataque', 'stamina'], ['stamina', 'defesa'], ['defesa', 'ataque']];
export const EXTRAS: [Tipo, Tipo][] = [['equilibrio', 'ataque'], ['equilibrio', 'defesa'], ['equilibrio', 'stamina']];

export interface Par { readonly ta: Tipo; readonly tb: Tipo; readonly a: string; readonly b: string }
/** `passo` 2 = só os beys de índice par de cada tipo (4 por tipo): medida reduzida das varreduras; 1 = o elenco todo */
export function paresDoTriangulo(comEquilibrio: boolean, passo = 1): Par[] {
  const saida: Par[] = [];
  for (
    const [ta, tb] of comEquilibrio ? [...SETAS, ...EXTRAS] : SETAS
  ) for (const a of ELENCO[ta].filter((_, k) => k % passo === 0)) for (const b of ELENCO[tb].filter((_, k) => k % passo === 0)) saida.push({ ta, tb, a, b });
  return saida;
}
