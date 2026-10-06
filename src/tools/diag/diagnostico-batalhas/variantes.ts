// claude---(diagnostico-batalhas)
// As variantes do diagnóstico: o que a tela roda e cada solução candidata, todas SÓ EM MEMÓRIA (cópia da bancada,
// chão embrulhado, lançamento ajustado, velocidade mexida antes do passo). Nada aqui muda src/sim, src/content ou data/.
// A normal limitada ao radial (física) não é variante daqui: é o gancho de carregamento (gancho-normal.ts, DIAG_PHI).
import type { Dados } from '../../../content/carregar.ts';
import { compilarArcade, comArcade } from '../../../content/compilar-arcade.ts';
import type { RegrasArcade } from '../../../regras/arcade.ts';
import type { BeySpec } from '../../../sim/bey-spec.ts';
import type { Chao, AmostraChao } from '../../../sim/chao.ts';
import type { LaunchParams } from '../../../sim/comandos.ts';
import type { TabelaMateriais } from '../../../sim/materiais.ts';
import type { Mundo } from '../../../sim/mundo.ts';
import { enfileirar } from '../../../sim/mundo.ts';
import { giro } from '../../../sim/corpo.ts';
import type { Bancada } from '../../bancada/duelo.ts';

export interface Ajuste {
  readonly regras: Partial<RegrasArcade>;
  readonly spec: (s: BeySpec) => BeySpec;
  readonly banc: (b: Bancada) => Bancada;
  /** mexe no estado antes de cada passo (a regra arcade de atração ao centro) */
  readonly antes?: (m: Mundo) => void;
  readonly lancar?: (p: LaunchParams) => LaunchParams;
}

/** Tigela: o centro desce H num paraboloide até o raio R (o platô do BB-10 vira declive de 2H/R na borda dele). */
export function comTigela(chao: Chao, H: number, R: number): Chao {
  const d = (x: number, z: number): number => { const r2 = x * x + z * z; return r2 >= R * R ? 0 : -H * (1 - r2 / (R * R)); };
  const g = (x: number, z: number): [number, number] => (x * x + z * z >= R * R ? [0, 0] : [(2 * H * x) / (R * R), (2 * H * z) / (R * R)]);
  const normal = (x: number, z: number) => {
    const n = chao.normal(x, z), [gx, gz] = g(x, z);
    const hx = -n.x / n.y + gx, hz = -n.z / n.y + gz, s = Math.sqrt(hx * hx + 1 + hz * hz);
    return { x: -hx / s, y: 1 / s, z: -hz / s };
  };
  return {
    altura: (x, z) => chao.altura(x, z) + d(x, z),
    normal,
    alturaENormal: (x: number, z: number, o: AmostraChao) => {
      const n = normal(x, z); o.altura = chao.altura(x, z) + d(x, z); o.nx = n.x; o.ny = n.y; o.nz = n.z;
    },
  };
}

/** Atração ao centro (regra arcade candidata): a = −k·r na horizontal, só para quem gira e toca o chão. */
const centro = (k: number) => (m: Mundo): void => {
  for (const c of m.corpos) if (c.ativo && c.contato) c.v = { x: c.v.x - k * c.p.x * m.dt, y: c.v.y, z: c.v.z - k * c.p.z * m.dt };
};

/** Centro com perda de órbita: além de −k·r, −c·v na horizontal (o papel do atrito da ponta, que no real mata a órbita
 * e junta os dois no meio; só −k·r faz órbita, não encontro). */
const centroAmortecido = (k: number, c: number) => (m: Mundo): void => {
  for (const b of m.corpos) if (b.ativo && b.contato) b.v = { x: b.v.x - (k * b.p.x + c * b.v.x) * m.dt, y: b.v.y, z: b.v.z - (k * b.p.z + c * b.v.z) * m.dt };
};

/** Busca: cada bey acelera a0 (m/s²) rumo ao outro, na horizontal, enquanto os dois giram e tocam o chão (o "faro" dos
 * jogos de Beyblade). Some de perto (< 5 cm), para não empurrar um contra o outro durante o choque. */
