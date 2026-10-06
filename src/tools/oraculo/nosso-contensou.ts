// claude---(oraculo-mujoco)
// Cenário 2 no nosso sim: ponta plana (disco de raio a) em pé, girando e deslizando.
// Assenta parado (só girando), depois recebe a velocidade v = u·ω·a e mede, tick a tick,
// F/(μN) = m·|Δv|/(dt·μN) e M/(μN·a) = |ΔL_vertical|/(dt·μN·a), com N do próprio tick.
// Média numa janela em que u anda menos que derivaMax. O ângulo de transição vai para 45° para a
// ponta ficar no modelo de disco cheio (o pião inclina um pouco com o atrito no pé).
// claude---(ponta-johnson) os 45° entram como a rigidez de inclinação equivalente (rigidezEquivalente, parametros.ts)

import { v as vetor } from '../../core/vec3.ts';
import { criarChaoPlano } from '../../sim/chao.ts';
import { eixo, giro, inercia } from '../../sim/corpo.ts';
import { criarMundo, enfileirar, passo, DT } from '../../sim/mundo.ts';
import { CENARIOS, specDoOraculo, rigidezEquivalente } from './parametros.ts'; // claude---(ponta-johnson)
import type { CorpoDoOraculo } from './parametros.ts';

export interface PontoContensou {
  /** u nominal pedido (Infinity = sem giro relevante) */
  u: number;
  /** u médio na janela */
  uMedio: number;
  forca: number;
  torque: number;
  ticks: number;
}

/** omega: giro ao dar a velocidade (o padrão do cenário); v: velocidade, m/s. */
export function nossoContensouPonto(corpo: CorpoDoOraculo, u: number, v: number, omega: number = CENARIOS.contensou.omega): PontoContensou {
  const C = CENARIOS.contensou;
  const a = C.raio;
  const spec = specDoOraculo(
    corpo, { forma: 'flat', raio: a, atrito: C.atrito, raioGiro: (2 / 3) * a, rigidezInclinacao: rigidezEquivalente(a, corpo.massa, Math.PI / 4) }
  );
  const m = criarMundo({ chao: criarChaoPlano(), beys: [spec], semente: 1 });
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { x: 0, z: 0, inclinacao: 0, direcao: 0, velocidade: 0, omega: C.omega, alturaQueda: 0 } });
  const c = m.corpos[0]!;
  for (let i = 0; i < Math.round(C.assentar / DT); i++) passo(m);
  c.v = vetor(v, c.v.y, 0);
  const ue = eixo(c);
  c.L = inercia(c, vetor(-ue.x * omega, -ue.y * omega, -ue.z * omega));

  const uAgora = () => Math.hypot(c.v.x, c.v.z) / (Math.max(Math.abs(giro(c)), 1e-9) * a);
  const u0 = uAgora();
  let somaF = 0, somaM = 0, somaU = 0, n = 0;
  for (let i = 0; i < Math.round(C.janelaMax / DT); i++) {
    const uAntes = uAgora();
    if (n > 0 && Math.abs(uAntes / u0 - 1) > C.derivaMax) break;
    const v0 = c.v, Ly0 = c.L.y;
    passo(m);
    if (!c.ativo || !c.contato || c.contato.N <= 0) break;
    const muN = C.atrito * c.contato.N;
    somaF += (spec.massa * Math.hypot(c.v.x - v0.x, c.v.z - v0.z)) / (DT * muN);
    somaM += Math.abs(c.L.y - Ly0) / (DT * muN * a);
    somaU += uAntes;
    n++;
  }
  return { u, uMedio: somaU / n, forca: somaF / n, torque: somaM / n, ticks: n };
}

/** A varredura de u, mais os dois extremos: v = 0 (u = 0) e giro quase nulo (u grande). */
export function nossoContensou(corpo: CorpoDoOraculo): PontoContensou[] {
  const C = CENARIOS.contensou;
  const w = C.omega, a = C.raio;
  return [
    nossoContensouPonto(corpo, 0, 0),
    ...C.us.map((u) => nossoContensouPonto(corpo, u, u * w * a)),
    // o nosso sim desliga o corpo abaixo de 5 rad/s: o extremo sem giro usa 10 rad/s e v = 1,5 m/s
    nossoContensouPonto(corpo, Infinity, 1.5, 10),
  ];
}
