// claude---(sfx-novo)
// A linha do tempo da batalha-demo: os fatos REAIS do replay tests/replays/duelo-pegasus-ldrago.json (física pura,
// sem a camada arcade), nos ticks deles, mais uma cauda ROTEIRIZADA (não vem do sim) para o pós-rodada.
// O replay não tem ring-out nem parada nos 15 s, e todos os choques dele ficam abaixo do nível médio (o maior,
// 0,0388 N·s, < 0,04567): a cauda mostra o fortíssimo, o ring-out, a mesa e o stinger. É a mesma para A, B e C.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { carregarDadosNode } from '../node/carregar-dados.ts';
import { montarMundoDoReplay, type Replay } from '../replay.ts';
import { passo, DT } from '../../sim/mundo.ts';
import { eixo } from '../../sim/corpo.ts';
import { classificar, limiaresDe } from '../visao/vfx/niveis.ts';
import type { MaterialPonta } from './eventos.ts';

export const REPLAY = 'tests/replays/duelo-pegasus-ldrago.json';
/** pré-roll da contagem: o "go" e o lançamento (tick 0) caem aqui, s */
export const PRE = 2.25;
/** trecho do replay usado, s de sim */
export const CORTE = 15;
/** a cauda roteirizada, s depois do corte */
export const CAUDA = 4;
const CADA = 10; // ticks entre amostras de rpm e fatos de contato, como a batalha da visão

export interface Disparo { readonly t: number; readonly id: string; readonly db: number; readonly pan: number; readonly roteiro?: boolean }
export interface TrilhaGiro { readonly ponta: MaterialPonta; readonly nome: string;
  /** rpm e posição x (m), uma amostra a cada CADA ticks desde t = PRE */ readonly rpm: number[]; readonly x: number[] }
export interface LinhaDoTempo {
  readonly disparos: Disparo[]; readonly giros: TrilhaGiro[];
  /** ganho do raspão (0 a 1) por amostra de CADA ticks desde PRE */ readonly raspao: number[];
  readonly passo: number; readonly duracao: number; readonly resumo: string[];
}

const panDe = (x: number) => Math.max(-0.7, Math.min(0.7, x / 0.2));
/** dentro do nível, o volume do mapa.ts vai de min a max: em dB, relativo ao max do nível */
const FAIXA = [[0, 0], [0.2, 0.4], [0.4, 0.7], [0.7, 0.9], [1, 1]] as const;

