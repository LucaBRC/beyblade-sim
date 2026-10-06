// claude---(wd-crista)
// Visão geral do duelo da semente do dono pelo caminho da batalha (novaRodada + avancar): série dos dois corpos e
// os instantes em que o bey 0 (Beat Lynx WD) sobe do chão. uso: node visao-geral.ts [--fisica] [--semente N] [--a id] [--b id] [--estadio id] [--passo 0.1]
// [--ate 6]
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { compilarArcade } from '../../../content/compilar-arcade.ts';
import { avancar, criarContexto, novaRodada } from '../../visao/batalha.ts';
import { ARCADE_NEUTRO } from '../../../content/compilar-arcade.ts';
import { DT, inclinacao } from '../../../sim/mundo.ts';
import { giro } from '../../../sim/corpo.ts';
import type { Corpo } from '../../../sim/corpo.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';

const args = process.argv.slice(2);
const opc = (n: string, p: string): string => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1]! : p; };
const semente = Number(opc('semente', '543457')), a = opc('a', 'beat-lynx-th170wd'), b = opc('b', 'big-bang-pegasis-f-d');
const estadio = opc('estadio', 'bb10'), passoS = Number(opc('passo', '0.1')), ate = Number(opc('ate', '6'));
const dados = await carregarDadosNode();
const ctx = criarContexto(dados, estadio);
const r = novaRodada(ctx, a, b, semente, args.includes('--fisica') ? ARCADE_NEUTRO : compilarArcade(dados));
const f = (x: number, d = 2) => x.toFixed(d);
const fundo = (c: Corpo) => c.p.y - ctx.chao.altura(c.p.x, c.p.z);
console.log(`${rotulo(carimbar())} ${a} × ${b} @${estadio} semente ${semente} ${args.includes('--fisica') ? 'FÍSICA PURA' : 'ARCADE'}`);
console.log('t(s) | por corpo: r(mm) y(mm) altCM(mm) |v|h vy incl° rpm');
const cada = Math.round(passoS / DT);
while (r.mundo.tick < ate / DT && !r.resultado) {
  avancar(r, ctx);
  for (const x of r.ultimos) if (x.tipo === 'choque' || x.tipo === 'saiu' || x.tipo === 'parou') console.log(
    `  t=${f(x.tick * DT, 4)} tick ${x.tick} ${x.tipo} ${JSON.stringify(x, (k, v) => (k === 'materiais' ? undefined : v))}`
  );
  if (r.mundo.tick % cada) continue;
  const col = r.mundo.corpos.map(
    (c) => `${
      f(Math.hypot(c.p.x, c.p.z) * 1000, 0)
    } ${f(c.p.y * 1000, 1)} ${f(fundo(c) * 1000, 1)} ${f(Math.hypot(c.v.x, c.v.z), 2)} ${f(c.v.y, 2)} ${
      f((inclinacao(c) * 180) / Math.PI, 1)
    } ${f((giro(c) * 60) / (2 * Math.PI), 0)}`
  );
  console.log(`${f(r.mundo.tick * DT, 2)} | ${col.join(' | ')}`);
}
console.log(`fim: ${r.resultado ? JSON.stringify(r.resultado) : 'sem resultado'} tick ${r.mundo.tick}`);
