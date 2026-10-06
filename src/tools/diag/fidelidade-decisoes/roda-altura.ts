// claude---(fidelidade-decisoes)
// Comportamento 15: a variante "roda +4 mm" do teste mexe de fato no contorno? Compila o Pegasus com a roda a 15 e a 19 mm
// (o mesmo caminho do teste: compilarBey com alturaDaRoda trocada, só em memória) e compara o contorno faixa a faixa
// (y0, raio máximo e material do maior raio). Sem simulação: custo zero.
//   node src/tools/diag/fidelidade-decisoes/roda-altura.ts [bey] [mm_baixo] [mm_alto]
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { compilarBey } from '../../../content/compilar-bey.ts';
import { fonte, mm } from '../../../content/autoria.ts';
import type { BeySpec } from '../../../sim/bey-spec.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';

const [bey = 'storm-pegasus-105rf', baixo = '15', alto = '19'] = process.argv.slice(2);
const dados = await carregarDadosNode();
const com = (milimetros: number): BeySpec => {
  const b = dados.beys.get(bey)!;
  const beys = new Map(dados.beys).set(bey, { ...b, alturaDaRoda: mm(milimetros, fonte('design', 'variante do diag 15')) });
  return compilarBey(bey, { ...dados, beys });
};
const resumo = (s: BeySpec) => new Map(s.contorno.map((f) => {
  const i = f.raios.reduce((k, r, j, a) => (r > a[k]! ? j : k), 0);
  return [Math.round(f.y0 * 10000) / 10, { rmax: f.raios[i]! * 1000, mat: f.materiais[i]!, y1: f.y1 }] as const;
}));
console.log(rotulo(carimbar()), `bey ${bey}: roda a ${baixo} e ${alto} mm`);
const a = com(Number(baixo)), b = com(Number(alto));
for (const s of [a, b]) console.log(
  `roda ${s.roda.alturaBase * 1000} mm: massa ${
    (s.massa * 1000).toFixed(2)
  } g, l ${(s.l * 1000).toFixed(2)} mm, I1 ${s.I1.toExponential(3)}, I3 ${s.I3.toExponential(3)}, ${s.contorno.length} faixas, y0 de ${
    (s.contorno[0]!.y0 * 1000).toFixed(1)
  } a ${
    (s.contorno.at(-1)!.y0 * 1000).toFixed(1)
  } mm`
);
const ra = resumo(a), rb = resumo(b);
console.log('\ny0 (mm) | raio máx baixo (mm, material) | raio máx alto (mm, material)');
for (const y of [...new Set([...ra.keys(), ...rb.keys()])].sort((p, q) => p - q)) {
  const x = ra.get(y), z = rb.get(y);
  console.log(`${y.toFixed(1).padStart(5)} | ${x ? `${x.rmax.toFixed(2)} ${x.mat}` : '—'} | ${z ? `${z.rmax.toFixed(2)} ${z.mat}` : '—'}`);
}
// deslocamento: para cada faixa do alto, a faixa do baixo de mesmo raio máximo (±0,05 mm) e a diferença em y0
const maior = (r: Map<number, { rmax: number }>) => [...r].reduce((k, e) => (e[1].rmax > k[1].rmax ? e : k));
const [ya, xa] = maior(ra), [yb, xb] = maior(rb);
console.log(
  `\nfaixa de maior raio: baixo y0 ${ya.toFixed(1)} mm (${xa.rmax.toFixed(2)} mm), alto y0 ${yb.toFixed(1)} mm (${xb.rmax.toFixed(2)} mm): sobe ${
    (yb - ya).toFixed(1)
  } mm`
);
