// claude---(choque-geometrico)
// O fechamento geométrico deixa os beys se atravessarem? Por variante, o duelo da bancada (BB-10) por 3 s: a maior
// profundidade bey × bey coletada (mm; positiva = penetrando), o p99 dela e a energia cinética do par no tick do 1º
// choque × 20 ms depois (não pode subir).
//   node src/tools/diag/choque-especulativo/penetracao.ts [--sementes 6] [--hz 2000]
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { criarBancada, comandosDeLancamento } from '../../bancada/duelo.ts';
import { criarMundo, enfileirar, passo } from '../../../sim/mundo.ts';
import { energiaCinetica } from '../../../sim/corpo.ts';
import type { Dados } from '../../../content/carregar.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';

const args = process.argv.slice(2);
const op = (n: string, p: string) => { const i = args.indexOf(`--${n}`); return i >= 0 ? (args[i + 1] as string) : p; };
const nSem = Number(op('sementes', '6')), f = Number(op('hz', '2000'));
const base = await carregarDadosNode();
const com = (s: number, g: number): Dados => (
  { ...base, tuning: { ...base.tuning, 'fisica.choqueSemQuiqueEspeculativo': s, 'fisica.choqueFechamentoGeometrico': g } }
);
const p99 = (x: number[]) => { const s = [...x].sort((a, b) => a - b); return s.length ? s[Math.floor(0.99 * (s.length - 1))]! : NaN; };

console.log(rotulo(carimbar()), `Pegasus × Leone, BB-10, ${nSem} sementes, ${f} Hz, 3 s`);
console.log('variante | prof. máx (mm) | p99 (mm) | energia 1º choque → +20 ms (J) | subiu?');
for (const [nome, s, g] of [['hoje', 0, 0], ['sem quique', 1, 0], ['geométrico', 0, 1]] as const) {
  const profs: number[] = []; let max = -Infinity; const e: string[] = []; let subiu = 0;
  for (let sem = 1; sem <= nSem; sem++) {
    const banc = criarBancada(com(s, g)), specs = [banc.spec('storm-pegasus-105rf'), banc.spec('rock-leone-145wb')] as const;
    const m = criarMundo({ chao: banc.chao, beys: specs, semente: sem, materiais: banc.materiais, arena: banc.arena, dt: 1 / f });
    for (const c of comandosDeLancamento(banc, specs, sem)) enfileirar(m, c);
    let t0 = -1, e0 = 0;
    while (m.tick / f < 3 && (m.tick === 0 || m.corpos.every((c) => c.ativo))) {
      const ePre = m.corpos.reduce((a, c) => a + energiaCinetica(c), 0);
      const fatos = passo(m);
      for (const k of m.ultimoPasso?.coleta.contatos ?? []) if (k.b && k.correcaoNaPosicao && k.profundidade > 0) {
        profs.push(k.profundidade * 1000); max = Math.max(max, k.profundidade * 1000);
      }
      if (t0 < 0 && fatos.some((x) => x.tipo === 'choque')) { t0 = m.tick; e0 = ePre; }
      if (t0 >= 0 && m.tick === t0 + Math.round(0.02 * f)) {
        const e1 = m.corpos.reduce((a, c) => a + energiaCinetica(c), 0); e.push(`${e0.toFixed(3)}→${e1.toFixed(3)}`); if (e1 > e0 * 1.001) subiu++;
      }
    }
  }
  console.log(`${nome} | ${max.toFixed(3)} | ${p99(profs).toFixed(3)} | ${e.slice(0, 4).join(' ')} | ${subiu}/${e.length}`);
}
