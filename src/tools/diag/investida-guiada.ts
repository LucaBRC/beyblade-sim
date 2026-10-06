// claude---(investida-guiada)
// Medida leve da estocada teleguiada (src/game/investida-guia.ts): a CPU usa a Investida, no Arcade, no BB-10, com a guia 0 × 1.
// O 1P é um bot (o do investida-medida.ts): investe quando a barra enche e o rival está no alcance (controles.cpu.alcance).
// Cenário A: o 2P só gira. Cenário B: o 2P é a CPU nível 2 com Investida e Desvio ligados (Bloqueio desligado: contra a Investida a CPU
// esperta responde com o Desvio, quando tem barra). As estocadas dos dois lados entram na conta.
// Por estocada (cada lado): acertou (choque bey × bey na fase 'investindo'), se o defensor abriu o Desvio na preparação ou na estocada,
// o dano (giro do rival no passo do 1º contato − 0,1 s depois, rad/s) e a velocidade de aproximação na linha dos centros no contato.
// uso: node src/tools/diag/investida-guiada.ts --cenario A|B --guia 0|1 [--acel 8] [--sementes 20] [--segundos 20] [--p1 ..] [--p2 ..]
import { carregarDadosNode } from '../node/carregar-dados.ts';
import { compilarArcade } from '../../content/compilar-arcade.ts';
import { arcadeDaRodada } from '../../content/atributos-rodada.ts';
import { giro } from '../../sim/corpo.ts';
import { avancar, criarContexto, novaRodada } from '../visao/batalha.ts';
import { carimbar, rotulo } from '../carimbo/carimbo.ts';

const args = process.argv.slice(2);
const opcao = (n: string, d: string): string => { const i = args.indexOf(`--${n}`); return i >= 0 ? (args[i + 1] as string) : d; };
const CENARIO = opcao('cenario', 'A'), GUIA = Number(opcao('guia', '0')), ACEL = opcao('acel', '');
const SEMENTES = Number(opcao('sementes', '20')), TETO_S = Number(opcao('segundos', '20'));
const P1 = opcao('p1', 'storm-pegasus-105rf'), P2 = opcao('p2', 'rock-leone-145wb'), JANELA_DANO = 200; // ticks (0,1 s)

const base = await carregarDadosNode();
const tuning: Record<string, number> = { ...base.tuning, 'controles.investida.ligado': 1, 'controles.cpu.ligado': 1, 'controles.investida.teleguiada': GUIA };
if (ACEL) tuning['controles.investida.guiaAceleracao'] = Number(ACEL);
if (CENARIO === 'B') Object.assign(tuning, { 'controles.cpu.nivel': 2, 'controles.desvio.ligado': 1, 'controles.bloqueio.ligado': 0 });
const dados = { ...base, tuning };
const ctx = { ...criarContexto(dados), mesa: null };
const cpu: [boolean, boolean] = CENARIO === 'B' ? [false, true] : [false, false];
const ALCANCE = Number(tuning['controles.cpu.alcance'] ?? 0.12);

interface Estocada { lado: number; acertou: boolean; desvio: boolean; dano: number; aproxima: number }
interface Aberta { lado: number; desvio: boolean; contato: number | null; aproxima: number }

