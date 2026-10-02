// claude---(oraculo-mujoco)
// Cenário 3 no nosso sim: dois corpos do oráculo em voo (chão 1 m abaixo), cada um a 1 m/s contra
// o outro ao longo de x, com a faixa de contato centrada no centro de massa (choque central).
// Mede, depois do choque: velocidades em x (normal) e em z (coice lateral) e o giro de cada um.

import { criarChaoPlano } from '../../sim/chao.ts';
import { omega } from '../../sim/corpo.ts';
import { criarMundo, enfileirar, passo } from '../../sim/mundo.ts';
import { tabelaUniforme } from '../../sim/materiais.ts';
import { CENARIOS, specDoOraculo } from './parametros.ts';
import type { CorpoDoOraculo } from './parametros.ts';

export interface ResultadoChoque {
  nome: string;
  /** velocidade em x depois, m/s (A vinha a +1, B a −1) */
  vxA: number;
  vxB: number;
  /** velocidade lateral (z) depois, m/s */
  vzA: number;
  vzB: number;
  /** componente vertical de ω antes e depois, rad/s (com sinal: + = anti-horário visto de cima) */
  wA0: number;
  wB0: number;
  wA: number;
  wB: number;
  /** restituição realizada: separação / aproximação em x */
  e: number;
}

type Caso = (typeof CENARIOS.choque.casos)[number];

export function nossoChoque(corpo: CorpoDoOraculo, caso: Caso): ResultadoChoque {
  const K = CENARIOS.choque;
  const ponta = { forma: 'bola' as const, raio: 0.0005, atrito: 0 };
  const m = criarMundo({
    chao: criarChaoPlano(-1),
    beys: [specDoOraculo(corpo, ponta, 1), specDoOraculo(corpo, ponta, caso.sentidoB)],
    semente: 1,
    materiais: tabelaUniforme({ atrito: K.atrito, restituicao: K.restituicao }),
  });
  const base = { z: 0, inclinacao: 0, alturaQueda: 1, fase: 0 };
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { ...base, x: -0.03, direcao: 0, velocidade: K.velocidade, omega: caso.omegaA } });
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 1, params: { ...base, x: 0.03, direcao: Math.PI, velocidade: K.velocidade, omega: caso.omegaB } });
  passo(m);
  const [a, b] = m.corpos as [typeof m.corpos[0] & object, typeof m.corpos[0] & object];
  const wA0 = omega(a).y, wB0 = omega(b).y, aprox = a.v.x - b.v.x;
  for (let i = 0; i < 80; i++) passo(m);
  return {
    nome: caso.nome,
    vxA: a.v.x, vxB: b.v.x, vzA: a.v.z, vzB: b.v.z,
    wA0, wB0, wA: omega(a).y, wB: omega(b).y,
    e: (b.v.x - a.v.x) / aprox,
  };
}
