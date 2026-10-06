// claude---(fidelidade-decisoes)
// Comportamento 15, parte medida: em que altura o Pegasus (roda a 15 e a 19 mm) bate na Leone, choque a choque.
// Para cada um dos primeiros --choques choques de cada semente imprime a altura do ponto de contato no quadro da Leone e no do
// Pegasus (acima do fundo da ponta de cada um, ao longo do eixo), a inclinação dos dois e o material do contato. Corta a corrida
// no último choque pedido (poucos segundos por semente).
//   node src/tools/diag/fidelidade-decisoes/roda-choque.ts [--sementes 8] [--choques 3]
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { compilarBey } from '../../../content/compilar-bey.ts';
import { fonte, mm } from '../../../content/autoria.ts';
import { criarBancada, rodarDuelo } from '../../bancada/duelo.ts';
import { contatoEntreBeys } from '../../../sim/contato-beys.ts';
import { eixo } from '../../../sim/corpo.ts';
import { DT, fundoDaPonta, inclinacao } from '../../../sim/mundo.ts';
import { dot, sub } from '../../../core/vec3.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';

const args = process.argv.slice(2);
const op = (n: string, p: number) => { const i = args.indexOf(`--${n}`); return i >= 0 ? Number(args[i + 1]) : p; };
const [nSem, nCho] = [op('sementes', 8), op('choques', 3)];
const dados = await carregarDadosNode();
const banc = criarBancada(dados);
const PEG = 'storm-pegasus-105rf', LEO = 'rock-leone-145wb', grau = Math.PI / 180;
const com = (milimetros: number) => {
  const b = dados.beys.get(PEG)!;
  return {
    ...compilarBey(PEG, { ...dados, beys: new Map(dados.beys).set(PEG, { ...b, alturaDaRoda: mm(milimetros, fonte('design', 'diag 15')) }) }),
    id: `${PEG}-roda-${milimetros}`
  };
};
console.log(rotulo(carimbar()), `Pegasus (roda h) × Leone, ${nSem} sementes, ${nCho} primeiros choques`);
const resumo: Record<number, { hL: number[]; hP: number[] }> = {};
for (const h of [15, 19]) {
  const spec = com(h);
  resumo[h] = { hL: [], hP: [] };
  for (let s = 1; s <= nSem; s++) {
    let antes: { hL: number; hP: number; mat: string } | null = null, n = 0;
    try {
      rodarDuelo(banc, spec, LEO, s, { tetoSegundos: 20, aoPasso: (m, fatos) => {
        if (fatos.some((f) => f.tipo === 'choque')) {
          if (antes) {
            resumo[h]!.hL.push(antes.hL); resumo[h]!.hP.push(antes.hP);
            console.log(
              `  h ${h} semente ${s} choque ${n + 1} (t ${(m.tick * DT).toFixed(2)} s): no quadro da Leone ${
                (antes.hL * 1000).toFixed(2)
              } mm, no do Pegasus ${(antes.hP * 1000).toFixed(2)} mm, ${antes.mat}; inclinação P ${
                (inclinacao(m.corpos[0]!) / grau).toFixed(0)
              }° L ${(inclinacao(m.corpos[1]!) / grau).toFixed(0)}°`
            );
          }
          if (++n >= nCho) throw new Error('fim');
        }
        const [a, b] = m.corpos as [typeof m.corpos[0], typeof m.corpos[0]];
        const k = a.ativo && b.ativo ? contatoEntreBeys(a, b, m.materiais, DT) : null;
        antes = k ? {
          hL: dot(sub(k.contato.ponto, fundoDaPonta(b)), eixo(b)), hP: dot(sub(k.contato.ponto, fundoDaPonta(a)), eixo(a)),
          mat: JSON.stringify((k.contato as { materiais?: unknown }).materiais ?? '')
        } : null;
      } });
    } catch (e) { if ((e as Error).message !== 'fim') throw e; }
  }
}
const media = (x: number[]) => x.reduce((a, b) => a + b, 0) / x.length * 1000;
for (const h of [15, 19]) console.log(
  `h ${h}: ${resumo[h]!.hL.length} choques, altura média no quadro da Leone ${
    media(resumo[h]!.hL).toFixed(2)
  } mm, no do Pegasus ${media(resumo[h]!.hP).toFixed(2)} mm`
);
console.log(
  `subiu no quadro da Leone ${
    (media(resumo[19]!.hL) - media(resumo[15]!.hL)).toFixed(2)
  } mm; no do Pegasus ${(media(resumo[19]!.hP) - media(resumo[15]!.hP)).toFixed(2)} mm`
);
