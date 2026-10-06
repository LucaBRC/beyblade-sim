// claude---(sfx-novo)
// Mixa a batalha-demo de uma direção: os disparos da linha do tempo, o giro de cada bey pelo rpm real e o raspão,
// em estéreo (pan de potência constante pela posição x), normalizada a −15,5 LUFS integrado com teto de −1 dBFS.

import { dbParaLin, type Sinal } from './dsp.ts';
import { alvoGiro, type Direcao, type MaterialPonta } from './eventos.ts';
import { PRE, type LinhaDoTempo } from './linha-do-tempo.ts';
import { limitar } from './mix.ts';
import { loudnessIntegrado } from './medidas.ts';
import { TAXA } from './wav.ts';

export const ALVO_DEMO = -15.5;

const panLR = (p: number) => [Math.cos(((p + 1) * Math.PI) / 4), Math.sin(((p + 1) * Math.PI) / 4)] as const;

/** Interpola uma série de CADA ticks (começando em PRE) para uma por amostra de áudio. */
function porAmostra(serie: readonly number[], passo: number, n: number): Float32Array {
  const out = new Float32Array(n), ini = Math.round(PRE * TAXA);
  for (let i = ini; i < n; i++) {
    const u = (i - ini) / (passo * TAXA), k = Math.floor(u), f = u - k;
    const a = serie[Math.min(k, serie.length - 1)] ?? 0, b = serie[Math.min(k + 1, serie.length - 1)] ?? 0;
    out[i] = a + (b - a) * f;
  }
  return out;
}

/**
 * O nível natural do gerador muda com o rpm (até 4,7 dB na B, que cruza dois loops do jogo). Mede a 2000, 5000 e
 * 8000 rpm e devolve a correção em dB (interpolada em log do rpm) que leva o giro a `alvoGiro(rpm)`.
 */
function calibrarGiro(d: Direcao, ponta: MaterialPonta, semente: number): (rpm: number) => number {
  const pts = [2000, 5000, 8000].map(
    (r) => [Math.log10(r), alvoGiro(r) - loudnessIntegrado([d.giroContinuo(new Float32Array(2 * TAXA).fill(r), ponta, semente)])] as const
  );
  return (rpm) => {
    const l = Math.log10(Math.max(rpm, 200)), [a, b, c] = pts as unknown as [readonly [number, number], readonly [number, number], readonly [number, number]];
    const [p, q] = l <= b[0] ? [a, b] : [b, c], u = Math.max(0, Math.min(1, (l - p[0]) / (q[0] - p[0])));
    return alvoGiro(rpm) - alvoGiro(10 ** (p[0] + u * (q[0] - p[0]))) + p[1] + u * (q[1] - p[1]);
  };
}

export interface Demo {
  readonly canais: Sinal[]; readonly ganhoDb: number; readonly reducaoMaxDb: number;
  /** instante da maior redução do limitador, s, e quanto tempo ele passou reduzindo mais de 3 dB, ms */
  readonly tReducaoMax: number; readonly msAcima3: number;
}

export function mixarDemo(d: Direcao, lt: LinhaDoTempo, sons: Map<string, Sinal>): Demo {
  const n = Math.round((lt.duracao + 1.5) * TAXA), L = new Float32Array(n), R = new Float32Array(n);
  const por = (x: Sinal, ini: number, g: (i: number) => number, pan: (i: number) => number) => {
    for (let i = 0; i < x.length && ini + i < n; i++) {
      if (ini + i < 0) continue;
      const [gl, gr] = panLR(pan(ini + i)), v = x[i]! * g(ini + i);
      L[ini + i]! += v * gl; R[ini + i]! += v * gr;
    }
  };
  // contagem: o "go" no tick 0; na B o 3-2-1 do jogo dura 1,155 s (config.ts), nas outras o último bipe é em 1,5 s
  const c321 = sons.get('contagem_321')!, inicio321 = d.letra === 'B' ? PRE - 1.155 - 0.35 : PRE - 2.25;
  por(c321, Math.round(inicio321 * TAXA), () => 1, () => 0);
  por(sons.get('contagem_go')!, Math.round((PRE - 0.05) * TAXA), () => dbParaLin(-3), () => 0);
  for (const dp of lt.disparos) por(sons.get(dp.id)!, Math.round(dp.t * TAXA), () => dbParaLin(dp.db), () => dp.pan);
  // giro: o gerador sai com nível quase plano; calibra a 5000 rpm e aplica a lei alvoGiro(rpm) amostra a amostra
  lt.giros.forEach((g, k) => {
    const rpm = porAmostra(g.rpm, lt.passo, n), x = porAmostra(g.x, lt.passo, n);
    const corr = calibrarGiro(d, g.ponta, 77 + k), som = d.giroContinuo(rpm, g.ponta, 500 + k);
    por(som, 0, (i) => (rpm[i]! > 30 ? dbParaLin(corr(rpm[i]!)) : 0), (i) => Math.max(-0.7, Math.min(0.7, x[i]! / 0.2)));
  });
  // raspão: o loop inteiro repetido, no ganho da série
  const rasp = sons.get('raspao_loop')!, gR = porAmostra(lt.raspao, lt.passo, n);
  const loopR = new Float32Array(n);
  for (let i = 0; i < n; i++) loopR[i] = rasp[i % rasp.length]!;
  por(loopR, 0, (i) => gR[i]!, () => 0);
  // master: leva a ALVO_DEMO e limita a −1 dBFS; o limitador baixa o loudness, então corrige o ganho e repete
  let ganhoDb = ALVO_DEMO - loudnessIntegrado([L, R]), antes: Sinal[] = [], depois: Sinal[] = [];
  for (let it = 0; it < 4; it++) {
    const g = dbParaLin(ganhoDb);
    antes = [L.map((v) => v * g), R.map((v) => v * g)];
    depois = limitar(antes, -1);
    const erro = ALVO_DEMO - loudnessIntegrado(depois);
    if (Math.abs(erro) < 0.05) break;
    ganhoDb += erro;
  }
  let red = 0, tRed = 0, acima = 0;
  for (let i = 0; i < n; i++) {
    const a = Math.max(Math.abs(antes[0]![i]!), Math.abs(antes[1]![i]!)), b = Math.max(Math.abs(depois[0]![i]!), Math.abs(depois[1]![i]!));
    const r = a > 1e-4 && b < a ? 20 * Math.log10(a / b) : 0;
    if (r > red) { red = r; tRed = i / TAXA; }
    if (r > 3) acima++;
  }
  return { canais: depois, ganhoDb, reducaoMaxDb: red, tReducaoMax: tRed, msAcima3: (acima / TAXA) * 1000 };
}
