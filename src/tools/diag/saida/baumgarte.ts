// claude---(diag-saida)
// Onde a correção de Baumgarte empurra um contato que já está separando (vn0 > 0): energia de translação
// posta pelo impulso normal, por tipo de contato e por raio do ponto, e o erro médio da normal ali.
//   node src/tools/diag/saida/baumgarte.ts <bey> <sementes,...> [--teto 30] [--borda: ponta plana com o plano no ponto de contato]
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { criarBancada } from '../../bancada/duelo.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';
import { rastrear } from './rastro.ts';
import { comandosSolo } from './saida.ts';
import { trocarPontaPlana } from './disco-borda.ts';

const args = process.argv.slice(2);
const teto = args.includes('--teto') ? Number(args[args.indexOf('--teto') + 1]) : 30;
const c = carimbar();
console.log(`[diag-saida] ${rotulo(c)} · ${c.ramo} · ${c.quando} · baumgarte ${args.join(' ')}`);
const banc = criarBancada(await carregarDadosNode());
if (args.includes('--borda')) trocarPontaPlana();
const id = args[0]!;
const tab = new Map<string, { dT: number; n: number; erro: number; prof: number }>();
for (const s of args[1]!.split(',').map(Number)) {
  const r = rastrear(
    {
      chao: banc.chao, arena: banc.arena, materiais: banc.materiais, specs: [banc.spec(id)], comandos: comandosSolo(banc, id, s), semente: s, tetoSegundos: teto
    }
  );
  for (const t of r.ticks) for (const k of t.contatos) {
    if (!(k.baumgarte > k.quique && k.vn0 > 0 && k.dTn > 0)) continue;
    const faixa = Math.floor((Math.hypot(k.ponto.x, k.ponto.z) * 1000) / 10) * 10;
    const chave = `${k.par.padEnd(5)} r ${String(faixa).padStart(3)}–${faixa + 10} mm`;
    const q = tab.get(chave) ?? { dT: 0, n: 0, erro: 0, prof: 0 };
    q.dT += k.dTn; q.n++; q.erro += k.erroNormal; q.prof = Math.max(q.prof, k.profundidade);
    tab.set(chave, q);
  }
}
for (const [chave, q] of [...tab].sort((a, b) => b[1].dT - a[1].dT).slice(0, 12)) {
  console.log(
    `${chave}: +${(q.dT * 1000).toFixed(2)} mJ em ${q.n} ticks · erro médio da normal ${(q.erro / q.n).toFixed(0)}° · profundidade máx ${
      (q.prof * 1000).toFixed(2)
    } mm`
  );
}
