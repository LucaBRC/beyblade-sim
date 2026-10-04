// claude---(ganho-giro)
// Diagnóstico: a energia mecânica (translação + rotação) de cada bey antes e depois de cada contato, e ONDE ela sobe.
// Só lê (usa o ObservadorGiro do mundo; o estado e o hash não mudam). Roda a rodada da batalha arcade (novaRodada) com os
// ajustes da janela J dados em --tuning. Por tick com contato bey × bey, separa a variação de energia em:
//   solver  = o que as passadas de impulso fazem (física pura, antes da devolução do giro);
//   devolver = o que ganchosDeGiro/devolver (arcade-contatos.ts) devolve do giro que o contato tirou;
//   dano    = o dano extra (arcade-jogo.ts, aplicarDano), que só tira giro.
// Uso: node src/tools/diag/ganho-giro/energia.ts <vermelho> <azul> <semente> [--tuning k=v,k=v] [--rpm 4750] [--teto 20]
//        [--sem-devolucao]   (contrafactual em memória: giroPonta = giroPancada = 1, a física pura de giro)
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { criarContexto, novaRodada, avancar } from '../../visao/batalha.ts';
import { compilarArcade } from '../../../content/compilar-arcade.ts';
import { DT, type Mundo } from '../../../sim/mundo.ts';
import { giro, inversaInercia, type Corpo } from '../../../sim/corpo.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';
import { dot } from '../../../core/vec3.ts';
import type { ObservadorGiro, ContatoGiro } from '../../../sim/observador-giro.ts';

/** J: energia cinética de translação + rotação (½ m v² + ½ L·I⁻¹L) */
export const energia = (c: Corpo): number => 0.5 * c.spec.massa * dot(c.v, c.v) + 0.5 * dot(c.L, inversaInercia(c, c.L));
/** J: só a parte da rotação em torno do eixo (½ I3 ω²), a que a devolução do giro mexe */
export const energiaGiro = (c: Corpo): number => 0.5 * c.spec.I3 * giro(c) * giro(c);

/** um ponto bey × bey do tick: Δω (rad/s, no sinal do giro do corpo) que o solver deu (b = bruto) e que a devolução mexeu (d), de A e de B */
export interface Ponto { jn: number; bA: number; dA: number; bB: number; dB: number; wA: number; wB: number }
export interface Choque { inicio: number; fim: number; solver: number; devolver: number; ponta: number; dano: number; pts: Ponto[]; antes: number; depois: number; giroA: [number, number]; giroB: [number, number]; }

/** Mede a rodada inteira; devolve um registro por sequência de contato bey × bey e a série de |giro| de cada bey. */
export function medirRodada(r: ReturnType<typeof novaRodada>, ctx: ReturnType<typeof criarContexto>, teto: number): { choques: Choque[]; serie: [number, number, number][] } {
  const m: Mundo = r.mundo, choques: Choque[] = [], serie: [number, number, number][] = [];
  let corrente: Choque | null = null, e0 = 0, ePre = [0, 0], eSolver = [0, 0], eFim = [0, 0], devolvido = 0, devPonta = 0, pts: Ponto[] = [];
  const E = (): number[] => m.corpos.map(energia);
  const obs: ObservadorGiro = {
    pre: () => { ePre = E(); devolvido = 0; devPonta = 0; pts = []; },
    contato: (c: ContatoGiro) => {
      // variação de ½ I3 ω² pela devolução (devA = Δω do corpo a, ω_depois lido agora); ponta e bey em colunas separadas
      for (const [i, d] of [[c.a, c.devA], [c.b, c.devB]] as const) if (i >= 0 && d !== 0) { const cc = m.corpos[i]!, de = cc.spec.I3 * d * (giro(cc) - d / 2); if (c.tipo === 'bey') devolvido += de; else devPonta += de; }
      if (c.tipo === 'bey') pts.push({ jn: c.jn, bA: c.brutoA, dA: c.devA, bB: c.brutoB, dB: c.devB, wA: giro(m.corpos[c.a]!), wB: giro(m.corpos[c.b]!) });
    },
    etapa: (nome) => {
      if (nome === 'contatos') eSolver = E();
      if (nome === 'dano') eFim = E();
    },
  };
  m.observador = obs;
  let giroAntes: [number, number] = [0, 0];
  while (!r.resultado && m.tick < teto / DT) {
    const antes = E(); e0 = antes[0]! + antes[1]!;
    giroAntes = [giro(m.corpos[0]!), giro(m.corpos[1]!)];
    avancar(r, ctx);
    if (m.tick % 200 === 0) serie.push([m.tick * DT, giro(m.corpos[0]!), giro(m.corpos[1]!)]);
    // choque: tick com impulso bey × bey (emContato) — o solver e a devolução desse tick
    if (m.emContato.size > 0) {
      const sol = eSolver[0]! + eSolver[1]! - (ePre[0]! + ePre[1]!), dano = eFim[0]! + eFim[1]! - (eSolver[0]! + eSolver[1]!);
      if (!corrente) corrente = { inicio: m.tick - 1, fim: m.tick - 1, solver: 0, devolver: 0, ponta: 0, dano: 0, pts: [], antes: e0, depois: e0, giroA: [giroAntes[0], giroAntes[0]], giroB: [giroAntes[1], giroAntes[1]] };
      corrente.fim = m.tick - 1; corrente.solver += sol - devolvido - devPonta; corrente.devolver += devolvido; corrente.ponta += devPonta; corrente.pts.push(...pts); corrente.dano += dano;
      corrente.depois = E().reduce((a, b) => a + b, 0); corrente.giroA[1] = giro(m.corpos[0]!); corrente.giroB[1] = giro(m.corpos[1]!);
    } else if (corrente) { choques.push(corrente); corrente = null; }
  }
  if (corrente) choques.push(corrente);
  return { choques, serie };
}

