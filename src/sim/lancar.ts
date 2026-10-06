// claude---(arcade-choque) o comando 'lancar', tirado do mundo.ts (o mundo passou de 200 linhas com as regras arcade)
import { v, add, scale, UP } from '../core/vec3.ts';
import { cos, sen } from '../core/trig/index.ts'; // claude---(troca-trig) trig própria
import { fromTo, mul, fromAxisAngle } from '../core/quat.ts';
import type { Chao } from './chao.ts';
import type { LaunchParams } from './comandos.ts';
import { inercia } from './corpo.ts';
import type { Corpo } from './corpo.ts';

/** Põe o bey no chão do estádio, inclinado, com a velocidade e o giro do lançamento. */
export function lancar(chao: Chao, c: Corpo, p: LaunchParams): void {
  const d = v(cos(p.direcao), 0, sen(p.direcao)); // claude---(troca-trig)
  const u = add(scale(d, sen(p.inclinacao)), scale(UP, cos(p.inclinacao)));
  // claude---(lancar-plana) ponta com disco (flat, borracha) inclinada de θ: a borda baixa fica a·sen θ abaixo do centro
  // da ponta. Soma-se só o déficit sobre a alturaQueda (com queda ≥ a·sen θ nada muda, bit a bit); bola/afiada não têm borda.
  const comDisco = c.spec.ponta.forma === 'flat' || c.spec.ponta.forma === 'borracha';
  const deficit = comDisco ? c.spec.ponta.raio * Math.abs(sen(p.inclinacao)) - p.alturaQueda : 0; // claude---(juntar-5) |sen θ|: conferente Opus
  const queda = deficit > 0 ? p.alturaQueda + deficit : p.alturaQueda;
  const fundo = v(p.x, chao.altura(p.x, p.z) + queda, p.z);
  // claude---(fase-lancamento) a fase gira a roda em torno do próprio eixo antes de inclinar
  c.q = p.fase ? mul(fromTo(UP, u), fromAxisAngle(UP, p.fase)) : fromTo(UP, u);
  c.p = add(fundo, scale(u, c.spec.l));
  c.v = scale(d, p.velocidade);
  // giro direito (sentido +1) é horário visto de cima: ω aponta para baixo do eixo
  c.L = inercia(c, scale(u, -c.spec.sentido * p.omega));
  c.ativo = true;
  c.contato = null;
}
