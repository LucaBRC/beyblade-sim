// claude---(diag-saida)
// Rastro tick a tick de um mundo do sim, com a sombra do laço de impulsos (sombra-impulsos.ts) rodando
// antes de cada passo sobre cópias dos corpos. Cada tick confere v e L da sombra contra o passo real
// (bit a bit): se divergir, os números da sombra não valem e o rastro conta o tick em `divergencias`.

import { v, sub, dot, norm } from '../../../core/vec3.ts';
import type { Vec3 } from '../../../core/vec3.ts';
import type { Arena } from '../../../sim/arena.ts';
import type { BeySpec, Material } from '../../../sim/bey-spec.ts';
import type { Chao } from '../../../sim/chao.ts';
import type { Comando, Fato } from '../../../sim/comandos.ts';
import { aplicarArrasto, contatoDaPonta, contatoDoContorno } from '../../../sim/contato-chao.ts';
import { contatoRodaChao } from '../../../sim/contato-roda-chao.ts';
import { contatoEntreBeys } from '../../../sim/contato-beys.ts';
import type { Corpo } from '../../../sim/corpo.ts';
import { eixo, giro, omega } from '../../../sim/corpo.ts';
import type { ContatoImpulso } from '../../../sim/impulsos.ts';
import type { TabelaMateriais } from '../../../sim/materiais.ts';
import { parDe } from '../../../sim/materiais.ts';
import { criarMundo, enfileirar, passo, DT, GRAVIDADE } from '../../../sim/mundo.ts';
import type { Mundo } from '../../../sim/mundo.ts';
import { resolverComRegistro } from './sombra-impulsos.ts';
import type { RegistroImpulso } from './sombra-impulsos.ts';

export type Par = 'ponta' | 'roda' | 'bey';

export interface ResumoContato extends Omit<RegistroImpulso, 'k'> {
  readonly par: Par;
  /** corpo a (o do contato) e b (−1 = estádio) */
  readonly a: number;
  readonly b: number;
  readonly material: Material | null;
  readonly normal: Vec3;
  readonly ponto: Vec3;
  readonly profundidade: number;
  /** ângulo entre a normal usada e a do gradiente da própria altura (diferença finita de ±0,05 mm), graus */
  readonly erroNormal: number;
  /** o mesmo, mas com a normal da grade no ponto (chao.normal), sem a projeção da roda nem o centro da ponta, graus */
  readonly erroGrade: number;
  /** altura do chão no ponto de aplicação menos a altura do ponto, m (> 0: o ponto está enterrado) */
  readonly folgaVertical: number;
}

export interface EstadoCorpo {
  readonly ativo: boolean;
  readonly p: Vec3; readonly v: Vec3;
  /** velocidade radial, tangencial (+ = atan2(z, x) crescendo) e vertical, m/s */
  readonly vr: number; readonly vt: number; readonly vy: number;
  /** ω em torno do eixo, rad/s; |ω| total */
  readonly giro: number; readonly omega: number;
  /** inclinação do eixo com a vertical e com a normal do chão sob a ponta, rad */
  readonly incl: number; readonly inclNormal: number;
  /** energia de translação, de rotação e potencial (m·g·y), J */
  readonly Et: number; readonly Er: number; readonly Ep: number;
}

export interface Tick {
  readonly tick: number;
  readonly corpos: readonly EstadoCorpo[];
  readonly contatos: readonly ResumoContato[];
  /** energia cinética posta pelo laço de impulsos no tick (todos os corpos), J */
  readonly dE: number;
  readonly fatos: readonly Fato[];
}

export interface Rastro {
  readonly ticks: Tick[];
  readonly fim: Fato | null;
  /** ticks em que a sombra não bateu com o passo real */
  readonly divergencias: number;
  readonly mundo: Mundo;
}

const gradNormal = (chao: Chao, x: number, z: number): Vec3 => {
  const d = 0.00005;
  return norm(v(-(chao.altura(x + d, z) - chao.altura(x - d, z)) / (2 * d), 1, -(chao.altura(x, z + d) - chao.altura(x, z - d)) / (2 * d)));
};

export function estadoDe(c: Corpo, chao: Chao): EstadoCorpo {
  const r = Math.hypot(c.p.x, c.p.z) || 1;
  const u = eixo(c), w = omega(c);
  const pc = sub(c.p, { x: u.x * c.spec.l, y: u.y * c.spec.l, z: u.z * c.spec.l });
  const n = chao.normal(pc.x, pc.z);
  const ang = (x: number) => Math.acos(Math.max(-1, Math.min(1, x)));
  return {
    ativo: c.ativo, p: c.p, v: c.v,
    vr: (c.v.x * c.p.x + c.v.z * c.p.z) / r, vt: (-c.v.x * c.p.z + c.v.z * c.p.x) / r, vy: c.v.y,
    giro: giro(c), omega: Math.sqrt(dot(w, w)), incl: ang(u.y), inclNormal: ang(dot(u, n)),
    Et: 0.5 * c.spec.massa * dot(c.v, c.v), Er: 0.5 * dot(w, c.L), Ep: c.spec.massa * GRAVIDADE * c.p.y,
  };
}

