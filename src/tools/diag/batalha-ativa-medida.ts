// claude---(batalha-ativa)
// Medida leve da batalha ativa (docs/agentes/nuvem/batalha-ativa.md): com o triângulo inteiro ligado (Investida, Bloqueio, Desvio), o 1P é a
// CPU DIFÍCIL (nível 3, dirigida por aqui: decidirEsperta + cpu-ativa.ts) e o 2P a CPU de hoje (nível 0, a do Controles), no BB-10 do Arcade,
// com e sem cada toggle novo. Por config: acerto da estocada de cada lado (um choque bey × bey na fase 'investindo'), duração média da rodada,
// fins < 3 s e as estocadas que ACERTAM e acabam a rodada antes de a janela fechar (a medida da teleguiada as deixava de fora).
// uso: npm run medir -- diag:batalha-ativa [--sementes 20] [--segundos 20] [--configs base,duas-fases,...] [--p1 ..] [--p2 ..]
import { carregarDadosNode } from '../node/carregar-dados.ts';
import { compilarArcade } from '../../content/compilar-arcade.ts';
import { arcadeDaRodada } from '../../content/atributos-rodada.ts';
import { compilarControles } from '../../content/compilar-controles.ts';
import { proximo, criarPrng } from '../../core/prng.ts';
import { cadenciaEsperta, decidirEsperta } from '../../game/cpu-esperta.ts';
import { cpuEspecial, cpuToca, sentidoDaCpu } from '../../game/cpu-ativa.ts';
import type { EstadoInvestida } from '../../game/investida.ts';
import { comLigados, fotoDoMundo } from '../controles/controlador.ts';
import { avancar, criarContexto, novaRodada } from '../visao/batalha.ts';
import { carimbar, rotulo } from '../carimbo/carimbo.ts';

const args = process.argv.slice(2);
const opcao = (n: string, d: string): string => { const i = args.indexOf(`--${n}`); return i >= 0 ? (args[i + 1] as string) : d; };
const SEMENTES = Number(opcao('sementes', '20')), TETO_S = Number(opcao('segundos', '20'));
const P1 = opcao('p1', 'storm-pegasus-105rf'), P2 = opcao('p2', 'rock-leone-145wb');
const CONFIGS: Record<string, Record<string, number>> = {
  base: {}, 'duas-fases': { 'controles.investida.duasFases': 1 },
  'duas-fases+teleguiada': { 'controles.investida.duasFases': 1, 'controles.investida.teleguiada': 1 },
  'barra-vazia': { 'controles.barra.vazia': 1 }, status: { 'controles.investida.statusGolpe': 1 }, inclinar: { 'controles.orbita.ligado': 1 },
  especial: { 'controles.especial.ligado': 1 },
};
const ESCOLHIDAS = opcao('configs', Object.keys(CONFIGS).join(',')).split(',');
const TRIANGULO = {
  'controles.investida.ligado': 1, 'controles.bloqueio.ligado': 1, 'controles.desvio.ligado': 1, 'controles.cpu.ligado': 1, 'controles.cpu.nivel': 0
};

interface Lance { lado: number; contato: boolean; fechou: boolean; toque: boolean }
interface Duelo { lances: Lance[]; segundos: number; terminou: boolean }

