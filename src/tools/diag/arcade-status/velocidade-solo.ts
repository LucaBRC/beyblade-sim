// claude---(arcade-status)
// A velocidade horizontal média de cada bey SOZINHO no BB-10 (1 a 6 s, 2 sementes, o arcade de hoje) e a correlação com o braço de
// contato da ponta (src/content/atributos-status.ts): é a evidência do SPD pela ponta (docs/agentes/nuvem/arcade-status-resultado.md).
//   node src/tools/diag/arcade-status/velocidade-solo.ts [saida.json]
import { writeFileSync } from 'node:fs';
import { compilarBey } from '../../../content/compilar-bey.ts';
import { bracoDeContato } from '../../../content/atributos-status.ts';
import { criarPrng } from '../../../core/prng.ts';
import { enfileirar, passo, DT } from '../../../sim/mundo.ts';
import { criarMundoDeJogo } from '../../../regras/mundo.ts'; // claude---(a2-ganchos)
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { lancamento, perturbar } from '../../bancada/lancamentos.ts';
import { criarContexto, novaRodada } from '../../visao/batalha.ts';

const dados = await carregarDadosNode(), ctx = criarContexto(dados, 'bb10');
const ids = [...dados.beys.keys()].sort(), velocidade: Record<string, number> = {};
for (const id of ids) {
  let soma = 0, n = 0;
  for (const semente of [7919, 15838]) {
    const r = novaRodada(ctx, id, 'storm-pegasus-105rf', semente), spec = r.specs[0]; // o lado 0 com as regras do arcade, como a batalha
    const m = criarMundoDeJogo(
      { chao: ctx.chao, beys: [spec], semente, materiais: ctx.materiais, arena: ctx.arena, fatosContato: { cada: 1000 }, arcade: r.mundo.arcade }
    );
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: perturbar(lancamento(spec, 0, 'normal', ctx.omegaLancador), criarPrng(semente)) });
    while (m.tick < 6 / DT) {
      passo(m);
      const c = m.corpos[0]!;
      if (m.tick > 1 / DT) { soma += Math.sqrt(c.v.x * c.v.x + c.v.z * c.v.z); n++; }
      if (!c.ativo) break;
    }
  }
  velocidade[id] = soma / n;
}
const xs = ids.map((id) => bracoDeContato(compilarBey(id, dados))), ys = ids.map((id) => velocidade[id]!);
const media = (a: number[]): number => a.reduce((s, x) => s + x, 0) / a.length, mx = media(xs), my = media(ys);
const cov = xs.reduce((s, x, i) => s + (x - mx) * (ys[i]! - my), 0), vx = xs.reduce((s, x) => s + (x - mx) ** 2, 0),
vy = ys.reduce((s, y) => s + (y - my) ** 2, 0);
console.log(`${ids.length} beys; correlação braço de contato × velocidade = ${(cov / Math.sqrt(vx * vy)).toFixed(2)}`);
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(velocidade));
