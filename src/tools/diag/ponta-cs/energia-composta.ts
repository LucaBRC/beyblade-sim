// claude---(ray-striker)
// Aceite de energia da ponta composta (pedido do Crítico, critica-ray-striker-plano.md (a)): o bey solo no BB-10, 10 sementes × lançamentos
// de 0°, 10°, 12,7° e 25°, 5000 ticks. Por tick (de 100 em diante): energia total (cinética + potencial) e o contato do passo (ápice ou anel).
// Conta as trocas ápice ↔ anel, a maior sequência de trocas seguidas (vaivém), os ticks em que a energia SOBE e o ganho de cada corrida
// (soma dos ganhos / E0). Controles no mesmo corpo: CS de hoje e RF (ganho esperado: 0).
//   node src/tools/diag/ponta-cs/energia-composta.ts [--sementes 10] [--ticks 5000] [--incl 0,10,12.7,25]
// Critério relaxado (vale só com o OK do Crítico): ganho por corrida ≤ 0,5% de E0 e pior tick ≤ 1%. Pela fila de medição.
import { compilarBey } from '../../../content/compilar-bey.ts';
import { criarPrng } from '../../../core/prng.ts';
import type { BeySpec } from '../../../sim/bey-spec.ts';
import { energiaCinetica } from '../../../sim/corpo.ts';
import { criarMundo, enfileirar, passo } from '../../../sim/mundo.ts';
import { MODELOS } from '../../../sim/tips/index.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';
import { criarBancada } from '../../bancada/duelo.ts';
import { lancamento, perturbar, ESTILOS } from '../../bancada/lancamentos.ts';
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { comFila } from '../saida/fila-diag.ts';

const args = process.argv.slice(2);
const opcao = (n: string, p: string): string => { const i = args.indexOf(`--${n}`); return i >= 0 ? (args[i + 1] as string) : p; };
const SEMENTES = Number(opcao('sementes', '10')), TICKS = Number(opcao('ticks', '5000')), INCLS = opcao('incl', '0,10,12.7,25').split(',').map(Number);
if (![SEMENTES, TICKS].every((x) => Number.isFinite(x) && x > 0) || !INCLS.every(Number.isFinite)) throw new Error('números inválidos');
const RAY = 'ray-unicorno-d125cs', RF = 'storm-pegasus-105rf', PRIMEIRO = 100;
const sci = (x: number): string => x.toExponential(2);

await comFila(`ponta-cs energia-composta ${args.join(' ')}`, async () => {
  const c0 = carimbar();
  console.log(`[ray-striker] ${rotulo(c0)} · ${c0.ramo} · ${c0.quando} · energia-composta ${args.join(' ')}`);
  if (c0.sujo) console.log('[ray-striker] AVISO: há mudança sem commit; esta medida não vale como evidência de um commit');
  const dados = await carregarDadosNode();
  const banc = criarBancada(dados);
  const hoje = banc.spec(RAY);
  dados.tuning['fisica.pontaCsComposta'] = 1;
  const composta: BeySpec = compilarBey(RAY, dados);
  delete dados.tuning['fisica.pontaCsComposta'];
  const vars: [string, BeySpec][] = [['CS composta', composta], ['CS de hoje', hoje], ['RF no Ray', { ...hoje, ponta: banc.spec(RF).ponta }]];
  for (const [nome, spec] of vars) {
    let trocas = 0, maxSeq = 0, ticksGanho = 0, piorTick = 0, piorCorrida = 0, somaGanho = 0, corridas = 0;
    for (let semente = 1; semente <= SEMENTES; semente++) for (const g of INCLS) {
      const m = criarMundo({ chao: banc.chao, beys: [spec], semente, materiais: banc.materiais, arena: banc.arena });
      const p = perturbar(lancamento(spec, 0, 'normal', banc.omegaLancador), criarPrng(semente));
      enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { ...p, inclinacao: p.inclinacao + (g * Math.PI) / 180 - ESTILOS.normal.inclinacao } });
      const c = m.corpos[0]!;
      let anterior = NaN, anel = false, seq = 0, E0 = NaN, ganho = 0;
      corridas++;
      for (let t = 1; t <= TICKS; t++) {
        passo(m);
        const k = MODELOS[c.spec.ponta.forma].contato(c, m.chao, c.spec.ponta);
        const agora = !!k && k.atrito !== undefined;
        const E = energiaCinetica(c) + c.spec.massa * 9.81 * c.p.y;
        if (t >= PRIMEIRO) {
          if (t === PRIMEIRO) E0 = E;
          if (agora !== anel) { trocas++; seq++; maxSeq = Math.max(maxSeq, seq); } else seq = 0;
          const dE = E - anterior;
          if (dE > 0) { ticksGanho++; ganho += dE; piorTick = Math.max(piorTick, dE / E); }
        }
        anterior = E; anel = agora;
      }
      somaGanho += ganho; piorCorrida = Math.max(piorCorrida, ganho / E0);
    }
    console.log(`${nome}: ${corridas} corridas · trocas ${trocas} · maior vaivém ${maxSeq} · ticks com ganho ${ticksGanho} · ganho total ${sci(somaGanho)} J · `
      + `pior corrida ${sci(piorCorrida)} de E0 · pior tick ${sci(piorTick)} da energia`);
  }
});
