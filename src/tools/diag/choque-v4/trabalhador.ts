// claude---(atributos-v4)
// Filho do medir.ts: node trabalhador.ts <fatia> <fatias> <sementes> <segundos> <chave=valor,...>. Duela a fatia dos pares pelo caminho da batalha ao vivo
// (novaRodada + avancar, Arcade, BB-10, sem golpes nem CPU) e imprime um JSON com UM registro por IMPACTO do par bey × bey.
// Impacto = a definição do arcade-coice.ts (segmentar.ts): começa no 1º tick com impulso normal do par > 0 com o par armado (REARME ticks seguidos sem
// impulso) e acaba quando o par volta a ficar REARME ticks sem impulso; o que a rodada corta no meio sai com `cortado`. Por impacto: a aproximação dos
// centros no 1º tick, com as velocidades de antes do solver (g.antes, como o T1 e o coice; sem elas, as do começo do tick) e as posições do começo do
// tick; as massas; o J do 1º tick e o dos seguintes (Σ jn do par, N·s); os ticks com impulso; o Δv horizontal de cada lado no 1º tick (a M3) e até o
// último tick com impulso.
// Só lê o mundo (m.ultimoPasso, as velocidades): não muda regra nem dado. O 5º argumento sobrepõe chaves do tuning (o medir.ts já recusou as de fora).
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { compilarArcade } from '../../../content/compilar-arcade.ts';
import { DT } from '../../../sim/mundo.ts';
import { avancar, criarContexto, novaRodada } from '../../visao/batalha.ts';
import { COICE_REARME } from '../../../regras/arcade-coice.ts';
import { modeloStatus } from '../../../regras/arcade-status.ts';
import { lerTuning, segmentar } from './segmentar.ts';
import { listarParametros } from '../../../content/parametros.ts';
import { vAproximacao } from '../../../regras/arcade-v4-choque.ts';
import type { Vec3 } from '../../../core/vec3.ts';
import { cruzou, penetracoes, projecaoDoTick, type Rodada } from './seguranca.ts'; // claude---(atributos-v4) a segurança do piso (§3.1b)
import { gDoTick, tomboDoTick } from './abertura-tombo.ts'; // claude---(atributos-v4) a energia do tombo (janela 2)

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
  /** m/s: |Δv| horizontal de cada lado entre antes do 1º tick e o fim do último tick com impulso */
  readonly dva: number; readonly dvb: number;
  /** m/s: |Δv| horizontal de cada lado no 1º tick (antes do solver → fim do tick): a parte do choque, para a M3 */
  readonly dv1a: number; readonly dv1b: number;
  /** a rodada acabou com o impacto aberto */
  readonly cortado: boolean;
  /** o v_ap veio de g.antes (senão, das velocidades do começo do tick) */
  readonly vDeAntes: boolean;
  /** claude---(atributos-v4) num tick do impacto, uma roda passou do centro da outra (seguranca.ts); ausente nos JSON de antes do piso */
  readonly atravessou?: boolean;
  /** claude---(atributos-v4) mm: a projeção do corrigirPosicoes somada nos ticks do impacto (seguranca.ts); ausente antes da métrica da velocidade */
  readonly projecao?: number;
  /** claude---(atributos-v4) a energia de translação horizontal do par no fim do 1º tick ÷ a de antes do solver (o T2: se o p99 passar de ~1,5, prender f·r) */
  readonly eRazao?: number;
  /** claude---(atributos-v4) o tombo do 1º tick (abertura-tombo.ts): θ = |ΔL_h|/|L| (rad) e |L| depois/antes, o maior dos 2 corpos */
  readonly tombo?: number; readonly lRazao?: number;
  /** claude---(atributos-v4) o g do T3 aplicado no 1º tick (fatorEquilibrio × fatorDefesa, preso no gMax), o maior dos 2; 1 sem o equilíbrio. noTeto: o cru
   * passou do gMax (Crivo) */
  readonly g?: number; readonly noTeto?: boolean;
}

const horiz = (a: Vec3, b: Vec3): number => Math.sqrt((a.x - b.x) ** 2 + (a.z - b.z) ** 2);
/** claude---(atributos-v4) 2 × a energia de translação horizontal do par (g·m²/s²; a razão não liga para a escala) */
const energiaH = (vs: readonly Vec3[], ma: number, mb: number): number => ma * (vs[0]!.x ** 2 + vs[0]!.z ** 2) + mb * (vs[1]!.x ** 2 + vs[1]!.z ** 2);

