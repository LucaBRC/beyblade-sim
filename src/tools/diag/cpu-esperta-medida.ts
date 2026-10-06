// claude---(cpu-esperta)
// Medida leve da CPU esperta: o 1P é um bot com a CPU de hoje (nível 0, decidirCpu na cadência dela) e o 2P é a CPU do nível medido
// (0 = de hoje, 1 fácil, 2 média, 3 difícil), com os três golpes ligados. Mesmo caminho da visão (`novaRodada` + `avancar`).
// Cada semente roda duas vezes, trocando os bichos de lado, para o lado não pesar. Saída: vitórias da CPU do nível, giro final, duração.
// uso: node src/tools/diag/cpu-esperta-medida.ts [--sementes 20] [--segundos 30] [--bey-a storm-pegasus-105rf] [--bey-b rock-leone-145wb]
import { carregarDadosNode } from '../node/carregar-dados.ts';
import { compilarArcade } from '../../content/compilar-arcade.ts';
import { arcadeDaRodada } from '../../content/atributos-rodada.ts';
import { compilarControles } from '../../content/compilar-controles.ts';
import { criarPrng } from '../../core/prng.ts';
import { decidirCpu } from '../../game/cpu.ts';
import { giro } from '../../sim/corpo.ts';
import { fotoDoMundo } from '../controles/controlador.ts';
import { avancar, criarContexto, novaRodada } from '../visao/batalha.ts';

const args = process.argv.slice(2);
const opcao = (n: string, d: string): string => { const i = args.indexOf(`--${n}`); return i >= 0 ? (args[i + 1] as string) : d; };
const SEMENTES = Number(opcao('sementes', '20')), TETO_S = Number(opcao('segundos', '30'));
const BEYS = [opcao('bey-a', 'storm-pegasus-105rf'), opcao('bey-b', 'rock-leone-145wb')] as const;

const base = await carregarDadosNode();
// claude---(consertos-pequenos) NV=2,3 mede só alguns níveis
const NIVEIS = (process.env.NV ?? '0,1,2,3').split(',').map(Number), NOME = ['hoje (0)', 'fácil (1)', 'média (2)', 'difícil (3)'];

function rodada(nivel: number, semente: number, troca: boolean) {
  const dados = {
    ...base,
    tuning: {
      ...base.tuning, 'controles.investida.ligado': 1, 'controles.bloqueio.ligado': 1, 'controles.desvio.ligado': 1, 'controles.cpu.ligado': 1,
      'controles.cpu.nivel': nivel
    }
  };
  const legado = compilarControles({ ...base, tuning: { ...dados.tuning, 'controles.cpu.nivel': 0 } })!; // o bot do 1P: a CPU de hoje
  const ctx = { ...criarContexto(dados), mesa: null };
  const beys = troca ? [BEYS[1], BEYS[0]] as const : BEYS; // o 2P (CPU do nível) joga o bey `troca ? A : B`
  const arcade = arcadeDaRodada(dados, compilarArcade(dados), [beys[0], beys[1]], [undefined, undefined]);
  const r = novaRodada(ctx, beys[0], beys[1], semente, arcade, [], undefined, [false, true]);
  const ctl = r.controle?.controles ?? null, prng = criarPrng((semente ^ 0x51ed270b) >>> 0);
  const cadencia = Math.max(1, Math.round(legado.cpu.cadencia / r.mundo.dt)), teto = Math.round(TETO_S / r.mundo.dt);
  let golpes = 0;
  while (!r.resultado && r.mundo.tick < teto) {
    if (ctl && r.mundo.tick % cadencia === 0) { // o sorteio do bot sai a cada decisão, aconteça o que acontecer
      const g = decidirCpu(0, fotoDoMundo(r.mundo), ctl.barra[0], legado, prng);
      if (g !== null && ctl.ver().fase[0] === null) ctl.pedir(0, g);
    }
    avancar(r, ctx);
    // claude---(consertos-pequenos) só Investidas
    const u = ctl?.ver().ultimo; if (u && u.lado === 1 && u.tick === r.mundo.tick - 1 && u.golpe === 'investida') golpes++;
  }
  const [a, b] = r.mundo.corpos;
  return {
    vence2P: r.resultado ? (r.resultado.vencedor === 1 ? 1 : r.resultado.vencedor === 0 ? 0 : 0.5) : 0.5, giro2P: Math.abs(giro(b!)),
    giro1P: Math.abs(giro(a!)), s: r.mundo.tick * r.mundo.dt, golpes
  };
}

const f = (x: number, n = 1): string => x.toFixed(n);
console.log(`CPU do 2P × bot do 1P com a CPU de hoje; ${SEMENTES} sementes × 2 lados; ${BEYS.join(' × ')}; teto ${TETO_S} s`);
const resumo: Record<string, unknown> = {};
for (const nivel of NIVEIS) {
  const rs: ReturnType<typeof rodada>[] = [];
  for (let s = 1; s <= SEMENTES; s++) for (const troca of [false, true]) rs.push(rodada(nivel, s * 7919, troca));
  const m = (k: 'vence2P' | 'giro2P' | 'giro1P' | 's' | 'golpes'): number => rs.reduce((t, x) => t + x[k], 0) / rs.length;
  resumo[NOME[nivel]!] = { vitorias2P: m('vence2P'), giro2P: m('giro2P'), giro1P: m('giro1P'), duracaoS: m('s'), golpes2P: m('golpes') };
  console.log(
    `${NOME[nivel]!.padEnd(12)} vitória do 2P ${
      f(100 * m('vence2P'), 0)
    }% | giro final 2P ${f(m('giro2P'), 0)} × 1P ${f(m('giro1P'), 0)} rad/s | ${f(m('s'), 1)} s | ${f(m('golpes'), 1)} Investidas do 2P/rodada`
  );
}
console.log(JSON.stringify(resumo));
