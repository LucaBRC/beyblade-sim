// claude---(f2b-ligar)
// Divisão de carga borracha × metal (spec F2b, "borracha carrega parte do impulso com dentes alinhados"): Pegasus ×
// L-Drago em pé, giros opostos, um contra o outro a 0,5 m/s, 12 × 12 fases das rodas (a cena de
// tests/tools/manifold-borracha.test.ts). Variantes: 'rigido' (o padrão dos dados) e 'macio' (com o macio ligado).
// Uso: node src/tools/diag/f2b/divisao.ts [rigido] [macio]   (TICKS=40 por cena; F=0 N de aperto entre os dois)
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { comMacioLigado } from './ligar-macio.ts';
import { criarBancada } from '../../bancada/duelo.ts';
import { criarChaoPlano } from '../../../sim/chao.ts';
import { criarMundo, enfileirar, passo, DT } from '../../../sim/mundo.ts';
import type { Corpo } from '../../../sim/corpo.ts';
import type { ChavePar, ParContato, TabelaMateriais } from '../../../sim/materiais.ts';

const dados = await carregarDadosNode();
const banc = criarBancada(dados), bancMacio = criarBancada(comMacioLigado(dados)); // o padrão é rígido
const P = banc.spec('storm-pegasus-105rf'), L = banc.spec('meteo-l-drago-lw105lf');
const FASES = 12;
const TICKS = Number(process.env['TICKS'] ?? 40);
const F = Number(process.env['F'] ?? 0);

function semMacio(t: TabelaMateriais): TabelaMateriais {
  const sem = (p: ParContato): ParContato => {
    const { macio: _, ...resto } = p;
    return resto;
  };
  return Object.fromEntries(Object.entries(t).map(([k, p]) => [k, sem(p)])) as Record<ChavePar, ParContato>;
}

/** aperto F entre os dois, no plano horizontal (como a moagem de tests/sim/apoio-manifold.ts) */
function apertar(a: Corpo, b: Corpo): void {
  const dx = b.p.x - a.p.x, dz = b.p.z - a.p.z, d = Math.sqrt(dx * dx + dz * dz), ux = dx / d, uz = dz / d;
  a.v = { x: a.v.x + ux * (F / a.spec.massa) * DT, y: a.v.y, z: a.v.z + uz * (F / a.spec.massa) * DT };
  b.v = { x: b.v.x - ux * (F / b.spec.massa) * DT, y: b.v.y, z: b.v.z - uz * (F / b.spec.massa) * DT };
}

function varrer(materiais: TabelaMateriais) {
  let perto = 0, comImpulso = 0, jb = 0, jt = 0, jbTodos = 0, jtTodos = 0, nB = 0, nPenetra = 0, frente = 0;
  let maxB = -Infinity, maxM = -Infinity;
  for (let i = 0; i < FASES; i++) for (let j = 0; j < FASES; j++) {
    const m = criarMundo({ chao: criarChaoPlano(-1), beys: [P, L], semente: 1, materiais });
    const base = { z: 0, inclinacao: 0, velocidade: 0.5, omega: 500, alturaQueda: 1 };
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { ...base, x: -0.026, direcao: 0, fase: (2 * Math.PI * i) / FASES } });
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 1, params: { ...base, x: 0.026, direcao: Math.PI, fase: (2 * Math.PI * j) / FASES } });
    for (let t = 0; t < TICKS; t++) {
      const [a, b] = m.corpos as [Corpo, Corpo];
      if (F > 0 && t > 0 && a.ativo && b.ativo) apertar(a, b);
      passo(m);
      const u = m.ultimoPasso!, par = u.coleta.pares[0];
      if (!par) continue;
      const pontos = Array.from({ length: par.fim - par.inicio }, (_, k) => ({
        prof: u.coleta.contatos[par.inicio + k]!.profundidade, jn: Math.max(0, u.impulsos[par.inicio + k]!),
        borracha: par.materiais[k]!.includes('borracha'),
      }));
      const tot = pontos.reduce((s, p) => s + p.jn, 0);
      if (tot <= 0) continue;
      const bs = pontos.filter((p) => p.borracha), ms = pontos.filter((p) => !p.borracha);
      jtTodos += tot;
      jbTodos += bs.reduce((s, p) => s + p.jn, 0);
      for (const p of bs) { nB++; if (p.prof > 0) nPenetra++; maxB = Math.max(maxB, p.prof); }
      for (const p of ms) maxM = Math.max(maxM, p.prof);
      if (bs.length && ms.length && Math.max(...bs.map((p) => p.prof)) > Math.max(...ms.map((p) => p.prof))) frente++;
      const fundo = Math.max(...pontos.map((p) => p.prof));
      const perto04 = bs.filter((p) => fundo - p.prof <= 0.0004);
      if (!perto04.length) continue;
      perto++;
      if (perto04.some((p) => p.jn > 0)) comImpulso++;
      jt += tot;
      jb += perto04.reduce((s, p) => s + p.jn, 0);
    }
  }
  return { perto, comImpulso, frac: jb / jt, fracTodos: jbTodos / jtTodos, nB, nPenetra, frente, maxB, maxM };
}

const pct = (x: number): string => `${(100 * x).toFixed(1)}%`;
const mm = (x: number): string => `${(1000 * x).toFixed(3)} mm`;
console.log(`TICKS ${TICKS}, F ${F} N`);
console.log('| variante | ticks c/ borracha perto | com impulso | Σjn borracha/par (perto) | idem, todos | borracha com prof > 0 | borracha mais funda | metal mais fundo | borracha à frente do metal |');
for (const variante of process.argv.slice(2).length ? process.argv.slice(2) : ['rigido', 'macio']) {
  const r = varrer(variante === 'rigido' ? semMacio(banc.materiais) : bancMacio.materiais);
  console.log(
    `| ${variante} | ${r.perto} | ${r.comImpulso} | ${pct(r.frac)} | ${
      pct(r.fracTodos)
    } | ${r.nPenetra}/${r.nB} | ${mm(r.maxB)} | ${mm(r.maxM)} | ${r.frente} ticks |`
  );
}