export async function linhaDoTempo(raiz: string): Promise<LinhaDoTempo> {
  const dados = await carregarDadosNode(raiz);
  const lim = limiaresDe(dados.vfx!).impulsoBeyBey, limParede = limiaresDe(dados.vfx!).forcaEstadio;
  const r = JSON.parse(readFileSync(join(raiz, REPLAY), 'utf8')) as Replay;
  const m = montarMundoDoReplay(r, dados, undefined, { cada: CADA });
  const giros: TrilhaGiro[] = m.corpos.map((c) => ({
    ponta: (c.spec.ponta.forma === 'borracha' ? 'borracha' : 'plastico') as MaterialPonta, nome: c.spec.nome, rpm: [], x: [],
  }));
  const disparos: Disparo[] = [], raspao: number[] = [], resumo: string[] = [];
  let rodizio = 0, ultimoRaspao = -1, lancou = false;
  while (m.tick <= CORTE / DT) {
    const fatos = passo(m), t = PRE + m.tick * DT;
    for (const f of fatos) {
      if (f.tipo === 'lancou' && !lancou) {
        lancou = true; disparos.push({ t, id: 'lancamento', db: 0, pan: 0 }, { t: t + 0.03, id: 'lancamento', db: -5, pan: 0.4 });
      }
      if (f.tipo === 'choque') {
        const imp = f.impulsoLivre ?? f.impulso, nivel = classificar(imp, lim);
        const borr = f.materiais.includes('borracha');
        resumo.push(`${(m.tick * DT).toFixed(2)} s choque ${imp.toFixed(4)} N·s nível ${nivel} ${f.materiais.join('×')}`);
        if (nivel === 0) continue;
        const pan = panDe((m.corpos[f.a]!.p.x + m.corpos[f.b]!.p.x) / 2);
        const lo = [0, lim.leve, lim.medio, lim.forte, lim.fortissimo][nivel]!, hi = [0, lim.medio, lim.forte, lim.fortissimo, Infinity][nivel]!;
        const [vmin, vmax] = FAIXA[nivel]!, u = Number.isFinite(hi) ? Math.min(1, (imp - lo) / (hi - lo)) : 1;
        const db = 20 * Math.log10((vmin + (vmax - vmin) * u) / vmax);
        const id = borr ? (nivel >= 3 ? 'borracha_forte' : 'borracha_leve')
          : nivel === 1 ? 'choque_leve' : nivel === 2 ? `choque_medio_${1 + (rodizio++ % 3)}` : nivel === 3 ? 'choque_forte' : 'choque_fortissimo';
        disparos.push({ t, id, db, pan });
        if (nivel === 4) disparos.push({ t, id: 'faisca', db: 0, pan });
      }
      if (f.tipo === 'contato' && f.par !== 'ponta-chao') {
        const g = Math.min(1, f.deslizamento / 1) * Math.min(1, 0.3 + f.forca / 0.3);
        if (f.par === 'roda-chao' && classificar(f.forca, limParede) >= 3) disparos.push({ t, id: 'parede', db: 0, pan: panDe(m.corpos[f.a]!.p.x) });
        ultimoRaspao = m.tick; raspao[Math.floor(m.tick / CADA)] = Math.max(raspao[Math.floor(m.tick / CADA)] ?? 0, g * 0.6);
      }
    }
    if (m.tick % CADA === 0) {
      m.corpos.forEach((c, i) => {
        const e = eixo(c), w = (c.L.x * e.x + c.L.y * e.y + c.L.z * e.z) / c.spec.I3;
        giros[i]!.rpm.push(c.ativo ? (Math.abs(w) * 60) / (2 * Math.PI) : 0); giros[i]!.x.push(c.p.x);
      });
      const k = Math.floor(m.tick / CADA);
      raspao[k] = m.tick - ultimoRaspao < 0.04 / DT ? (raspao[k] ?? raspao[k - 1] ?? 0) : 0;
    }
  }
  // cauda roteirizada: o bey 1 (L-Drago) leva o fortíssimo e sai; cai na mesa; o 0 segue girando; stinger
  const T0 = PRE + CORTE;
  disparos.push(
    { t: T0, id: 'choque_fortissimo', db: 0, pan: 0, roteiro: true }, { t: T0, id: 'faisca', db: 0, pan: 0, roteiro: true },
    { t: T0 + 0.35, id: 'ringout', db: 0, pan: 0.5, roteiro: true },
    { t: T0 + 1.0, id: 'mesa_madeira', db: 0, pan: 0.6, roteiro: true },
    { t: T0 + 1.8, id: 'vitoria', db: 0, pan: 0, roteiro: true },
  );
  const passoS = CADA * DT, nCauda = Math.round(CAUDA / passoS);
  giros.forEach((g, i) => {
    const ult = g.rpm[g.rpm.length - 1]!, queda = (g.rpm[g.rpm.length - 400]! - ult) / 400, x = g.x[g.x.length - 1]!;
    for (let k = 1; k <= nCauda; k++) {
      g.rpm.push(i === 1 ? (k * passoS < 0.4 ? ult * (1 - k * passoS / 0.4) : 0) : Math.max(0, ult - queda * k));
      g.x.push(i === 1 ? x + 0.3 * Math.min(1, k * passoS / 0.3) : x);
    }
  });
  resumo.push(`cauda roteirizada em ${T0.toFixed(2)} s: fortíssimo + faísca, ring-out do ${giros[1]!.nome}, mesa, stinger`);
  return { disparos, giros, raspao: Array.from(raspao, (v) => v ?? 0), passo: passoS, duracao: T0 + CAUDA, resumo };
}
