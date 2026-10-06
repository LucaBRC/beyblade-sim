// claude---(assets-l1b)
// Sanidade de bey novo dos assets do dono (não é alvo): duração e fins da batalha arcade (o caminho da visão) do bey contra
// Storm Pegasus e Flame Libra, 10 sementes cada, com o bey nos dois lados. Medida pesada: pela fila.
//   npm run medir -- diag:sanidade-assets-dono -- <bey> [<bey>...]   (ou: node src/tools/diag/assets-dono/sanidade.ts <bey>...)
import { DT, enfileirar } from '../../../sim/mundo.ts';
import { criarMundoDeJogo } from '../../../regras/mundo.ts'; // claude---(a2-ganchos)
import { criarContexto, avancar, CADA_CONTATO, type Contexto, type Rodada } from '../../visao/batalha.ts';
import { compilarBey } from '../../../content/compilar-bey.ts';
import { comArcade, compilarArcade, type ArcadeDaBatalha } from '../../../content/compilar-arcade.ts';
import { arcadeDaRodada } from '../../../content/atributos-rodada.ts';
import { lancamento, perturbar } from '../../bancada/lancamentos.ts';
import { criarPrng } from '../../../core/prng.ts';
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { percentil } from '../percentis.ts';
import type { BeySpec } from '../../../sim/bey-spec.ts';

// claude---(integra-assets) ALVOS e SEMENTES por ambiente
const ALVOS = (process.env.ALVOS ?? 'storm-pegasus-105rf,flame-libra-t125es').split(','), SEMENTES = Number(process.env.SEMENTES ?? 10), TETO = 40;
const dados = await carregarDadosNode();
const ctx = criarContexto(dados);
const base = compilarArcade(dados);

function rodada(c: Contexto, ids: [string, string], semente: number, arcade: ArcadeDaBatalha): Rodada {
  const specs = ids.map((id, lado) => comArcade(compilarBey(id, c.dados), arcade, lado)) as [BeySpec, BeySpec];
  const mundo = criarMundoDeJogo(
    {
      chao: c.chao, beys: specs, semente, materiais: c.materiais, arena: c.arena, fatosContato: { cada: CADA_CONTATO }, arcade: arcade.regras,
      ...(c.mesa ? { posRodada: { mesa: c.mesa } } : {})
    }
  );
  const prng = criarPrng(semente);
  specs.forEach(
    (spec, lado) => enfileirar(
      mundo, { tick: 0, tipo: 'lancar', corpo: lado, params: perturbar(lancamento(spec, lado as 0 | 1, 'normal', c.omegaLancador), prng) }
    )
  );
  return { mundo, semente, specs, fatos: [], ultimos: [], resultado: null, velocidade: arcade.velocidade };
}

for (const bey of process.argv.slice(2)) {
  for (const alvo of ALVOS) for (const lado of [0, 1] as const) {
    const ids: [string, string] = lado === 0 ? [bey, alvo] : [alvo, bey];
    const dur: number[] = [], fins: Record<string, number> = { giro: 0, saida: 0, empate: 0, teto: 0 };
    let venceu = 0;
    for (let s = 1; s <= SEMENTES; s++) {
      const r = rodada(ctx, ids, s * 7919, arcadeDaRodada(dados, base, ids));
      while (!r.resultado && r.mundo.tick < TETO / DT) avancar(r, ctx);
      const res = r.resultado;
      if (!res) { fins.teto!++; dur.push(TETO); continue; }
      dur.push(res.tick * DT);
      if (res.finalizacao === 'ring-out') fins.saida!++; else if (res.finalizacao === 'sleep-out') fins.giro!++; else fins.empate!++;
      if ((res as { vencedor?: number }).vencedor === lado) venceu++;
    }
    dur.sort((x, y) => x - y);
    console.log(
      `${bey} (lado ${lado}) × ${alvo}: p10 ${
        percentil(dur, 10).toFixed(1)
      } · p50 ${
        percentil(dur, 50).toFixed(1)
      } · p90 ${
        percentil(dur, 90).toFixed(1)
      } s; fins giro ${fins.giro} saída ${fins.saida} empate ${fins.empate} teto ${fins.teto}; vitórias do bey ${venceu}/${SEMENTES}`
    );
  }
}