function duelo(config: string, semente: number, base: Awaited<ReturnType<typeof carregarDadosNode>>): Duelo {
  const tuning = { ...base.tuning, ...TRIANGULO, ...CONFIGS[config] }, dados = { ...base, tuning };
  const ctx = { ...criarContexto(dados), mesa: null };
  const p0 = comLigados(compilarControles({ ...dados, tuning: { ...tuning, 'controles.cpu.nivel': 3 } })!, {}); // os números do 1P (difícil)
  const arcade = arcadeDaRodada(dados, compilarArcade(dados), [P1, P2], [undefined, undefined]);
  const r = novaRodada(ctx, P1, P2, semente, arcade, [], undefined, [false, true], true);
  const ctl = r.controle?.controles;
  if (!ctl) throw new Error('sem controlador: o modo Arcade e a Investida precisam estar ligados');
  const prng = criarPrng((semente ^ 0x51ed270b) >>> 0), cadencia = Math.max(1, Math.round(cadenciaEsperta(p0.cpu) / r.mundo.dt)),
  teto = Math.round(TETO_S / r.mundo.dt);
  const aberto: (Lance | null)[] = [null, null], lances: Lance[] = [], miraAntes: (number | null)[] = [null, null], estado0 = { inicio: 0 };
  let faseAntes: (string | null)[] = [null, null];
  while (!r.resultado && r.mundo.tick < teto) {
    const foto = fotoDoMundo(r.mundo), est = ctl.ver();
    const fases = est.fase;
    if (r.mundo.tick % cadencia === 0) { // a decisão do 1P: a CPU difícil, com os dois sorteios por decisão (como a cpu.ts)
      const leitura = proximo(prng), escolha = proximo(prng);
      const g = decidirEsperta(0, foto, ctl.barra[0], p0, fases, leitura, escolha);
      if (g) ctl.pedir(0, g);
    }
    if (fases[0] === 'investindo') { // o toque (proposta A) e o Inclinar (C) da CPU difícil, pelos mesmos ganchos da CPU de hoje
      const e = {
        fase: 'investindo', inicio: estado0.inicio, toque: miraAntes[0] !== null && est.mira[0] !== null && (est.mira[0][0] !== miraAntes[0])
      } as unknown as EstadoInvestida;
      if (!e.toque && cpuToca(e, foto, cadencia)) ctl.corrigir(0);
    }
    ctl.inclinar(0, sentidoDaCpu(0, foto, p0));
    // o Especial (D) da CPU difícil
    if (r.mundo.tick % cadencia === 0 && fases[0] === null && cpuEspecial(0, foto, ctl.barra[0], p0, fases[1])) ctl.pedirEspecial(0);
    avancar(r, ctx);
    const novo = ctl.ver(), choque = r.ultimos.some((f) => f.tipo === 'choque' && ((f.a === 0 && f.b === 1) || (f.a === 1 && f.b === 0)));
    for (const l of [0, 1] as const) {
      const fase = novo.fase[l];
      if (fase === 'preparando' && faseAntes[l] !== 'preparando') aberto[l] = { lado: l, contato: false, fechou: false, toque: false };
      if (fase === 'investindo' && faseAntes[l] !== 'investindo' && l === 0) estado0.inicio = r.mundo.tick;
      const ab = aberto[l];
      if (ab && fase === 'investindo') {
        if (choque) ab.contato = true;
        const m = novo.mira[l]; if (m && miraAntes[l] !== null && m[0] !== miraAntes[l]) ab.toque = true;
      }
      miraAntes[l] = fase === 'investindo' ? novo.mira[l]?.[0] ?? null : null;
      if (ab && fase !== 'preparando' && fase !== 'investindo' && faseAntes[l] === 'investindo') { ab.fechou = true; lances.push(ab); aberto[l] = null; }
      if (ab && fase === null && faseAntes[l] === 'preparando') aberto[l] = null;
    }
    faseAntes = [novo.fase[0], novo.fase[1]];
  }
  for (const ab of aberto) if (ab && ab.contato) lances.push(ab); // acertou e a rodada acabou antes de a janela fechar
  return { lances, segundos: r.mundo.tick * r.mundo.dt, terminou: r.resultado !== null };
}

const pct = (a: number, b: number): string => `${a}/${b} (${b ? Math.round((100 * a) / b) : 0}%)`;
const base = await carregarDadosNode();
console.log(`[medida] ${rotulo(carimbar())} triângulo ligado, 1P CPU difícil × 2P CPU de hoje, ${SEMENTES} sementes × ${TETO_S} s, ${P1} × ${P2}`);
for (const c of ESCOLHIDAS) {
  const duelos = Array.from({ length: SEMENTES }, (_, i) => duelo(c, (i + 1) * 7919, base)), lances = duelos.flatMap((d) => d.lances);
  const por = (l: number) => lances.filter((x) => x.lado === l), ac = (xs: Lance[]) => xs.filter((x) => x.contato).length;
  const acabou = lances.filter((x) => x.contato && !x.fechou).length, rapidas = duelos.filter((d) => d.terminou && d.segundos < 3).length;
  const dur = duelos.reduce((s, d) => s + d.segundos, 0) / duelos.length;
  console.log(
    `  ${c.padEnd(22)} acerto 1P(difícil) ${
      pct(ac(por(0)), por(0).length)
    } · 2P(hoje) ${
      pct(ac(por(1)), por(1).length)
    } · acertou e a rodada acabou antes da janela fechar ${acabou} · duração ${dur.toFixed(2)} s · fins < 3 s ${pct(rapidas, duelos.length)} · toques ${
      lances.filter((x) => x.toque).length
    }`
  );
  console.log(
    JSON.stringify(
      {
        config: c, n: duelos.length, estocadas: lances.length, acerto1: ac(por(0)), n1: por(0).length, acerto2: ac(por(1)), n2: por(1).length, acabou,
        duracao: dur, fins3s: rapidas, toques: lances.filter((x) => x.toque).length
      }
    )
  );
}