const busca = (a0: number) => (m: Mundo): void => {
  const [p, q] = m.corpos;
  if (!p || !q || !p.ativo || !q.ativo) return;
  const dx = q.p.x - p.p.x, dz = q.p.z - p.p.z, d = Math.hypot(dx, dz);
  if (d < 0.05) return;
  const ux = (dx / d) * a0 * m.dt, uz = (dz / d) * a0 * m.dt;
  if (p.contato) p.v = { x: p.v.x + ux, y: p.v.y, z: p.v.z + uz };
  if (q.contato) q.v = { x: q.v.x - ux, y: q.v.y, z: q.v.z - uz };
};

/** Especial (spec §5, pelo comando `impulso` que o sim já tem): uma vez por rodada, o bey que está ATRÁS no giro por
 * mais de 10% e a menos de 8 cm do outro dispara Δv de 1 m/s rumo a ele, pagando 10% do giro. Política de CPU simples. */
const usados = new WeakMap<Mundo, boolean[]>();
const especial = (m: Mundo): void => {
  const [p, q] = m.corpos;
  if (!p || !q || !p.ativo || !q.ativo) return;
  const u = usados.get(m) ?? [false, false];
  usados.set(m, u);
  const d = Math.hypot(q.p.x - p.p.x, q.p.z - p.p.z), gp = Math.abs(giro(p)), gq = Math.abs(giro(q));
  if (d > 0.08 || d < 1e-6) return;
  [[0, p, q, gp, gq], [1, q, p, gq, gp]].forEach(([i, a, b, ga, gb]) => {
    const k = i as number, A = a as typeof p, B = b as typeof p;
    if (u[k] || (ga as number) > 0.9 * (gb as number)) return;
    u[k] = true;
    const J = A.spec.massa / d;
    enfileirar(m, { tick: m.tick, tipo: 'impulso', corpo: k, impulso: { x: (B.p.x - A.p.x) * J, y: 0, z: (B.p.z - A.p.z) * J }, custoGiro: 0.1 });
  });
};

/** Mira: gira a direção do lançamento `graus` para dentro (rumo ao centro), com a velocidade `vel`. */
const mira = (graus: number, vel: number) => (p: LaunchParams): LaunchParams => {
  const dx = Math.cos(p.direcao), dz = Math.sin(p.direcao), r = Math.hypot(p.x, p.z) || 1;
  const a = (graus * Math.PI) / 180, nx = dx * Math.cos(a) - (p.x / r) * Math.sin(a), nz = dz * Math.cos(a) - (p.z / r) * Math.sin(a);
  return { ...p, direcao: Math.atan2(nz, nx), velocidade: vel };
};

const atritoBeys = (f: number) => (b: Bancada): Bancada => ({
  ...b, materiais: Object.fromEntries(Object.entries(b.materiais).map(([k, p]) => [k, { ...p, atrito: p.atrito * f }])) as unknown as TabelaMateriais,
});

export function ajuste(dados: Dados, nome: string): Ajuste {
  const arc = compilarArcade(dados);
  const pura: Ajuste = { regras: {}, spec: (s) => s, banc: (b) => b };
  const bat: Ajuste = { regras: arc.regras, spec: (s) => comArcade(s, arc), banc: (b) => b };
  const tigela = (b: Bancada): Bancada => ({ ...b, chao: comTigela(b.chao, 0.005, 0.1) });
  const tabela: Record<string, Ajuste> = {
    pura, batalha: bat, f75: { ...pura, regras: { forcaChoque: 75 } },
    // física (sobre a pura); a normal limitada vem do gancho, com o nome 'pura' e DIAG_PHI
    'mu-metade': { ...pura, banc: atritoBeys(0.5) },
    'pura+tigela': { ...pura, banc: tigela },
    // camada de jogo (sobre a batalha)
    'bat+tigela': { ...bat, banc: tigela },
    'bat+centro': { ...bat, antes: centro(6) },
    'bat+mira': { ...bat, lancar: mira(30, 0.8) },
    'bat+centro-amort': { ...bat, antes: centroAmortecido(6, 0.8) },
    'bat+busca': { ...bat, antes: busca(0.6) },
    'bat+f50+busca': { ...bat, regras: { ...arc.regras, forcaChoque: 50 }, antes: busca(0.6) },
    'bat+busca+especial': { ...bat, antes: (m) => { busca(0.6)(m); especial(m); } },
    'pura+tigela+busca': { ...pura, banc: tigela, antes: busca(0.6) },
  };
  const a = tabela[nome];
  if (!a) throw new Error(`variante '${nome}': ${Object.keys(tabela).join(', ')}`);
  return a;
}
