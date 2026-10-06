// claude---(teto-devolucao)
// O bey que GANHA giro sozinho (o dono, 05-10-2026: Rock Leone × Storm Pegasus v2, os dois sobem de rpm parados no centro).
// Modo 'busca': por semente, a maior subida do |L| de cada bey em 1 s e quantos ticks dessa janela tiveram bey × bey encostados.
// Modo 'troca': roda até t0, troca UMA regra do Arcade no mesmo estado e mede o |L| do bey B até t1 (isola a regra culpada).
// uso: node src/tools/diag/diagnostico-batalhas/ganho-ponta.ts <busca|troca> [--a id] [--b id] [--sementes 1-20 | --s 14]
//      [--t0 12.5] [--t1 14.5] [--teto 90] [--tuning '{"k":v}']
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { criarContexto, novaRodada, avancar } from '../../visao/batalha.ts';
import { DT } from '../../../sim/mundo.ts';
import { SEM_ARCADE } from '../../../regras/arcade.ts';
import type { RegrasArcade } from '../../../regras/arcade.ts';
import type { Corpo } from '../../../sim/corpo.ts';

const arg = (n: string, p: string): string => { const i = process.argv.indexOf(n); return i < 0 ? p : (process.argv[i + 1] as string); };
const lidos = await carregarDadosNode();
const ctx = criarContexto({ ...lidos, tuning: { ...lidos.tuning, ...(JSON.parse(arg('--tuning', '{}')) as Record<string, number>) } });
const A = arg('--a', 'rock-leone-145wb'), B = arg('--b', 'storm-pegasus-105rf-v2');
const nL = (c: Corpo): number => Math.hypot(c.L.x, c.L.y, c.L.z);

if (process.argv[2] === 'troca') {
  const s = Number(arg('--s', '14')), t0 = Number(arg('--t0', '12.5')), t1 = Number(arg('--t1', '14.5'));
  const trocas: Record<string, (a: RegrasArcade) => RegrasArcade> = {
    'nenhuma': (a) => a, 'sem eixo firme (amortecimento)': (a) => ({ ...a, amortecimento: null }),
    'ponta física (giroPonta e hp nulos)': (a) => ({ ...a, giroPonta: null, hp: null }),
    'sem atributos por corpo': (a) => ({ ...a, corpos: null, atributosV3: false }),
    'com o teto da devolução': (a) => ({ ...a, tetoDevolucao: true }), 'física pura': () => SEM_ARCADE,
  };
  for (const [nome, f] of Object.entries(trocas)) {
    const r = novaRodada(ctx, A, B, s);
    while (r.mundo.tick * DT < t0) avancar(r, ctx);
    (r.mundo as { arcade: RegrasArcade }).arcade = f(r.mundo.arcade);
    const L0 = nL(r.mundo.corpos[1] as Corpo);
    while (r.mundo.tick * DT < t1 && !r.resultado) avancar(r, ctx);
    console.log(
      nome.padEnd(36), `|L| de B: ${((100 * (nL(r.mundo.corpos[1] as Corpo) - L0)) / L0).toFixed(2)}% em ${(t1 - t0).toFixed(1)} s`,
      r.resultado ? '(a rodada acabou)' : ''
    );
  }
} else {
  const [s0, s1] = arg('--sementes', '1-20').split('-').map(Number) as [number, number];
  const teto = Number(arg('--teto', '90')), J = Math.round(1 / DT);
  for (let s = s0; s <= s1; s++) {
    const r = novaRodada(ctx, A, B, s);
    const hist: number[][] = [[], []], cont: number[] = [], maior = [{ d: 0, t: 0, c: 0 }, { d: 0, t: 0, c: 0 }];
    while (!r.resultado && r.mundo.tick * DT < teto) {
      avancar(r, ctx);
      cont.push(r.mundo.emContato.size > 0 ? 1 : 0);
      r.mundo.corpos.forEach((c, i) => {
        const h = hist[i] as number[];
        h.push(nL(c));
        if (h.length <= J || !c.ativo) return;
        const d = (h[h.length - 1] as number) / (h[h.length - 1 - J] as number) - 1;
        if (d > (maior[i] as { d: number }).d) maior[i] = { d, t: r.mundo.tick * DT, c: cont.slice(-J).reduce((x, y) => x + y, 0) };
      });
    }
    const f = (x: { d: number; t: number; c: number }): string => `+${(100 * x.d).toFixed(2)}% @${x.t.toFixed(1)} s (${x.c} ticks encostados)`;
    console.log(
      `semente ${s}: ${
        r.resultado ? `${(r.resultado.tick * DT).toFixed(1)} s ${r.resultado.finalizacao}` : 'teto'
      } | A ${f(maior[0] as never)} | B ${f(maior[1] as never)}`
    );
  }
}