export function medirPar(
  par: number, a: string, b: string, semente: number, segundos: number, sobre: Record<string, number>,
): { impactos: Impacto[]; rodada: Rodada } {
  const dados = medirPar.dados!;
  const d = { ...dados, tuning: { ...dados.tuning, ...sobre } };
  const ctx = criarContexto(d, 'bb10'), r = novaRodada(ctx, a, b, semente * 7919, compilarArcade(d));
  const m = r.mundo, jns: number[] = [], antes: Vec3[][] = [], p0s: Vec3[][] = [], fim: Vec3[][] = [], deAntes: boolean[] = [];
  // g.antes só é reescrito a cada tick com o modelo de status ligado (arcade-contatos.ts:48; o v3 liga); sem ele, pode ser de um tick velho
  const comAntes = modeloStatus(m.arcade) > 0;
  // claude---(atributos-v4) a segurança do piso, por tick: penetração, cruzou, a projeção e o v_ap depois do solver (só nos ticks com impulso)
  const profs: number[] = [], cruz: boolean[] = [], proj: number[] = [], vDepois: number[] = [];
  const L0s: Vec3[][] = [], L1s: Vec3[][] = [], gs: { g: number; noTeto: boolean }[] = [];
  while (!r.resultado && m.tick < segundos / DT) {
    const v0 = m.corpos.map((c) => c.v), p0 = m.corpos.map((c) => c.p);
    L0s.push(m.corpos.map((c) => c.L)); // claude---(atributos-v4) o tombo
    avancar(r, ctx);
    L1s.push(m.corpos.map((c) => c.L)); gs.push(gDoTick(m.arcade, m.estadoArcade.instantaneo.L, L0s[L0s.length - 1]!));
    let jn = 0;
    const up = m.ultimoPasso;
    if (up) for (const p of up.coleta.pares) for (let k = p.inicio; k < p.fim; k++) jn += up.impulsos[k] as number;
    const g = m.estadoArcade.golpes.antes, vale = comAntes && g[0] != null && g[1] != null; // as velocidades de antes do solver deste tick
    jns.push(jn); p0s.push(p0); fim.push(m.corpos.map((c) => c.v)); antes.push(vale ? [g[0]!, g[1]!] : v0); deAntes.push(vale);
    if (up) profs.push(...penetracoes(up.coleta.contatos)); // claude---(atributos-v4)
    const c0 = m.corpos[0]!, c1 = m.corpos[1]!;
    cruz.push(cruzou(c0.p, c1.p, c0.spec.roda.raio, c1.spec.roda.raio)); proj.push(up ? projecaoDoTick(up.coleta.corrigir) : 0);
    if (jn > 0) vDepois.push(vAproximacao(c0.v, c1.v, c0.p, c1.p));
  }
  const [ca, cb] = m.corpos, ma = ca!.spec.massa * 1000, mb = cb!.spec.massa * 1000;
  const saida = segmentar(jns, COICE_REARME).map((s): Impacto => {
    const v = antes[s.inicio]!, p = p0s[s.inicio]!;
    let jResto = 0;
    for (let t = s.inicio + 1; t <= s.ultimo; t++) jResto += jns[t]!;
    return {
      par, semente, t: s.inicio * DT, ma, mb, vAp: vAproximacao(v[0]!, v[1]!, p[0]!, p[1]!), j1: jns[s.inicio]!, jResto, ticks: s.ticks,
      dva: horiz(fim[s.ultimo]![0]!, v[0]!), dvb: horiz(fim[s.ultimo]![1]!, v[1]!),
      dv1a: horiz(fim[s.inicio]![0]!, v[0]!), dv1b: horiz(fim[s.inicio]![1]!, v[1]!), cortado: s.cortado, vDeAntes: deAntes[s.inicio]!,
      atravessou: cruz.slice(s.inicio, s.ultimo + 1).some((x) => x), // claude---(atributos-v4)
      projecao: proj.slice(s.inicio, s.ultimo + 1).reduce((x, y) => x + y, 0),
      eRazao: energiaH(fim[s.inicio]!, ma, mb) / Math.max(1e-12, energiaH(v, ma, mb)), // claude---(atributos-v4) T2
      ...tomboDoTick(L0s[s.inicio]!, L1s[s.inicio]!), ...gs[s.inicio]!, // claude---(atributos-v4) o tombo
    };
  });
  // claude---(atributos-v4) tFim: o fim da rodada (s), ausente se os segundos da medida a cortaram (a A2)
  const tFim = r.resultado ? r.resultado.tick * DT : undefined;
  return { impactos: saida, rodada: { par, semente, profs, vDepois, ringOut: r.resultado?.finalizacao === 'ring-out', tFim } };
}
medirPar.dados = null as Awaited<ReturnType<typeof carregarDadosNode>> | null;

if (process.argv[1]?.endsWith('trabalhador.ts')) {
  const [fatia, fatias, sementes, segundos] = process.argv.slice(2, 6).map(Number) as [number, number, number, number];
  medirPar.dados = await carregarDadosNode();
  const sobre = lerTuning(process.argv[6] ?? '', listarParametros(medirPar.dados).map((p) => p.chave));
  const saida: Impacto[] = [], rodadas: Rodada[] = [];
  let k = 0;
  PARES.forEach(([a, b], par) => {
    for (let s = 1; s <= sementes; s++) {
      if (k++ % fatias !== fatia) continue;
      const x = medirPar(par, s % 2 ? a : b, s % 2 ? b : a, s, segundos, sobre);
      saida.push(...x.impactos); rodadas.push(x.rodada);
    }
  });
  // claude---(atributos-v4) o pico de RAM do filho (MB), para dimensionar os filhos das janelas de medida locais
  process.stdout.write(JSON.stringify({ impactos: saida, rodadas, rssMB: process.resourceUsage().maxRSS / 1024 }));
}
