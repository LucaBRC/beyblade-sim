// claude---(arcade-regras)
// Choque controlado para os testes do dano do modo Arcade: chão plano, o atacante (corpo 0) parado a 0,04 m à esquerda
// vindo a 1 m/s em +x contra o alvo (corpo 1) parado; os dois em pé, a 500 rad/s. Devolve a perda de |giro| de cada lado
// do tick antes do 1º contato ao tick em que o par se solta (a 1ª sequência de choque).
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { enfileirar, passo } from '../../src/sim/mundo.ts';
import { criarMundoDeJogo } from '../../src/regras/mundo.ts'; // claude---(a2-ganchos)
import { giro } from '../../src/sim/corpo.ts';
import type { RegrasArcade } from '../../src/regras/arcade.ts';
import type { Dados } from '../../src/content/carregar.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { compilarMateriais } from '../../src/content/compilar-materiais.ts';
import { comArcade, type ArcadeDaBatalha } from '../../src/content/compilar-arcade.ts';

export interface PerdaChoque { readonly atacante: number; readonly alvo: number; readonly ticks: number }

export function choqueControlado(dados: Dados, atacante: string, alvo: string, arcade: ArcadeDaBatalha, velocidade = 1): PerdaChoque {
  const specs = [atacante, alvo].map((id, i) => comArcade(compilarBey(id, dados), arcade, i));
  const m = criarMundoDeJogo(
    { chao: criarChaoPlano(), beys: specs, semente: 1, materiais: compilarMateriais(dados), arcade: arcade.regras as Partial<RegrasArcade> }
  );
  const base = { z: 0, inclinacao: 0, omega: 500, alturaQueda: 0, fase: 0 };
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { ...base, x: -0.04, direcao: 0, velocidade } });
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 1, params: { ...base, x: 0.025, direcao: 0, velocidade: 0 } });
  let antes: [number, number] = [0, 0], inicio: [number, number] | null = null;
  for (let t = 0; t < 2000; t++) {
    passo(m);
    const agora: [number, number] = [Math.abs(giro(m.corpos[0]!)), Math.abs(giro(m.corpos[1]!))];
    if (m.emContato.size > 0 && !inicio) inicio = antes;
    if (m.emContato.size === 0 && inicio) return { atacante: inicio[0] - agora[0], alvo: inicio[1] - agora[1], ticks: t };
    antes = agora;
  }
  throw new Error('o choque não terminou em 1 s');
}
