// claude---(leva-rex-serpent)
// Peças da leva Rex/Herculeo/Serpent: as do dump (Nightmare Rex SW145SD, Cyclone Herculeo) e as do Poison Serpent. Dump: mm, a
// origem é o eixo de giro (como as outras `parte` de fontes.ts). Serpent: face e anel vêm do modelo do Codex, exportados
// pelo acervo/modelagem/poison-serpent-sw145sd/exportar_fisica.py (STL fechado, mm, Y para cima, fundo em y = 0, eixo em x = z = 0);
// a roda (MW_Poison) é a do dump, de que o modelo do Codex partiu; o track é o TR_SW145 do dump (o mesmo do Rex: decisão do principal,
// a base do Codex só tem 8 mm de malha e fica só no glb). A ponta SD é a que o jogo já tem (bo-sd).
import type { Fonte } from './fontes.ts';

const dump = (id: string, pasta: string): Fonte => ({ id, origem: `dump-3ds/obj/parts/${pasta}/${pasta}.obj` });
const stl = (id: string, arquivo: string): Fonte => ({ id, origem: `modelagem/fisica/poison-serpent-sw145sd/${arquivo}.stl` });

export const FONTES_LEVA_REX_SERPENT: readonly Fonte[] = [
  // Nightmare Rex SW145SD (B-132) e o Cyclone Herculeo (só peças: a ponta F do combo 105F não está no jogo)
  dump('fo-rex', 'FO_Rex'),
  dump('cw-rex', 'CW_Rex'),
  dump('mw-nightmare', 'MW_Nightmare'),
  dump('tr-sw145', 'TR_SW145'),
  dump('fo-herculeo', 'FO_Herculeo'),
  dump('cw-herculeo', 'CW_Herculeo'),
  dump('mw-cyclone', 'MW_Cyclone'),
  // Poison Serpent SW145SD (BB-69): o glb pronto tem o fundo de cada malha em 0, e o dump traz a roda 0,95 mm abaixo (baseNoZero)
  { ...dump('mw-poison', 'MW_Poison'), baseNoZero: true },
  stl('fo-serpent', 'fo-serpent--plastico'),
  stl('cw-serpent', 'cw-serpent--pc'),
];
