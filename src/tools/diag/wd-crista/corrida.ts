// claude---(wd-crista)
// Corridas curtas do bey 0 para comparar cenários (ponta, raio, com e sem crista, contato exato). Duelo = o caminho da batalha
// (novaRodada + avancar); solo = o lançamento da bancada (rodarSolo) com um corpo só. Mede, no corpo 0: saltos (episódios com o CM
// a mais de ALTO m do chão sob ele), a altura máxima, a energia que o CONTATO COM O CHÃO injeta (Σ ΔE⁺ por tick, E = cinética + m·g·y,
// só em ticks sem bey × bey: contra um chão parado a conta devia dar ~0) e o maior Δv vertical num tick. Só leitura.
import type { Dados } from '../../../content/carregar.ts';
import { compilarArcade, ARCADE_NEUTRO } from '../../../content/compilar-arcade.ts';
import { compilarBey } from '../../../content/compilar-bey.ts';
import { avancar, criarContexto, novaRodada } from '../../visao/batalha.ts';
import type { Contexto } from '../../visao/batalha.ts';
import { lancamento, perturbar } from '../../bancada/lancamentos.ts';
import { criarPrng } from '../../../core/prng.ts';
import { enfileirar, passo, DT, GRAVIDADE } from '../../../sim/mundo.ts';
import { criarMundoDeJogo } from '../../../regras/mundo.ts'; // claude---(a2-ganchos)
import { energiaCinetica } from '../../../sim/corpo.ts';
import type { Corpo } from '../../../sim/corpo.ts';
import type { Mundo } from '../../../sim/mundo.ts';

export const ALTO = 0.036; // m: CM mais de 36 mm acima do chão (em repouso fica a ~22 mm; a queda do lançamento começa a 32 mm) = no ar

export interface Cenario {
  readonly dados: Dados; readonly a: string; readonly b?: string; readonly semente: number; readonly fisica: boolean; readonly ate: number;
  readonly estadio?: string; readonly semCrista?: boolean;
  /** troca só o raio da bola do bey 0 (m), mantendo l, μ, raioGiro e massa */
  readonly raio?: number;
}
export interface Medida { saltos: number; alturaMax: number; injecao: number; maiorDvy: number; vyMax: number; ticks: number; primeiro: number | null }

export function semCrista(d: Dados, estadio = 'bb10'): Dados {
  return { ...d, estadios: new Map([...d.estadios, [estadio, { ...d.estadios.get(estadio)!, crista: undefined }]]) };
}

const energia = (c: Corpo): number => energiaCinetica(c) + c.spec.massa * GRAVIDADE * c.p.y;

/** passa o corpo 0 por `aoTick(antes)` a cada passo e devolve as medidas */
function medir(c: Corpo, ctx: Contexto, avanca: () => boolean, ate: number): Medida {
  const m: Medida = { saltos: 0, alturaMax: 0, injecao: 0, maiorDvy: 0, vyMax: 0, ticks: 0, primeiro: null };
  let no = true; // o bey nasce no ar (queda do lançamento): o primeiro pouso zera
  for (let t = 1; t < ate / DT; t++) {
    const e0 = energia(c), vy0 = c.v.y;
    const bb = avanca();
    m.ticks++;
    const alt = c.p.y - ctx.chao.altura(c.p.x, c.p.z);
    if (!no && alt > ALTO) { no = true; m.saltos++; if (m.primeiro === null) m.primeiro = m.ticks - 1; } else if (no && alt < ALTO - 0.002) no = false;
    m.alturaMax = Math.max(m.alturaMax, alt * 1000);
    m.vyMax = Math.max(m.vyMax, c.v.y);
    if (!bb && t > 2) { m.injecao += Math.max(0, energia(c) - e0) * 1000; m.maiorDvy = Math.max(m.maiorDvy, c.v.y - vy0 + GRAVIDADE * DT); }
    if (!c.ativo || Math.hypot(c.p.x, c.p.z) > 0.19) break; // parou ou saiu do estádio
  }
  return m;
}

function contextoDe(s: Cenario): Contexto { return criarContexto(s.semCrista ? semCrista(s.dados, s.estadio) : s.dados, s.estadio ?? 'bb10'); }
function trocarRaio(c: Corpo, raio: number | undefined): void {
  if (raio !== undefined) (c as { spec: Corpo['spec'] }).spec = { ...c.spec, ponta: { ...c.spec.ponta, raio } };
}

export function correrDuelo(s: Cenario): Medida {
  const ctx = contextoDe(s);
  const r = novaRodada(ctx, s.a, s.b!, s.semente, s.fisica ? ARCADE_NEUTRO : compilarArcade(s.dados));
  const c = r.mundo.corpos[0]!;
  trocarRaio(c, s.raio);
  return medir(c, ctx, () => { avancar(r, ctx); return (r.mundo.ultimoPasso?.coleta.pares.length ?? 0) > 0; }, s.ate);
}

/** um corpo só, lançado como o lado 0 da bancada (física pura) */
export function correrSolo(s: Cenario): Medida {
  const ctx = contextoDe(s);
  const spec = compilarBey(s.a, s.dados);
  const mundo: Mundo = criarMundoDeJogo({ chao: ctx.chao, beys: [spec], semente: s.semente, materiais: ctx.materiais, arena: ctx.arena });
  enfileirar(mundo, { tick: 0, tipo: 'lancar', corpo: 0, params: perturbar(lancamento(spec, 0, 'normal', ctx.omegaLancador), criarPrng(s.semente)) });
  const c = mundo.corpos[0]!;
  trocarRaio(c, s.raio);
  return medir(c, ctx, () => { passo(mundo); return false; }, s.ate);
}
