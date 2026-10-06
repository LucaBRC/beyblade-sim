// claude---(ray-striker)
// Observador por tick do bey 0 para a medida da ponta composta da CS (composta.ts), ligado em rodar() por Opcoes.aoPasso:
//  - inclinação contra a normal LOCAL do chão (não contra o UP: o BB-10 é tigela, até 2,7°), e a fração do tempo acima de θc
//    só na janela da batida (do 1º choque, ou de 0,5 s no solo, até o giro cair a 70% do de 0,5 s);
//  - qual contato é o do passo (ápice ou anel) e se ele cola (velocidade de deslizamento do ponto < LIMIAR_COLA) ou desliza.
import { add, cross, dot, len, scale, sub } from '../../../core/vec3.ts';
import type { Fato } from '../../../sim/comandos.ts';
import { eixo, giro, omega } from '../../../sim/corpo.ts';
import type { Mundo } from '../../../sim/mundo.ts';
import { DT } from '../../../sim/mundo.ts';
import { MODELOS } from '../../../sim/tips/index.ts';

const GRAU = 180 / Math.PI;
const INICIO = Math.round(0.5 / DT);
/** deslizamento do ponto abaixo disso = o contato cola (rola ou fica preso), m/s */
export const LIMIAR_COLA = 0.01;

export interface Extra {
  /** fração do tempo (janela da batida) com a inclinação local acima de θc */
  readonly acimaTc: number;
  /** inclinação local média, ° */
  readonly inclLocal: number;
  /** fração dos ticks com contato em que o contato é o anel */
  readonly anel: number;
  /** fração dos ticks de ápice / de anel em que o contato cola */
  readonly colaApice: number;
  readonly colaAnel: number;
  /** deslizamento médio no anel, m/s */
  readonly deslizAnel: number;
  /** tick do 1º choque (NaN: sem choque) e do fim de cada corpo (0 e 1; NaN: não acabou) */
  readonly choque: number;
  readonly fimTick: readonly [number, number];
}

const razao = (a: number, b: number): number => (b > 0 ? a / b : NaN);

export interface Observador {
  readonly aoPasso: (m: Mundo, t: number, fatos: readonly Fato[]) => void;
  readonly extra: () => Extra;
}

export function observador(thetaC: number, duelo: boolean): Observador {
  let giro0 = NaN, choque = NaN, janela = 0, acima = 0, somaLocal = 0, nLocal = 0, comContato = 0;
  const cont = { apice: 0, anel: 0, colaApice: 0, colaAnel: 0, deslizAnel: 0 };
  const fim: [number, number] = [NaN, NaN];
  let fechada = false;
  return {
    aoPasso(m, t, fatos) {
      for (const f of fatos) {
        if (f.tipo === 'choque' && Number.isNaN(choque)) choque = t;
        if ((f.tipo === 'saiu' || f.tipo === 'parou') && (f.corpo === 0 || f.corpo === 1) && Number.isNaN(fim[f.corpo])) fim[f.corpo] = t;
      }
      const c = m.corpos[0]!;
      if (t === INICIO) giro0 = Math.abs(giro(c));
      if (t < INICIO) return;
      const k = MODELOS[c.spec.ponta.forma].contato(c, m.chao, c.spec.ponta);
      if (!k) return;
      comContato++;
      const u = eixo(c), n = m.chao.normal(k.ponto.x, k.ponto.z);
      const inclLocal = Math.acos(Math.max(-1, Math.min(1, dot(u, n)))) * GRAU;
      somaLocal += inclLocal; nLocal++;
      if (!fechada && Math.abs(giro(c)) < 0.7 * giro0) fechada = true; // a batida acaba quando o bey morre
      const aberta = !fechada && (duelo ? !Number.isNaN(choque) : true); // solo: desde 0,5 s; duelo: do 1º choque
      if (aberta) { janela++; if (inclLocal > thetaC) acima++; }
      const vp = add(c.v, cross(omega(c), sub(k.ponto, c.p)));
      const vt = sub(vp, scale(k.normal, dot(vp, k.normal)));
      const desliz = len(vt), cola = desliz < LIMIAR_COLA;
      if (k.atrito !== undefined) { cont.anel++; cont.deslizAnel += desliz; if (cola) cont.colaAnel++; } else { cont.apice++; if (cola) cont.colaApice++; }
    },
    extra: () => ({
      acimaTc: razao(acima, janela), inclLocal: razao(somaLocal, nLocal), anel: razao(cont.anel, comContato),
      colaApice: razao(cont.colaApice, cont.apice), colaAnel: razao(cont.colaAnel, cont.anel), deslizAnel: razao(cont.deslizAnel, cont.anel),
      choque, fimTick: fim,
    }),
  };
}
