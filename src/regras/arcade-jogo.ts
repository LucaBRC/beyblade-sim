// claude---(arcade-regras)
// As regras do modo Arcade que agem por tick (contrato em arcade.ts; spec docs/superpowers/specs/2026-10-03-modo-arcade-design.md).
// Sem as regras (null), nada: nenhuma conta, nada no hash. São duas:
// - atração: força horizontal F que puxa cada bey para o outro, aplicada com a gravidade (Δv = F·dt/m). Cai em linha reta
//   a zero abaixo de PERTO (encostados, a física do contato decide sozinha; sem isso a força empurra os dois um contra o
//   outro a cada passo). Só entre beys lançados, ativos e dentro do estádio (quem saiu não é puxado de volta).
// - dano: no tick em que o par bey × bey tem impulso normal jn (N·s, a soma dos pontos depois do solver), cada lado perde
//   giro EXTRA Δω = escala·jn·ATK do outro / DEF próprio · rampa, com teto por sequência de choque (fração do giro de
//   lançamento do corpo). A rampa é o smoothstep de (t − t do 1º choque)/danoRampa: o 1º choque não tira giro extra (o
//   beyblade-arena faz o mesmo contado do lançamento: acervo/planos/inspiracao-arena-duracao-jogo.md §1.1). Aplicado como o
//   custo de giro do comando 'impulso' (comando-impulso.ts): L ← L·(1 − Δω/|giro|). A perda física da batida fica
//   (giroPancada); o extra vem por cima.
// Estado entre ticks (entra no hash com o dano ligado): o tick do 1º choque, o giro de lançamento e o dano da sequência.
import { scale, v } from '../core/vec3.ts';
import type { Corpo } from '../sim/corpo.ts';
import { giro } from '../sim/corpo.ts';
import type { RegrasArcade } from './arcade.ts';
import { fatorMassa } from './arcade-handicap.ts'; // claude---(balanceamento-diag)
import { elastico, equilibrar, novoInstantaneo, type InstantaneoEquilibrio } from './arcade-equilibrio.ts'; // claude---(balanceamento-v3)
import { fatorImpacto } from './arcade-triangulo.ts'; // claude---(triangulo-tipos)
// claude---(triangulo-tipos-2)
import { esfriar, fatorPressao, lentidao, novoEstadoPressao, numerosPressao, registrarChoque, type EstadoPressao } from './arcade-pressao.ts';
import { coiceStatus, marchar, modeloStatus, razaoDano } from './arcade-status.ts'; // claude---(arcade-status)
import { disparosCoice, dispara, numerosCoice } from './arcade-coice.ts'; // claude---(coice-base)
// claude---(controles-manuais)
import { aplicarCoice, fatoresDe, novoEstadoGolpes, numerosGolpes, parcelaAgressor, type EstadoGolpes } from './arcade-golpes.ts';
/** o gancho do giro (ponta e batida por corpo) mora em arcade-contatos.ts; daqui o mundo importa as regras do passo num lugar só */
export { ganchosDeGiro } from './arcade-contatos.ts';
export { imaDoCentro } from './arcade-ima.ts'; // claude---(ima-centro)
export { fotografar } from './arcade-equilibrio.ts'; // claude---(balanceamento-v3)

/** m: abaixo desta distância horizontal entre os centros a atração cai em linha reta até zero (≈ 1 diâmetro de roda: 46 mm) */
export const PERTO = 0.05;

export interface EstadoArcade {
  /** tick do 1º choque bey × bey da rodada; −1 = ainda não houve */
  primeiroChoque: number;
  /** |giro| de lançamento de cada corpo, rad/s (0 = ainda não lançado) */
  readonly lancamento: number[];
  /** dano extra já tirado na sequência de choque em curso, rad/s (0 fora de contato) */
  readonly sequencia: number[];
  /** claude---(controles-manuais) as janelas dos golpes manuais (arcade-golpes.ts); vazio até o 1º golpe */
  readonly golpes: EstadoGolpes;
  /** claude---(teto-primeiro-choque) chaves (i·n + j) dos pares cujo 1º choque já acabou; só enche com `soPrimeiroChoque` */
  readonly choqueFeito: number[];
  /** claude---(balanceamento-v3) v e L de antes do solver, para o equilíbrio (arcade-equilibrio.ts); fora do hash */
  readonly instantaneo: InstantaneoEquilibrio;
  /** claude---(triangulo-tipos-2) a pressão de choques repetidos por corpo (arcade-pressao.ts); entra no hash só com `triangulo.pressao` */
  readonly pressao: EstadoPressao;
}

