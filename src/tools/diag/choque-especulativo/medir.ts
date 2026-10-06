// claude---(choque-especulativo)
// Revisão total F1: o 1º choque bey × bey converge em dt? Para cada frequência × variante (quique especulativo de hoje ×
// fisica.choqueSemQuiqueEspeculativo), o duelo da bancada (BB-10) por semente: a perda de giro do atacante (lado 0) e do alvo
// 20 ms depois do 1º choque, o Δv do alvo e a taxa de ring-out até 3 s. Mais a conferência do solo: com a opção ligada, o
// hash de um bey sozinho por 20 s é o mesmo (a opção só mexe no par bey × bey).
//   node src/tools/diag/choque-especulativo/medir.ts [--sementes 12] [--hz 2000,4000,8000,16000] [--a storm-pegasus-105rf] [--b rock-leone-145wb]
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { criarBancada, comandosDeLancamento, rodarSolo } from '../../bancada/duelo.ts';
import { criarMundo, enfileirar, passo, hashMundo } from '../../../sim/mundo.ts';
import { eixo } from '../../../sim/corpo.ts';
import type { Corpo } from '../../../sim/corpo.ts';
import { dot } from '../../../core/vec3.ts';
import type { Dados } from '../../../content/carregar.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';

const args = process.argv.slice(2);
const op = (n: string, p: string) => { const i = args.indexOf(`--${n}`); return i >= 0 ? (args[i + 1] as string) : p; };
const nSem = Number(op('sementes', '12')), hz = op('hz', '2000,4000,8000,16000').split(',').map(Number);
const A = op('a', 'storm-pegasus-105rf'), B = op('b', 'rock-leone-145wb');
const CHAVE = 'fisica.choqueSemQuiqueEspeculativo';
const base = await carregarDadosNode();
const GEO = 'fisica.choqueFechamentoGeometrico'; // claude---(choque-geometrico)
const comOpcao = (v: number, g = 0): Dados => ({ ...base, tuning: { ...base.tuning, [CHAVE]: v, [GEO]: g } });
const giro = (c: Corpo) => Math.abs(dot(c.L, eixo(c))) / c.spec.I3;
const mediana = (x: number[]) => { const s = [...x].sort((p, q) => p - q); return s.length ? (s[(s.length - 1) >> 1]! + s[s.length >> 1]!) / 2 : NaN; };
const pct = (x: number) => `${(100 * x).toFixed(1)}%`;

function duelo(dados: Dados, f: number, s: number) {
  const banc = criarBancada(dados), specs = [banc.spec(A), banc.spec(B)] as const;
  const m = criarMundo({ chao: banc.chao, beys: specs, semente: s, materiais: banc.materiais, arena: banc.arena, dt: 1 / f });
  for (const c of comandosDeLancamento(banc, specs, s)) enfileirar(m, c);
  let t0 = -1, ga = 0, gb = 0, vb = { x: 0, z: 0 }, saiu = false;
  let antes = { ga: 0, gb: 0, vb: { x: 0, z: 0 } }; // o estado do tick anterior ao 1º choque (o fato sai depois do impulso)
  while (m.tick / f < 3) {
    { const [a0, b0] = m.corpos as [Corpo, Corpo]; antes = { ga: giro(a0), gb: giro(b0), vb: { x: b0.v.x, z: b0.v.z } }; }
    const fatos = passo(m);
    const [a, b] = m.corpos as [Corpo, Corpo];
    if (t0 < 0 && fatos.some((x) => x.tipo === 'choque')) { t0 = m.tick; ({ ga, gb, vb } = antes); }
    if (t0 >= 0 && m.tick === t0 + Math.round(0.02 * f)) {
      const r = { pa: 1 - giro(a) / ga, pb: 1 - giro(b) / gb, dv: Math.hypot(b.v.x - vb.x, b.v.z - vb.z) };
      while (m.tick / f < 3 && a.ativo && b.ativo) passo(m);
      saiu = !a.ativo || !b.ativo;
      return { ...r, saiu };
    }
    if (!a.ativo || !b.ativo) break;
  }
  return null;
}

console.log(rotulo(carimbar()), `${A} × ${B}, BB-10, ${nSem} sementes; perda de giro 20 ms depois do 1º choque (mediana)`);
console.log('\nHz | variante | perda atacante | perda alvo | Δv alvo (m/s) | ring-out em 3 s | n');
const VARIANTES = [['hoje', 0, 0], ['sem quique', 1, 0], ['geométrico', 0, 1], ['geométrico + sem quique', 1, 1]] as const; // claude---(choque-geometrico)
for (const f of hz) for (const [nome, v, g] of VARIANTES) {
  const r = Array.from({ length: nSem }, (_, i) => duelo(comOpcao(v, g), f, i + 1)).filter((x) => x !== null);
  console.log(
    `${f} | ${nome} | ${pct(mediana(r.map((x) => x.pa)))} | ${pct(mediana(r.map((x) => x.pb)))} | ${
      mediana(r.map((x) => x.dv)).toFixed(2)
    } | ${r.filter((x) => x.saiu).length}/${r.length} | ${r.length}`
  );
}

// solo: a opção não pode mudar nada sem outro bey
const solo = (v: number) => {
  const r = rodarSolo(criarBancada(comOpcao(v)), A, 1, { tetoSegundos: 20 });
  return `${r.ticks} ${hashMundo(r.mundo)}`;
};
const [s0, s1] = [solo(0), solo(1)];
const s2 = (() => { const r = rodarSolo(criarBancada(comOpcao(1, 1)), A, 1, { tetoSegundos: 20 }); return `${r.ticks} ${hashMundo(r.mundo)}`; })();
console.log(`\nsolo ${A} 20 s: desligada ${s0} · ligada ${s1} · geométrico ${s2} → ${s0 === s1 && s0 === s2 ? 'IGUAL' : 'DIFERENTE'}`);
