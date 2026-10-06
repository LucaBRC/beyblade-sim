// claude---(controles-manuais)
// Medida leve da Investida em fases (plano gameplay v2 §6): com ela ligada, um bot do 1P investe quando a barra enche e o rival está no
// alcance (controles.cpu.alcance) × a mesma partida sem golpes. Pelo mesmo caminho da visão (`novaRodada` + `avancar`).
// Por estocada: J do choque (impulso do fato, N·s; `impulsoLivre` = sem o teto de força do choque arcade), velocidade de aproximação
// na linha dos centros, perda de giro do rival nos 0,1 s depois do choque ("dano por choque"); quantas investidas acertam; duração da partida.
// uso: node src/tools/diag/investida-medida.ts [--sementes 16] [--segundos 30] [--rival rock-leone-145wb] [--modo bot|sem] [--ajuste chave=valor,...] [--saida
// arq.json]
import { writeFileSync } from 'node:fs';
import { carregarDadosNode } from '../node/carregar-dados.ts';
import { compilarArcade } from '../../content/compilar-arcade.ts';
import { arcadeDaRodada } from '../../content/atributos-rodada.ts';
import { compilarControles } from '../../content/compilar-controles.ts';
import { giro } from '../../sim/corpo.ts';
import { avancar, criarContexto, novaRodada } from '../visao/batalha.ts';

const args = process.argv.slice(2);
const opcao = (n: string, d: string): string => { const i = args.indexOf(`--${n}`); return i >= 0 ? (args[i + 1] as string) : d; };
const SEMENTES = Number(opcao('sementes', '16')), TETO_S = Number(opcao('segundos', '30')), RIVAL = opcao('rival', 'rock-leone-145wb'),
MODO = opcao('modo', 'bot');
const P1 = 'storm-pegasus-105rf', JANELA_DANO = 200; // ticks (0,1 s)

const base = await carregarDadosNode();
// ex.: investida.impulso=0.5
const ajuste = Object.fromEntries(opcao('ajuste', '').split(',').filter(Boolean).map((kv) => [`controles.${kv.split('=')[0]}`, Number(kv.split('=')[1])]));
const dados = MODO === 'bot' ? { ...base, tuning: { ...base.tuning, 'controles.investida.ligado': 1, ...ajuste } } : base;
const ctx = { ...criarContexto(dados), mesa: null };
const params = compilarControles(dados)!;

interface Choque { dentro: boolean; J: number; Jlivre: number; aproxima: number; dano: number }
interface Duelo { choques: Choque[]; investidas: number; acertos: number; segundos: number; terminou: boolean; vencedor: number | null }

function duelo(rival: string, semente: number): Duelo {
  const arcade = arcadeDaRodada(dados, compilarArcade(dados), [P1, rival], [undefined, undefined]);
  const r = novaRodada(ctx, P1, rival, semente, arcade, [], undefined, [false, false]);
  const [a, b] = r.mundo.corpos, ctl = r.controle?.controles ?? null, teto = Math.round(TETO_S / r.mundo.dt);
  const giroRival: number[] = [], choques: (Choque & { tick: number })[] = [];
  let investidas = 0, acertos = 0;
  while (!r.resultado && r.mundo.tick < teto) {
    const dx = b!.p.x - a!.p.x, dz = b!.p.z - a!.p.z, d = Math.hypot(dx, dz);
    const vA = a!.v, vB = b!.v, n = d > 0 ? [dx / d, dz / d] : [0, 0];
    if (ctl && a!.ativo && b!.ativo && ctl.ver().fase[0] === null && ctl.barra[0] >= ctl.custos.investida! - 1e-9 && d <= params.cpu.alcance) {
      ctl.pedir(0, 'investida');
      investidas++;
    }
    const antes = ctl?.ver().investidaFim;
    avancar(r, ctx);
    giroRival.push(Math.abs(giro(b!)));
    const fase = ctl?.ver().fase[0] ?? null, fim = ctl?.ver().investidaFim;
    if (fim && fim !== antes && fim.acertou) acertos++;
    for (const f of r.ultimos) {
      if (f.tipo !== 'choque') continue;
      choques.push(
        {
          tick: f.tick, dentro: fase === 'investindo', J: f.impulso, Jlivre: f.impulsoLivre ?? f.impulso,
          aproxima: (vA.x - vB.x) * (n[0] as number) + (vA.z - vB.z) * (n[1] as number), dano: 0
        }
      );
    }
  }
  const nT = giroRival.length;
  for (const c of choques) { // giro do rival no passo do choque × 0,1 s depois
    const i = Math.max(0, c.tick - 1), j = Math.min(nT - 1, c.tick + JANELA_DANO);
    c.dano = (giroRival[i] as number) - (giroRival[j] as number);
  }
  return { choques, investidas, acertos, segundos: r.mundo.tick * r.mundo.dt, terminou: !!r.resultado, vencedor: r.resultado?.vencedor ?? null };
}

const media = (x: readonly number[]): number => (x.length ? x.reduce((s, y) => s + y, 0) / x.length : NaN);
const duelos: Duelo[] = [];
for (let s = 1; s <= SEMENTES; s++) duelos.push(duelo(RIVAL, s * 7919));
const todos = duelos.flatMap((d) => d.choques), est = todos.filter((c) => c.dentro), fora = todos.filter((c) => !c.dentro);
const f = (x: number, n = 4): string => (Number.isFinite(x) ? x.toFixed(n) : '—');
const resumo = {
  modo: MODO, rival: RIVAL, sementes: SEMENTES, tetoS: TETO_S,
  investidas: duelos.reduce((s, d) => s + d.investidas, 0), acertos: duelos.reduce((s, d) => s + d.acertos, 0),
  choquesTotal: todos.length, choquesEstocada: est.length,
  J_estocada: media(est.map((c) => c.J)), Jlivre_estocada: media(est.map((c) => c.Jlivre)), aproxima_estocada: media(est.map((c) => c.aproxima)),
  dano_estocada: media(est.map((c) => c.dano)),
  J_fora: media(fora.map((c) => c.J)), Jlivre_fora: media(fora.map((c) => c.Jlivre)), aproxima_fora: media(fora.map((c) => c.aproxima)),
  dano_fora: media(fora.map((c) => c.dano)),
  duracaoMediaS: media(duelos.map((d) => d.segundos)), terminaram: duelos.filter((d) => d.terminou).length,
  venceu1P: duelos.filter((d) => d.vencedor === 0).length,
};
console.log(JSON.stringify(resumo));
console.log(`${MODO} × ${RIVAL}: ${resumo.investidas} investidas, ${resumo.acertos} acertaram; choques ${todos.length} (${est.length} na estocada)`);
console.log(
  `  estocada: J ${f(resumo.J_estocada)} (livre ${f(resumo.Jlivre_estocada)}) N·s, aproximação ${
    f(resumo.aproxima_estocada, 3)
  } m/s, dano ${f(resumo.dano_estocada, 2)} rad/s`
);
console.log(
  `  fora dela: J ${f(resumo.J_fora)} (livre ${f(resumo.Jlivre_fora)}) N·s, aproximação ${f(resumo.aproxima_fora, 3)} m/s, dano ${f(resumo.dano_fora, 2)} rad/s`
);
console.log(`  partida: ${f(resumo.duracaoMediaS, 2)} s em média, ${resumo.terminaram}/${SEMENTES} terminaram, 1P venceu ${resumo.venceu1P}`);
const saida = opcao('saida', '');
if (saida) writeFileSync(saida, JSON.stringify({ resumo, choques: todos }));