// claude---(controles-manuais) claude---(teto-primeiro-choque)
export const novoEstadoArcade = (n: number): EstadoArcade => (
  {
    primeiroChoque: -1, lancamento: new Array<number>(n).fill(0), sequencia: new Array<number>(n).fill(0), golpes: novoEstadoGolpes(n), choqueFeito: [],
    instantaneo: novoInstantaneo(n), pressao: novoEstadoPressao(n)
  }
);

/** O estado que entra no hash: só com o dano ligado (sem ele, o estado não muda nada e os hashes ficam os de antes). */
export const numerosEstadoArcade = (r: RegrasArcade, e: EstadoArcade): number[] => {
  // claude---(controles-manuais) vazio sem golpe
  const dano = r.danoEscala === null ? [] : [e.primeiroChoque, ...e.lancamento, ...e.sequencia, ...numerosGolpes(e.golpes)];
  // claude---(teto-primeiro-choque) marcado com −7 (a ordem é a de entrada, determinística)
  const comChoque = r.soPrimeiroChoque && e.choqueFeito.length ? [...dano, -7, ...e.choqueFeito] : dano;
  // claude---(triangulo-tipos-2) vazio sem pressão; claude---(coice-base) o estado dos pares (−22), fora do dano: vazio com todos armados
  return [...comChoque, ...numerosPressao(r, e.pressao), ...numerosCoice(e.golpes.coiceTrava)];
};

/** claude---(teto-primeiro-choque) O 1º choque de um par acaba quando ele sai de `emContato` (o mesmo sinal do fato `choque`):
 * a chave vai para `choqueFeito` e o teto não vale mais nele. `antes` = os pares em contato no passo anterior, `agora` = neste. */
export function fecharPrimeiroChoque(e: EstadoArcade, r: RegrasArcade, antes: ReadonlySet<number>, agora: ReadonlySet<number>): void {
  if (!r.soPrimeiroChoque) return;
  for (const chave of antes) if (!agora.has(chave) && !e.choqueFeito.includes(chave)) e.choqueFeito.push(chave);
}

/** Atração entre os beys ativos (com a gravidade, antes dos contatos). `fora`: corpos que saíram (pós-rodada). */
export function atrair(corpos: readonly Corpo[], r: RegrasArcade, fora: ReadonlyMap<number, number>, dt: number): void {
  marchar(corpos, r, fora, dt); // claude---(arcade-status) a marcha do SPD (mesmo ponto do passo; sem statusModelo, nada)
  const F = r.atracao;
  if (F === null || F === 0) return;
  for (let i = 0; i < corpos.length; i++) {
    for (let j = i + 1; j < corpos.length; j++) {
      const a = corpos[i] as Corpo, b = corpos[j] as Corpo;
      if (!a.ativo || !b.ativo || fora.has(i) || fora.has(j)) continue;
      const dx = b.p.x - a.p.x, dz = b.p.z - a.p.z, d = Math.sqrt(dx * dx + dz * dz);
      if (d === 0) continue;
      const k = (F * (d < PERTO ? d / PERTO : 1) * dt) / d; // impulso por metro de separação
      // claude---(busca-familia) com pesos, cada um vai ao outro com o seu (não é ação e reação: é quem procura a briga); sem eles, a conta de antes
      const ka = r.buscaPorCorpo ? k * (r.buscaPorCorpo[i] ?? 1) : k, kb = r.buscaPorCorpo ? k * (r.buscaPorCorpo[j] ?? 1) : k;
      a.v = v(a.v.x + (ka * dx) / a.spec.massa, a.v.y, a.v.z + (ka * dz) / a.spec.massa);
      b.v = v(b.v.x - (kb * dx) / b.spec.massa, b.v.y, b.v.z - (kb * dz) / b.spec.massa);
    }
  }
}

/** Um par do passo: corpos i < j e o intervalo [inicio, fim) dos pontos dele nos impulsos do solver. */
export interface ParComImpulso { readonly i: number; readonly j: number; readonly inicio: number; readonly fim: number }

