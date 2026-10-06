// claude---(controles-manuais)
// Choque controlado com golpes: como arcade-dano-cena.ts (chão plano, o corpo 0 vem a 1 m/s em +x contra o corpo 1 parado,
// os dois em pé a 500 rad/s), mas com comandos enfileirados à mão e o resultado em números (perda de giro de cada lado na 1ª
// sequência de choque, o Δv do alvo e o hash do mundo).
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { enfileirar, hashMundo, passo } from '../../src/sim/mundo.ts';
import { criarMundoDeJogo } from '../../src/regras/mundo.ts'; // claude---(a2-ganchos)
import { giro } from '../../src/sim/corpo.ts';
import type { RegrasArcade } from '../../src/regras/arcade.ts';
import type { Comando, ComandoGolpe } from '../../src/sim/comandos.ts';
import type { Dados } from '../../src/content/carregar.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { compilarMateriais } from '../../src/content/compilar-materiais.ts';
import { comArcade, type ArcadeDaBatalha } from '../../src/content/compilar-arcade.ts';

export const GOLPE_NEUTRO: Omit<ComandoGolpe, 'corpo' | 'golpe'> = {
  tick: 0, tipo: 'golpe', duracao: 4000, ataque: 1, defesa: 1, coice: 1, atrito: 1, giroPonta: 1, devolve: 0, perfeitoTicks: 0, perfeitoMult: 1,
  ateContato: false,
};
export const golpe = (
  corpo: number, nome: ComandoGolpe['golpe'], mudar: Partial<ComandoGolpe> = {}
): ComandoGolpe => ({ ...GOLPE_NEUTRO, corpo, golpe: nome, ...mudar });

export interface Cena {
  readonly atacante: number; readonly alvo: number; readonly vxAlvo: number; readonly vxAtacante: number; readonly hash: string; readonly janelaFechou: boolean
}

/** `ticksAlem`: ticks depois do fim da sequência de choque, para medir o que vem depois. */
export function cena(dados: Dados, a: string, b: string, arcade: ArcadeDaBatalha, comandos: readonly Comando[] = [], ticksAlem = 0): Cena {
  const specs = [a, b].map((id, i) => comArcade(compilarBey(id, dados), arcade, i));
  const m = criarMundoDeJogo(
    { chao: criarChaoPlano(), beys: specs, semente: 1, materiais: compilarMateriais(dados), arcade: arcade.regras as Partial<RegrasArcade> }
  );
  const base = { z: 0, inclinacao: 0, omega: 500, alturaQueda: 0, fase: 0 };
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { ...base, x: -0.04, direcao: 0, velocidade: 1 } });
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 1, params: { ...base, x: 0.025, direcao: 0, velocidade: 0 } });
  for (const c of comandos) enfileirar(m, c);
  let antes: [number, number] = [0, 0], inicio: [number, number] | null = null, fim = -1;
  for (let t = 0; t < 3000; t++) {
    passo(m);
    const agora: [number, number] = [Math.abs(giro(m.corpos[0]!)), Math.abs(giro(m.corpos[1]!))];
    if (m.emContato.size > 0 && !inicio) inicio = antes;
    if (m.emContato.size === 0 && inicio && fim < 0) fim = t;
    if (fim >= 0 && t >= fim + ticksAlem) {
      return {
        atacante: inicio![0] - agora[0], alvo: inicio![1] - agora[1], vxAlvo: m.corpos[1]!.v.x, vxAtacante: m.corpos[0]!.v.x, hash: hashMundo(m),
        janelaFechou: m.estadoArcade.golpes.janelas.every((j) => j === null)
      };
    }
    antes = agora;
  }
  throw new Error('o choque não terminou em 1,5 s');
}
