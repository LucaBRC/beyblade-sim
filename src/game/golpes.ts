// claude---(controles-manuais)
// Os três golpes como comandos do sim (um ComandoImpulso com o empurrão e o custo de giro, e um ComandoGolpe com a janela): a mira e
// a direção. Só + − × ÷ e raiz quadrada (regra 7: nada de trigonometria): a mesma conta no Node e no navegador.
// Investida: estocada na direção do ponto de interceptação do rival (a mira sozinha). Bloqueio: planta o bey (sem empurrão).
// Desvio: impulso para longe do rival, misturado com a velocidade que o bey já tem; perto da borda, puxado para o centro; com teto de velocidade.
import { v } from '../core/vec3.ts';
import type { Comando, NomeGolpe } from '../sim/comandos.ts';
import type { CorpoFoto, Foto, Lado, ParamsControles } from './controles-tipos.ts';
import { escalaDoImpulso } from './investida-status.ts'; // claude---(batalha-ativa)

export type V2 = readonly [number, number];
const norma = (a: V2): number => Math.sqrt(a[0] * a[0] + a[1] * a[1]);
/** unitário; o vetor nulo continua nulo */
const unit = (a: V2): V2 => { const n = norma(a); return n > 1e-9 ? [a[0] / n, a[1] / n] : [0, 0]; };
const mistura = (a: V2, b: V2, w: number): V2 => [a[0] * (1 - w) + b[0] * w, a[1] * (1 - w) + b[1] * w];

export const custoDe = (p: ParamsControles, g: NomeGolpe): number => p[g].custo;

/** Direção da Investida: do bey ao rival, puxada `puxada` para onde o rival estará em `previsao` s (ou antes, se o impulso chega primeiro). */
export function direcaoInvestida(me: CorpoFoto, riv: CorpoFoto, p: ParamsControles['investida']): V2 {
  const para: V2 = [riv.x - me.x, riv.z - me.z], d = norma(para);
  const t = Math.min(p.previsao, p.impulso > 0 ? d / p.impulso : 0); // a previsão não passa do tempo que a estocada leva para chegar
  const ponto: V2 = [para[0] + riv.vx * t, para[1] + riv.vz * t];
  return unit(mistura(unit(para), unit(ponto), p.puxada));
}

/** Direção e tamanho (m/s) do Desvio: para longe do rival, com o que o bey já faz; perto da borda, para o centro; sem passar de velocidadeMax. */
export function empurraoDoDesvio(me: CorpoFoto, riv: CorpoFoto, raioFora: number, p: ParamsControles['desvio']): { dir: V2; dv: number } {
  const longe = unit([me.x - riv.x, me.z - riv.z]);
  const andando = unit([me.vx, me.vz]);
  let dir = andando[0] === 0 && andando[1] === 0 ? longe : unit(mistura(andando, longe, p.afastar));
  if (norma([me.x, me.z]) > p.bordaFracao * raioFora) dir = unit(mistura(dir, unit([-me.x, -me.z]), p.puxadaCentro));
  // maior s ≤ impulso com |v + s·dir| ≤ velocidadeMax (s ≥ 0)
  const b = me.vx * dir[0] + me.vz * dir[1], v2 = me.vx * me.vx + me.vz * me.vz;
  const folga = Math.sqrt(Math.max(0, b * b + p.velocidadeMax * p.velocidadeMax - v2));
  return { dir, dv: Math.min(p.impulso, Math.max(0, folga - b)) };
}

/** Os comandos do golpe `golpe` do `lado` no tick da foto (o impulso e a janela). Vazio se faltar rival para mirar. */
export function comandosDoGolpe(golpe: NomeGolpe, lado: Lado, foto: Foto, p: ParamsControles, mira?: V2): Comando[] { // claude---(controles-manuais) mira: a direção travada na preparação (Investida)
  const me = foto.corpos[lado], riv = foto.corpos[lado === 0 ? 1 : 0];
  if (golpe !== 'bloqueio' && !riv.ativo && !(golpe === 'investida' && mira)) return [];
  const g = p[golpe], tick = foto.tick, ticks = (s: number): number => Math.max(1, Math.round(s / foto.dt));
  let dir: V2 = [0, 0], dv = 0;
  if (golpe === 'investida') { dir = mira ?? direcaoInvestida(me, riv, p.investida); dv = p.investida.impulso * escalaDoImpulso(me, p.investida); } // claude---(batalha-ativa) status por golpe: ATK escala o impulso
  if (golpe === 'desvio') ({ dir, dv } = empurraoDoDesvio(me, riv, foto.raioFora, p.desvio));
  const J = me.massa * dv;
  const impulso: Comando = { tick, tipo: 'impulso', corpo: lado, impulso: v(dir[0] * J, 0, dir[1] * J), custoGiro: golpe === 'desvio' ? 0 : p[golpe].custoGiro };
  const b = p.bloqueio, d = p.desvio;
  const janela: Comando = {
    tick, tipo: 'golpe', corpo: lado, golpe, duracao: ticks(g.duracao), ataque: g.ataque, defesa: g.defesa,
    coice: golpe === 'bloqueio' ? b.coice : golpe === 'desvio' ? d.coice : 1,
    atrito: golpe === 'bloqueio' ? b.atrito : golpe === 'desvio' ? d.atrito : 1,
    giroPonta: golpe === 'desvio' ? d.giroPonta : 1,
    devolve: golpe === 'bloqueio' ? b.devolve : 0, perfeitoTicks: golpe === 'bloqueio' ? ticks(b.perfeitoS) : 0, perfeitoMult: golpe === 'bloqueio' ? b.perfeitoMult : 1,
    ateContato: golpe === 'investida',
    ...(golpe === 'investida' && p.investida.tetoChoque !== 1 ? { teto: p.investida.tetoChoque } : {}), // claude---(golpes-patch) a estocada passa do teto do choque
  };
  return [janela, impulso];
}