export interface OpcoesRastro {
  readonly chao: Chao; readonly arena: Arena; readonly materiais: TabelaMateriais;
  readonly specs: readonly BeySpec[]; readonly comandos: readonly Comando[]; readonly semente: number;
  readonly tetoSegundos: number;
  /** para quando um bey sai ou para (padrão true) */
  readonly pararNoFim?: boolean;
}

/** Contatos do tick, na ordem do mundo.ts, sobre os corpos dados (cópias). */
function contatosDoTick(cs: Corpo[], o: OpcoesRastro): { k: ContatoImpulso; par: Par; a: number; b: number; material: Material | null }[] {
  const lista: { k: ContatoImpulso; par: Par; a: number; b: number; material: Material | null }[] = [];
  cs.forEach((c, i) => {
    if (!c.ativo) return;
    const ponta = contatoDaPonta(c, o.chao);
    if (ponta) lista.push({ k: ponta, par: 'ponta', a: i, b: -1, material: null });
    const roda = contatoRodaChao(c, o.chao);
    if (roda) lista.push(
      {
        k: contatoDoContorno(c, roda, o.arena.contato[roda.material] ?? parDe(o.materiais, roda.material, 'plastico')), par: 'roda', a: i, b: -1,
        material: roda.material
      }
    );
  });
  for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) {
    const a = cs[i] as Corpo, b = cs[j] as Corpo;
    if (!a.ativo || !b.ativo) continue;
    const k = contatoEntreBeys(a, b, o.materiais, DT);
    if (k) lista.push({ k: k.contato, par: 'bey', a: i, b: j, material: null });
  }
  return lista;
}

const angulo = (a: Vec3, b: Vec3) => (Math.acos(Math.max(-1, Math.min(1, dot(a, b)))) * 180) / Math.PI;
const iguais = (a: Vec3, b: Vec3) => a.x === b.x && a.y === b.y && a.z === b.z;

export function rastrear(o: OpcoesRastro): Rastro {
  const m = criarMundo({ chao: o.chao, beys: o.specs, semente: o.semente, materiais: o.materiais, arena: o.arena });
  for (const c of o.comandos) enfileirar(m, c);
  const ticks: Tick[] = [];
  let divergencias = 0, fim: Fato | null = null;
  while (m.tick < o.tetoSegundos / DT) {
    const comComando = m.fila.some((c) => c.tick === m.tick);
    const copias = m.corpos.map((c) => ({ ...c }));
    for (const c of copias) if (c.ativo) c.v = v(c.v.x, c.v.y - GRAVIDADE * DT, c.v.z);
    const lista = comComando ? [] : contatosDoTick(copias, o);
    const ec0 = copias.reduce((s, c) => s + (c.ativo ? estadoDe(c, o.chao).Et + estadoDe(c, o.chao).Er : 0), 0);
    const regs = resolverComRegistro(lista.map((x) => x.k), DT);
    const ec1 = copias.reduce((s, c) => s + (c.ativo ? estadoDe(c, o.chao).Et + estadoDe(c, o.chao).Er : 0), 0);
    const fatos = passo(m);
    if (!comComando) {
      copias.forEach((c, i) => {
        if (!c.ativo) return;
        aplicarArrasto(c, DT);
        const real = m.corpos[i] as Corpo;
        if (!iguais(c.v, real.v) || !iguais(c.L, real.L)) divergencias++;
      });
    }
    const contatos = regs.map((r, i): ResumoContato => {
      const x = lista[i]!;
      const { k, ...resto } = r;
      const fd = x.b === -1 ? gradNormal(o.chao, k.ponto.x, k.ponto.z) : k.normal;
      return {
        ...resto, par: x.par, a: x.a, b: x.b, material: x.material, normal: k.normal, ponto: k.ponto, profundidade: k.profundidade,
        erroNormal: angulo(fd, k.normal),
        erroGrade: x.b === -1 ? angulo(fd, o.chao.normal(k.ponto.x, k.ponto.z)) : 0,
        folgaVertical: x.b === -1 ? o.chao.altura(k.ponto.x, k.ponto.z) - k.ponto.y : 0,
      };
    });
    ticks.push({ tick: m.tick - 1, corpos: m.corpos.map((c) => estadoDe(c, o.chao)), contatos, dE: ec1 - ec0, fatos });
    fim = fatos.find((f) => f.tipo === 'saiu' || f.tipo === 'parou') ?? null;
    if (fim && o.pararNoFim !== false) break;
  }
  return { ticks, fim, divergencias, mundo: m };
}
