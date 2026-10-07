// claude---(atributos-v4)
// Filho do medir.ts: node trabalhador.ts <fatia> <fatias> <sementes> <segundos> <chave=valor,...>. Duela a fatia dos pares pelo caminho da batalha ao vivo
// (novaRodada + avancar, Arcade, BB-10, sem golpes nem CPU) e imprime um JSON com UM registro por IMPACTO do par bey × bey.
// Impacto = a definição do arcade-coice.ts: começa no 1º tick com impulso normal do par > 0 depois de o par ficar REARME ticks seguidos sem impulso, e
// acaba quando o par volta a ficar REARME ticks sem impulso. Por impacto: a aproximação dos centros e as velocidades de ANTES do 1º tick (o fim do tick
// anterior), as massas, o J do 1º tick e o J dos ticks seguintes (Σ jn do par, N·s), os ticks com impulso e o Δv horizontal de cada lado ao fim.
// Só lê o mundo (m.ultimoPasso, as velocidades): não muda regra nem dado. O 5º argumento sobrepõe chaves do tuning só nesta medida.
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { compilarArcade } from '../../../content/compilar-arcade.ts';
import { DT } from '../../../sim/mundo.ts';
import { avancar, criarContexto, novaRodada } from '../../visao/batalha.ts';
import { COICE_REARME } from '../../../regras/arcade-coice.ts';
import { vAproximacao } from '../../../regras/arcade-v4-choque.ts';
import type { Vec3 } from '../../../core/vec3.ts';

/** os pares do diagnóstico do §1.1 da spec (massas diferentes; ataque, defesa, stamina, borracha) */
export const PARES: readonly (readonly [string, string])[] = [
  ['storm-pegasus-105rf', 'rock-leone-145wb'], ['flame-libra-t125es', 'blitz-striker-100rsf'],
  ['dark-wolf-df145fs', 'phantom-orion-b-d'], ['l-drago-destroy-f-s', 'fang-leone-130w2d'],
];

export interface Impacto {
  readonly par: number; readonly semente: number; readonly t: number;
  /** g */
  readonly ma: number; readonly mb: number;
  /** m/s, antes do 1º tick (> 0 = se aproximando) */
  readonly vAp: number;
  /** N·s: o 1º tick e a soma dos seguintes */
  readonly j1: number; readonly jResto: number;
  readonly ticks: number;
  /** m/s: |Δv| horizontal de cada lado entre antes do 1º tick e o fim do impacto */
  readonly dva: number; readonly dvb: number;
}

const horiz = (a: Vec3, b: Vec3): number => Math.sqrt((a.x - b.x) ** 2 + (a.z - b.z) ** 2);

export function medirPar(par: number, a: string, b: string, semente: number, segundos: number, sobre: Record<string, number>): Impacto[] {
  const dados = medirPar.dados!;
  const d = { ...dados, tuning: { ...dados.tuning, ...sobre } };
  const ctx = criarContexto(d, 'bb10'), r = novaRodada(ctx, a, b, semente * 7919, compilarArcade(d));
  const m = r.mundo, saida: Impacto[] = [];
  let sem = COICE_REARME, aberto: { t: number; vAp: number; v0: Vec3[]; j1: number; jResto: number; ticks: number } | null = null;
  while (!r.resultado && m.tick < segundos / DT) {
    const v0 = m.corpos.map((c) => c.v), p0 = m.corpos.map((c) => c.p);
    avancar(r, ctx);
    let jn = 0;
    const up = m.ultimoPasso;
    if (up) for (const p of up.coleta.pares) for (let k = p.inicio; k < p.fim; k++) jn += up.impulsos[k] as number;
    if (jn > 0) {
      if (!aberto && sem >= COICE_REARME) {
        aberto = { t: (m.tick - 1) * DT, vAp: vAproximacao(v0[0]!, v0[1]!, p0[0]!, p0[1]!), v0, j1: jn, jResto: 0, ticks: 1 };
      } else if (aberto) { aberto.jResto += jn; aberto.ticks++; }
      sem = 0;
    } else if (++sem >= COICE_REARME && aberto) {
      const [ca, cb] = m.corpos;
      saida.push({
        par, semente, t: aberto.t, ma: ca!.spec.massa * 1000, mb: cb!.spec.massa * 1000, vAp: aberto.vAp, j1: aberto.j1, jResto: aberto.jResto,
        ticks: aberto.ticks, dva: horiz(ca!.v, aberto.v0[0]!), dvb: horiz(cb!.v, aberto.v0[1]!),
      });
      aberto = null;
    }
  }
  return saida;
}
medirPar.dados = null as Awaited<ReturnType<typeof carregarDadosNode>> | null;

if (process.argv[1]?.endsWith('trabalhador.ts')) {
  const [fatia, fatias, sementes, segundos] = process.argv.slice(2, 6).map(Number) as [number, number, number, number];
  const sobre = Object.fromEntries((process.argv[6] ?? '').split(',').filter(Boolean).map((kv) => [kv.split('=')[0]!, Number(kv.split('=')[1])]));
  medirPar.dados = await carregarDadosNode();
  const saida: Impacto[] = [];
  let k = 0;
  PARES.forEach(([a, b], par) => {
    for (let s = 1; s <= sementes; s++) if (k++ % fatias === fatia) saida.push(...medirPar(par, s % 2 ? a : b, s % 2 ? b : a, s, segundos, sobre));
  });
  process.stdout.write(JSON.stringify(saida));
}