/** Dano extra do choque, depois do solver. Sem `danoEscala`, nada. */
export function aplicarDano(
  corpos: readonly Corpo[], r: RegrasArcade, e: EstadoArcade, pares: readonly ParComImpulso[], impulsos: readonly number[], tick: number, dt: number,
): void {
  equilibrar(corpos, r, e.instantaneo, pares, impulsos); elastico(corpos, r, dt); // claude---(balanceamento-v3) sem a regra, nada
  const disp = disparosCoice(r, e.golpes, corpos, pares, impulsos); // claude---(coice-base) null com o ganho base desligado
  // claude---(arcade-status) o recuo dos status vale sem o dano extra
  if (r.danoEscala === null) { if (modeloStatus(r) > 0) recuarSemDano(corpos, r, e.golpes, pares, impulsos, disp); return; }
  corpos.forEach((c, i) => { if (c.ativo && e.lancamento[i] === 0) e.lancamento[i] = Math.abs(giro(c)); });
  const tocou = new Array<boolean>(corpos.length).fill(false);
  esfriar(r, e.pressao, dt); // claude---(triangulo-tipos-2)
  const g = e.golpes, coiceFeito = new Set<number>(); // claude---(controles-manuais)
  for (const p of pares) {
    let jn = 0;
    for (let k = p.inicio; k < p.fim; k++) jn += impulsos[k] as number;
    if (jn <= 0) continue;
    tocou[p.i] = tocou[p.j] = true;
    if (e.primeiroChoque < 0) e.primeiroChoque = tick;
    const gi = fatoresDe(g, p.i, tick), gj = fatoresDe(g, p.j, tick); // claude---(controles-manuais)
    // claude---(arcade-status)
    const st = modeloStatus(r) > 0, atkI = (r.corpos?.[p.i]?.atk ?? 1) * gi.ataque, atkJ = (r.corpos?.[p.j]?.atk ?? 1) * gj.ataque,
    defI = (r.corpos?.[p.i]?.def ?? 1) * gi.defesa, defJ = (r.corpos?.[p.j]?.def ?? 1) * gj.defesa;
    // claude---(arcade-status) o recuo do status por cima do coice do golpe; claude---(coice-base) `ld`: o par dispara o ganho base neste passo
    const ld = dispara(disp, corpos.length, p.i, p.j);
    for (
      const [i, f, rec] of [[p.i, gi, st ? coiceStatus(r, atkJ, defI, ld) : 1], [p.j, gj, st ? coiceStatus(r, atkI, defJ, ld) : 1]] as const
    ) if (!coiceFeito.has(i)) { coiceFeito.add(i); aplicarCoice(g, corpos[i] as Corpo, i, st ? f.coice * rec : f.coice); }
    const rampa = fatorRampa(r.danoRampa, (tick - e.primeiroChoque) * dt);
    if (rampa === 0) continue;
    const base = r.danoEscala * jn * rampa;
    const ai = r.corpos?.[p.i], aj = r.corpos?.[p.j];
    // claude---(controles-manuais) os multiplicadores do golpe entram no ATK e na DEF (1 sem golpe: a mesma conta de antes)
    // claude---(arcade-status) st: a razão do modelo; sem ele, a conta de sempre
    const emJ = st ? base * razaoDano(r, atkI, defJ) : (base * (ai?.atk ?? 1) * gi.ataque) / ((aj?.def ?? 1) * gj.defesa),
    emI = st ? base * razaoDano(r, atkJ, defI) : (base * (aj?.atk ?? 1) * gj.ataque) / ((ai?.def ?? 1) * gi.defesa);
    // claude---(triangulo-tipos) fatorImpacto (1 desligado) // claude---(balanceamento-diag) o handicap de massa (1 desligado)
    tirar(
      corpos[p.j] as Corpo, p.j,
      emJ * fatorMassa(r, corpos[p.j] as Corpo, corpos[p.i] as Corpo) * fatorImpacto(r, g, corpos, p.i, p.j) * fatorPressao(r, e.pressao, p.j), r, e
    );
    // claude---(triangulo-tipos) claude---(triangulo-tipos-2) fatorPressao
    tirar(
      corpos[p.i] as Corpo, p.i,
      emI * fatorMassa(r, corpos[p.i] as Corpo, corpos[p.j] as Corpo) * fatorImpacto(r, g, corpos, p.j, p.i) * fatorPressao(r, e.pressao, p.i), r, e
    );
    // claude---(triangulo-tipos-2) o contato lento/raso tira giro de cada lado pela DEF própria
    const lento = lentidao(r, g, corpos, p.i, p.j), desg = r.triangulo?.desgaste ?? 0;
    if (lento > 0) for (const k of [p.i, p.j]) tirar(corpos[k] as Corpo, k, base * desg * (r.corpos?.[k]?.def ?? 1) * lento, r, e);
    registrarChoque(r, e.pressao, p.i, tick); registrarChoque(r, e.pressao, p.j, tick);
    // a devolução: o que o corpo absorveu (antes da defesa do golpe) volta ao agressor, na proporção em que ele vinha para cima
    // claude---(arcade-status) com o modelo, o absorvido é a ρ recalculada com a DEF sem o golpe (no modelo 2, ρ = 2·ATK/(ATK+DEF) não é
    // linear na DEF: multiplicar por gj.defesa não desfaz a defesa do golpe); sem o modelo, a conta de sempre
    if (gj.devolve > 0) tirar(
      corpos[p.i] as Corpo, p.i, (st ? base * razaoDano(r, atkI, aj?.def ?? 1) : emJ * gj.defesa) * gj.devolve * parcelaAgressor(g, corpos, p.i, p.j), r, e
    );
    if (gi.devolve > 0) tirar(
      corpos[p.j] as Corpo, p.j, (st ? base * razaoDano(r, atkJ, ai?.def ?? 1) : emI * gi.defesa) * gi.devolve * parcelaAgressor(g, corpos, p.j, p.i), r, e
    );
  }
  for (let i = 0; i < corpos.length; i++) {
    if (!tocou[i]) e.sequencia[i] = 0;
    const w = g.janelas[i]; // claude---(controles-manuais) a estocada acaba quando a 1ª sequência de choque termina
    if (w && tocou[i]) w.tocou = true;
    else if (w?.ateContato && w.tocou) g.janelas[i] = null;
  }
}