if (process.argv[1]?.endsWith('energia.ts')) {
  const args = process.argv.slice(2), opcao = (n: string): string | undefined => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : undefined; };
  const [a, b, sem] = args as [string, string, string];
  const dados = await carregarDadosNode();
  for (const kv of (opcao('tuning') ?? '').split(',').filter(Boolean)) { const [k, x] = kv.split('='); dados.tuning[k!] = Number(x); }
  const ctx = { ...criarContexto(dados), omegaLancador: (Number(opcao('rpm') ?? 4750) * 2 * Math.PI) / 60 };
  let arcade = compilarArcade(dados);
  if (args.includes('--sem-devolucao')) arcade = { ...arcade, regras: { ...arcade.regras, giroPonta: null, giroPancada: null } };
  if (args.includes('--varrer')) { // resumo: --varrer N varre as sementes 1..N (×7919) do par e conta os ticks em que a energia subiu
    const cont = { seq: 0, solverSobe: 0, maxSolver: -Infinity, comRefugo: 0, total: 0, a: 0, b: 0, c: 0 };
    for (let s = 1; s <= Number(opcao('varrer')); s++) {
      const rr = novaRodada(ctx, a, b, s * 7919, arcade);
      for (const c of medirRodada(rr, ctx, Number(opcao('teto') ?? 20)).choques) {
        cont.seq++; cont.maxSolver = Math.max(cont.maxSolver, c.solver);
        if (c.solver > 1e-9) cont.solverSobe++;
        if (c.solver + c.devolver + c.ponta > 1e-9) { cont.comRefugo++; cont[mecanismo(c.pts, Math.sign(c.pts[0]!.wA), Math.sign(c.pts[0]!.wB))]++; }
        if (c.solver + c.devolver + c.ponta + c.dano > 1e-9) cont.total++;
      }
    }
    console.log(`# carimbo ${rotulo(carimbar())} ${a} × ${b}: ${JSON.stringify(cont)}`);
    process.exit(0);
  }
  const r = novaRodada(ctx, a, b, Number(sem), arcade);
  const { choques, serie } = medirRodada(r, ctx, Number(opcao('teto') ?? 20));
  const f = (x: number): string => (x >= 0 ? '+' : '') + x.toFixed(5);
  console.log(`# carimbo ${rotulo(carimbar())}: ${a} × ${b} semente ${sem}: ${choques.length} sequências de contato bey × bey. ΔE em J (translação + rotação dos dois beys)`);
  console.log('seq | ticks | ΔE_solver(puro) | ΔE_devolver(bey) | ΔE_devolver(ponta) | ΔE_dano | ΔE_total | ω_a antes→depois | ω_b antes→depois');
  choques.forEach((c, i) => console.log(`${i} | ${c.inicio}-${c.fim} | ${f(c.solver)} | ${f(c.devolver)} | ${f(c.ponta)} | ${f(c.dano)} | ${f(c.solver + c.devolver + c.ponta + c.dano)} | ${c.giroA[0].toFixed(1)}→${c.giroA[1].toFixed(1)} | ${c.giroB[0].toFixed(1)}→${c.giroB[1].toFixed(1)}`));
  if (args.includes('--pontos')) choques.forEach((c, i) => console.log(`seq ${i} (${c.inicio}-${c.fim}): ${c.pts.map((q) => `jn=${q.jn.toExponential(2)} A(bruto ${q.bA.toFixed(2)}, dev ${q.dA.toFixed(2)}) B(bruto ${q.bB.toFixed(2)}, dev ${q.dB.toFixed(2)})`).join(' ;; ')}`));
  console.log('# série (t, ω_a, ω_b) a cada 0,1 s:\n' + serie.map(([t, x, y]) => `${t.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`).join('\n'));
}

/** Mecanismo de um tick em que solver + devolução subiu a energia: (a) um corpo com pontos de sinais mistos (a devolução paga a perda
 * bruta de um ponto mesmo com o ganho de outro); (b) transferência (um corpo perde |giro| e o outro ganha, e o que perdeu é devolvido);
 * (c) os dois só perdem |giro| (virou empurrão) e a devolução devolve o giro. */
export function mecanismo(pts: readonly Ponto[], sinalA: number, sinalB: number): 'a' | 'b' | 'c' {
  const perde = (b: number, s: number): number => b * s; // > 0: o |giro| caiu
  const mistoA = pts.some((q) => perde(q.bA, sinalA) > 0) && pts.some((q) => perde(q.bA, sinalA) < 0);
  const mistoB = pts.some((q) => perde(q.bB, sinalB) > 0) && pts.some((q) => perde(q.bB, sinalB) < 0);
  if (mistoA || mistoB) return 'a';
  const liqA = pts.reduce((x, q) => x + perde(q.bA, sinalA), 0), liqB = pts.reduce((x, q) => x + perde(q.bB, sinalB), 0);
  return liqA * liqB < 0 ? 'b' : 'c';
}