function duelo(semente: number): { est: Estocada[]; segundos: number; vencedor: number | null } {
  const arcade = arcadeDaRodada(dados, compilarArcade(dados), [P1, P2], [undefined, undefined]);
  const r = novaRodada(ctx, P1, P2, semente, arcade, [], undefined, cpu, true);
  const corpos = r.mundo.corpos, ctl = r.controle?.controles;
  if (!ctl) throw new Error('sem controlador: o modo Arcade e a Investida precisam estar ligados');
  const teto = Math.round(TETO_S / r.mundo.dt), giros: [number[], number[]] = [[], []];
  const abertas: (Aberta | null)[] = [null, null], fechadas: (Aberta & { fimTick: number })[] = [];
  let faseAntes = [null, null] as (string | null)[];
  while (!r.resultado && r.mundo.tick < teto) {
    const [a, b] = [corpos[0]!, corpos[1]!];
    const dx = b.p.x - a.p.x, dz = b.p.z - a.p.z, d = Math.sqrt(dx * dx + dz * dz), nx = d > 0 ? dx / d : 0, nz = d > 0 ? dz / d : 0;
    const vax = a.v.x, vaz = a.v.z, vbx = b.v.x, vbz = b.v.z;
    // o bot do 1P
    if (a.ativo && b.ativo && ctl.ver().fase[0] === null && ctl.barra[0] >= (ctl.custos.investida ?? 1) - 1e-9 && d <= ALCANCE) ctl.pedir(0, 'investida');
    avancar(r, ctx);
    giros[0].push(Math.abs(giro(a))); giros[1].push(Math.abs(giro(b)));
    const est = ctl.ver(), tick = r.mundo.tick - 1;
    const choque = r.ultimos.some((f) => f.tipo === 'choque' && ((f.a === 0 && f.b === 1) || (f.a === 1 && f.b === 0)));
    for (const l of [0, 1] as const) {
      const fase = est.fase[l], riv = l === 0 ? 1 : 0;
      if (fase === 'preparando' && faseAntes[l] !== 'preparando') abertas[l] = { lado: l, desvio: false, contato: null, aproxima: NaN };
      const ab = abertas[l];
      if (ab && (fase === 'preparando' || fase === 'investindo') && est.golpe[riv] === 'desvio') ab.desvio = true;
      if (ab && fase === 'investindo' && choque && ab.contato === null) {
        ab.contato = tick;
        ab.aproxima = (vax - vbx) * nx + (vaz - vbz) * nz; // a velocidade de fechamento é a mesma vista de cada lado
      }
      if (ab && fase !== 'preparando' && fase !== 'investindo' && faseAntes[l] === 'investindo') { fechadas.push({ ...ab, fimTick: tick }); abertas[l] = null; }
      if (ab && fase === null && faseAntes[l] === 'preparando') abertas[l] = null; // a rodada acabou na preparação
    }
    faseAntes = [est.fase[0], est.fase[1]];
  }
  const est = fechadas.map((f): Estocada => {
    const g = giros[f.lado === 0 ? 1 : 0], n = g.length;
    const dano = f.contato === null ? NaN : (g[Math.max(0, f.contato - 1)] as number) - (g[Math.min(n - 1, f.contato + JANELA_DANO)] as number);
    return { lado: f.lado, acertou: f.contato !== null, desvio: f.desvio, dano, aproxima: f.aproxima };
  });
  return { est, segundos: r.mundo.tick * r.mundo.dt, vencedor: r.resultado?.vencedor ?? null };
}

const media = (x: readonly number[]): number => { const y = x.filter(Number.isFinite); return y.length ? y.reduce((s, z) => s + z, 0) / y.length : NaN; };
const f = (x: number, n = 2): string => (Number.isFinite(x) ? x.toFixed(n) : '—');
const todas: Estocada[] = [], duracoes: number[] = [];
for (let s = 1; s <= SEMENTES; s++) { const d = duelo(s * 7919); todas.push(...d.est); duracoes.push(d.segundos); }
const taxa = (e: readonly Estocada[]): string => `${e.filter((x) => x.acertou).length}/${e.length} (${
  f((100 * e.filter((x) => x.acertou).length) / Math.max(1, e.length), 0)
}%)`;
const ac = todas.filter((e) => e.acertou), comD = todas.filter((e) => e.desvio), semD = todas.filter((e) => !e.desvio);
console.log(
  `[medida] ${rotulo(carimbar())} cenário ${CENARIO}, guia ${GUIA}, acel ${
    tuning['controles.investida.guiaAceleracao']
  } m/s², ${SEMENTES} sementes × ${TETO_S} s, ${P1} × ${P2}`
);
console.log(`  acerto: ${taxa(todas)} · com Desvio aberto ${taxa(comD)} · sem Desvio ${taxa(semD)}`);
console.log(
  `  por acerto: dano ${f(media(ac.map((e) => e.dano)))} rad/s, aproximação ${f(media(ac.map((e) => e.aproxima)), 3)} m/s · partida ${f(media(duracoes))} s`
);
console.log(
  JSON.stringify(
    {
      cenario: CENARIO, guia: GUIA, acel: tuning['controles.investida.guiaAceleracao'], n: todas.length, acertos: ac.length, nDesvio: comD.length,
      acertosDesvio: comD.filter((e) => e.acertou).length, dano: media(ac.map((e) => e.dano)), aproxima: media(ac.map((e) => e.aproxima)),
      duracao: media(duracoes)
    }
  )
);