/** claude---(arcade-status) O recuo dos status sem o dano extra (danoEscala null): ATK e DEF do corpo, sem golpe (sem dano, o validarGolpe
 * recusa golpe). Como em aplicarDano, o 1º par de cada corpo no passo decide o fator. */
function recuarSemDano(
  corpos: readonly Corpo[], r: RegrasArcade, g: EstadoGolpes, pares: readonly ParComImpulso[], impulsos: readonly number[], disp: ReadonlySet<number> | null
): void {
  const feito = new Set<number>();
  for (const p of pares) {
    let jn = 0;
    for (let k = p.inicio; k < p.fim; k++) jn += impulsos[k] as number;
    if (jn <= 0) continue;
    const a = r.corpos?.[p.i], b = r.corpos?.[p.j], ld = dispara(disp, corpos.length, p.i, p.j); // claude---(coice-base)
    for (
      const [i, rec] of [[p.i, coiceStatus(r, b?.atk ?? 1, a?.def ?? 1, ld)], [p.j, coiceStatus(r, a?.atk ?? 1, b?.def ?? 1, ld)]] as const
    ) if (!feito.has(i)) { feito.add(i); aplicarCoice(g, corpos[i] as Corpo, i, rec); }
  }
}

/** smoothstep de t/rampa em [0, 1]; sem rampa (null ou 0), 1. */
export function fatorRampa(rampa: number | null, t: number): number {
  if (rampa === null || rampa === 0) return 1;
  const x = Math.min(1, Math.max(0, t / rampa));
  return x * x * (3 - 2 * x);
}

function tirar(c: Corpo, i: number, dano: number, r: RegrasArcade, e: EstadoArcade): void {
  const teto = r.danoTeto === null ? Infinity : r.danoTeto * (e.lancamento[i] as number) - (e.sequencia[i] as number);
  const d = Math.min(dano, Math.max(0, teto)), w = Math.abs(giro(c));
  if (d <= 0 || w === 0) return;
  c.L = scale(c.L, 1 - Math.min(1, d / w));
  e.sequencia[i] = (e.sequencia[i] as number) + d;
}
