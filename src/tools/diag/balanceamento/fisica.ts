// claude---(balanceamento-diag)
// A física de cada bey do subconjunto do arcade-status (massa, inércia, ponta, contorno) e os atributos do Arcade de hoje, numa tabela
// Markdown, para ler de onde vem a vantagem de cada um. Rápido (só compila os beys, nenhum duelo).
//   node src/tools/diag/balanceamento/fisica.ts [id,id,...]
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { compilarBey } from '../../../content/compilar-bey.ts';
import { atributosEfetivos } from '../../../content/atributos-rodada.ts';
import { EXTRAS, REFERENCIAS } from '../arcade-status/subconjunto.ts';

const dados = await carregarDadosNode();
const ids = process.argv[2] ? process.argv[2].split(',') : [...EXTRAS, ...REFERENCIAS];
// S = I3²·ω²/(4·I1·m·g·l) a ω = 500 rad/s (≈ 4800 rpm): o critério de estabilidade do pião (> 1: o eixo não tomba sozinho); quanto maior, mais difícil de
// inclinar
const estab = (s: { I3: number; I1: number; massa: number; l: number }): number => (s.I3 * s.I3 * 500 * 500) / (4 * s.I1 * s.massa * 9.81 * s.l);
const mm = (x: number): string => (x * 1000).toFixed(2), f2 = (x: number): string => x.toFixed(2);
console.log('| bey | tipo | massa g | I3 g·cm² | I3/m (cm²) | l mm | ponta | r ponta mm | μ ponta | r giro mm | r roda mm | r contorno máx mm | % borracha no contorno | ATK | DEF | STA | S (estab.) |');
console.log(`|${'---|'.repeat(18)}`);
for (const id of ids) {
  const s = compilarBey(id, dados), a = atributosEfetivos(dados, id), p = s.ponta;
  const raios = s.contorno.flatMap((x) => [...x.raios]), mats = s.contorno.flatMap((x) => [...x.materiais]);
  const borr = (100 * mats.filter((m) => m === 'borracha').length) / mats.length;
  console.log(
    `| ${id} | ${dados.beys.get(id)!.tipo} | ${(s.massa * 1000).toFixed(1)} | ${(s.I3 * 1e7).toFixed(2)} | ${
      (s.I3 / s.massa * 1e4).toFixed(2)
    } | ${mm(s.l)} | ${p.forma}${
      p.troca ? '+troca' : ''
    } | ${mm(p.raio)} | ${f2(p.atrito)} | ${mm(p.raioGiro)} | ${mm(s.roda.raio)} | ${
      mm(Math.max(...raios))
    } | ${borr.toFixed(0)} | ${f2(a.atk)} | ${f2(a.def)} | ${f2(a.sta)} | ${estab(s).toFixed(1)} |`
  );
}
