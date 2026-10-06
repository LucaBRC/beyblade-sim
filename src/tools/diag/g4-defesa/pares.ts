// claude---(g4-defesa)
// Os pares [defesa, stamina] da medida. Defesas (tipo 'defesa' em data/beys): Rock Leone 145WB, Twisted Tempo 145WD, Kreis Cygnus 145WD
// (o Dark Bull H145SD do briefing é 'equilibrio' nos dados, então saiu). Staminas: Flame Libra T125ES, Phantom Orion B:D, Hades Kerbecs BD145DS.
export type Par = readonly [string, string];

export const DEFESAS = ['rock-leone-145wb', 'twisted-tempo-145wd', 'kreis-cygnus-145wd'] as const;
export const STAMINAS = ['flame-libra-t125es', 'phantom-orion-b-d', 'hades-kerbecs-bd145ds'] as const;

export const PARES: Readonly<Record<string, readonly Par[]>> = {
  /** o par do diagnóstico: o Leone contra a Libra */
  L1: [['rock-leone-145wb', 'flame-libra-t125es']],
  /** Twisted Tempo × Phantom Orion (ponta bola solta de 7,95 mm: a stamina que não tem ponta afiada) */
  T1: [['twisted-tempo-145wd', 'phantom-orion-b-d']],
  /** uma defesa contra cada stamina, sem repetir ninguém */
  P3: [['rock-leone-145wb', 'flame-libra-t125es'], ['twisted-tempo-145wd', 'phantom-orion-b-d'], ['kreis-cygnus-145wd', 'hades-kerbecs-bd145ds']],
  /** as três defesas contra a Libra (as variantes de ponta e massa precisam de um bey de ponta ES) */
  D3: DEFESAS.map((d) => [d, 'flame-libra-t125es'] as Par),
  P9: DEFESAS.flatMap((d) => STAMINAS.map((s) => [d, s] as Par)),
};
