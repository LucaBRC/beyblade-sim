// claude---(controles-manuais)
// Um comando da fila no começo do tick marcado, na ordem em que foi enfileirado (saiu do mundo.ts, que estava no teto de 200 linhas):
// 'impulso' (o especial e o empurrão dos golpes), 'golpe' (a janela do modo Arcade: o gancho `aplicarComando`, src/sim/ganchos.ts) e 'lancar'.
import type { Comando, Fato } from './comandos.ts';
import type { Corpo } from './corpo.ts';
import { aplicarImpulsoDoComando } from './comando-impulso.ts';
import { lancar } from './lancar.ts';
import type { Mundo } from './mundo.ts';

export function aplicarComando(m: Mundo, cmd: Comando, fatos: Fato[]): void {
  const corpo = m.corpos[cmd.corpo] as Corpo;
  if (cmd.tipo === 'impulso') aplicarImpulsoDoComando(corpo, cmd); // claude---(fatos-contato)
  else if (cmd.tipo === 'golpe') m.ganchos.aplicarComando?.(cmd); // claude---(a2-ganchos)
  else {
    lancar(m.chao, corpo, cmd.params); // claude---(arcade-choque) lancar.ts
    fatos.push({ tick: m.tick, tipo: 'lancou', corpo: cmd.corpo });
  }
}
