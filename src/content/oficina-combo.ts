// claude---(oficina-logica)
// Oficina de combos, parte 2: monta um combo a partir de peças de beys diferentes e o compila pelo caminho do jogo.
// Faz um `Bey` sintético (ids das peças, hR, modos) e chama `compilarBey` / `atributosEfetivos` numa cópia rasa de `Dados`
// com ele dentro: nada do jogo muda, e um combo igual a um bey de fábrica sai bit a bit igual (reusa o hR e os modos dele).
// Sem física nova e sem transcendental: só + − × ÷ (a folga vem do assento de src/core).
import { EROSAO_CELULAS, erodir, folgaMinima } from '../core/assento.ts';
import { fundoDaBorda } from '../core/pilha-do-bey.ts';
import type { BeySpec } from '../sim/bey-spec.ts';
import type { AtributosArcade } from '../regras/arcade.ts';
import { fonte, num } from './autoria.ts';
import type { Faixa, Valor } from './autoria.ts';
import { atributosEfetivos } from './atributos-rodada.ts';
import type { AjusteAtributos } from './ajuste-atributos.ts';
import { resolver } from './carregar.ts';
import type { Dados } from './carregar.ts';
import { compilarBey } from './compilar-bey.ts';
import { motivoDoDescarte } from './modos-do-combo.ts'; // claude---(modos-motor)
import { beysDaRoda, montagemFixa, validarEncaixe } from './oficina-encaixe.ts';
import type { PecasDoCombo } from './oficina-encaixe.ts';
import { geometriasDoBey, mapaDaPeca, pilhaDoBey } from './pilha-bey.ts';
import type { Bey, TipoBey } from './tipos.ts';

export interface OpcoesCombo {
  /** id do bey sintético (a chave do tuning); sem ele, o do bey de fábrica idêntico, ou `oficina` */
  readonly id?: string;
  readonly nome?: string;
  /** tipo oficial (só entra no empurrão do atributo, e só com a fórmula antiga); sem ele, o do bey da roda */
  readonly tipo?: TipoBey;
  readonly modo?: string;
  readonly ajuste?: AjusteAtributos;
  /** avisos de sistema (4D) viram erro. claude---(oficina-sem-hybrid) o Hybrid não avisa mais */
  readonly sistemaEstrito?: boolean;
}

export interface ResumoCombo { massa: number; l: number; I1: number; I3: number; alturaDaRoda: number; alturaTotal: number }
export type ResultadoCombo =
  | { ok: false; erros: string[]; avisos: string[] }
  | { ok: true; spec: BeySpec; resumo: ResumoCombo; atributos: AtributosArcade; bey: Bey; avisos: string[] };

/** mm: mediana, nos 41 beys de fábrica com track, da folga ponta × track na pilha (a conta de tests/content/pilha-bey.test.ts: topo da ponta
 * até o fundo do track, com a erosão do assento): −0,23 mm (quartis −0,80 e +0,08; min −2,79, max +2,97) */
const FOLGA_PONTA_TRACK_MM = -0.23;
/** mm: meia-largura da faixa do hR estimado (o erro do estimador nos 41 beys: mediana 0,46, p90 2,55, máx 3,20 mm; ver o teste) */
const FOLGA_INCERTEZA_MM = 1.0;

const mesmas = (a: PecasDoCombo, b: PecasDoCombo): boolean =>
  a.face === b.face && a.clearWheel === b.clearWheel && a.metalWheel === b.metalWheel && a.track === b.track && a.tip === b.tip;
/** claude---(metal-d) rodas HWS comuns cujo `*SobARoda` mede só o par do bey de fábrica (Poison: face e anel do Serpent), não o cubo fechado */
const RODAS_DE_PAR_MEDIDO: readonly string[] = ['poison'];
const mesmoFundo = (a: PecasDoCombo, b: PecasDoCombo): boolean => a.tip === b.tip && a.track === b.track;

/** aproximação: hR sem montagem medida (m). Na conta do tests/content/pilha-bey.test.ts: a roda sobe até a folga ponta × track valer
 * FOLGA_PONTA_TRACK_MM (a mediana dos beys de fábrica). O sim não enxerga a diferença de décimos de mm; a incerteza é a faixa do `Valor`. */
export function hRPelaFolga(dados: Dados, p: PecasDoCombo): number {
  const mapa = (m: ReadonlyMap<string, { geometria: string }>, id: string) => {
    const g = dados.geometrias.get(m.get(id)!.geometria)!;
    return { g, mapa: mapaDaPeca(g) };
  };
  const ponta = mapa(dados.tips, p.tip), track = mapa(dados.tracks, p.track!), roda = mapa(dados.metalWheels, p.metalWheel);
  const dyPonta = -ponta.g.yMin * 1000;
  const f0 = folgaMinima(erodir(ponta.mapa, EROSAO_CELULAS), erodir(track.mapa, EROSAO_CELULAS));
  const fTR = folgaMinima(erodir(track.mapa, EROSAO_CELULAS), erodir(roda.mapa, EROSAO_CELULAS));
  const dyRoda = FOLGA_PONTA_TRACK_MM - f0 - fTR + dyPonta;
  return (dyRoda + fundoDaBorda(roda.mapa)) / 1000;
}

/** aproximação: fundo 4D com roda que ele não tem em fábrica (m): o fundo da roda (o cubo, `yMin`) fica onde o cubo da roda do bey de fábrica dele estava. */
function hRPeloCubo(dados: Dados, doador: Bey, roda: string): number {
  const gd = geometriasDoBey(doador.id, dados).geos.roda, dyD = pilhaDoBey(doador.id, dados).roda * 1000;
  const gn = dados.geometrias.get(dados.metalWheels.get(roda)!.geometria)!;
  const cubo = gd.yMin * 1000 + dyD;
  return (fundoDaBorda(mapaDaPeca(gn)) - gn.yMin * 1000 + cubo) / 1000;
}

const faixaDe = (hR: number, incerteza: number, ref: string, nota: string): Faixa => (
  { min: hR - incerteza, max: hR + incerteza, fonte: fonte('estimativa', ref, nota) }
);

/** Monta o `Bey` sintético, ou diz por que não dá. Não valida o encaixe (`validarEncaixe`). */
export function montarBey(dados: Dados, p: PecasDoCombo, o: OpcoesCombo = {}): { bey: Bey; avisos: string[] } | { erro: string } {
  const avisos: string[] = [];
  const daRoda = beysDaRoda(dados, p.metalWheel);
  // claude---(juntar-6) por ordem de id (daRoda), fábrica antes de combo salvo: a v1 vem antes da v2 de mesmas peças (flame-byxis-230wd <
  // flame-byxis-230wd-v2), não pela ordem do Map
  const igual = daRoda.find((b) => !b.id.startsWith('combo-') && mesmas(b.pecas, p)) ?? daRoda.find((b) => mesmas(b.pecas, p));

  // claude---(oficina-brecha) fábrica antes de combo salvo também no fundo e no modelo (conferente Opus)
  const fab = daRoda.filter((b) => !b.id.startsWith('combo-'));
  const doFundo = fab.find((b) => mesmoFundo(b.pecas, p)) ?? daRoda.find((b) => mesmoFundo(b.pecas, p));
  // roda de cubo fechado (*SobARoda): a posição da peça vem da montagem do STL, então a peça daquele encaixe não troca
  const modelo = igual ?? doFundo ?? fab[0] ?? daRoda[0];
  // claude---(metal-d) a roda Poison não é de cubo fechado: o `*SobARoda` do Poison Serpent é a montagem medida do par dele (face e anel Serpent),
  // então a trava só vale quando o combo pede esse par; com qualquer outro anel ou face a roda vai pelo assento, como o `compilarBey` dos 5
  // Poison de fábrica da metal-d
  const fixo0 = daRoda.find(montagemFixa);
  const soOPar = fixo0 !== undefined && RODAS_DE_PAR_MEDIDO.includes(p.metalWheel);
  const fixo = soOPar && (p.clearWheel !== fixo0.pecas.clearWheel || p.face !== fixo0.pecas.face) ? undefined : fixo0;
  const travas: [keyof PecasDoCombo, unknown][] = fixo ? [
    ['clearWheel', fixo.clearWheelSobARoda], ['track', fixo.trackSobARoda], ['face', fixo.faceSobARoda],
  ] : [];
  for (const [campo, sob] of travas) {
    if (sob !== undefined && fixo && p[campo] !== fixo.pecas[campo]) {
      return {
        erro: `a roda '${p.metalWheel}' tem o cubo fechado: o assento não acha a montagem, e a ${campo} só tem a medida do STL com '${
          fixo.pecas[campo]
        }' (pedido: '${p[campo]}')`
      };
    }
  }

  // hR: o do bey de fábrica com a mesma roda e o mesmo fundo (valor resolvido, o mesmo bit); senão estimado
  let alturaDaRoda: Valor;
  const ref = igual ?? doFundo;
  if (ref) alturaDaRoda = num(resolver(ref.alturaDaRoda, `${ref.id}.alturaDaRoda`, dados.tuning), ref.alturaDaRoda.fonte);
  else if (p.track !== undefined) {
    alturaDaRoda = faixaDe(
      hRPelaFolga(dados, p), FOLGA_INCERTEZA_MM / 1000, 'oficina: folga ponta × track',
      `folga ponta × track ${FOLGA_PONTA_TRACK_MM} mm (mediana dos 41 beys de fábrica com track), ±${FOLGA_INCERTEZA_MM} mm`
    );
    avisos.push('alturaDaRoda estimada pela folga ponta × track (não há bey de fábrica com esse fundo e essa roda)');
  } else {
    const fundo = [...dados.beys.values()].find((b) => b.pecas.tip === p.tip && b.pecas.track === undefined);
    if (!fundo) return { erro: `o fundo 4D '${p.tip}' não está em nenhum bey de fábrica: sem altura de montagem de referência` };
    const hR = hRPeloCubo(dados, fundo, p.metalWheel);
    alturaDaRoda = faixaDe(
      hR, FOLGA_INCERTEZA_MM / 1000, 'oficina: cubo da roda no lugar do cubo do bey de fábrica do fundo', `bey de referência: ${fundo.id}`
    );
    avisos.push(`alturaDaRoda estimada pelo cubo da roda no lugar do de '${fundo.id}'`);
  }
  // modos: os da roda do bey modelo; a variante de ponta tem de existir na ponta escolhida
  // claude---(modos-motor) e o modo que muda a clear wheel ou o track só vale com a clear wheel e o track do modelo (modos-do-combo.ts)
  const tip = dados.tips.get(p.tip)!;
  const modos = (modelo?.modos ?? []).filter((m) => {
    const motivo = motivoDoDescarte(m, p, modelo?.pecas, tip);
    if (motivo !== null) avisos.push(`modo '${m.id}' descartado: ${motivo}`);
    return motivo === null;
  });
  return {
    avisos,
    bey: {
      id: o.id ?? igual?.id ?? 'oficina', nome: o.nome ?? igual?.nome ?? `Combo ${p.metalWheel} + ${p.tip}`,
      // claude---(oficina-soltas) roda sem bey de fábrica: sentido do `giro` do dado (padrão direita), tipo equilíbrio (só o empurrão do atributo)
      sentido: modelo?.sentido ?? dados.metalWheels.get(p.metalWheel)?.giro ?? 'direita',
      tipo: o.tipo ?? igual?.tipo ?? modelo?.tipo ?? 'equilibrio',
      fonteTipo: (igual ?? modelo)?.fonteTipo ?? fonte('design', 'oficina: roda sem bey de fábrica', 'sem tipo oficial: equilíbrio'),
      pecas: { ...p }, alturaDaRoda,
      ...(fixo?.clearWheelSobARoda ? { clearWheelSobARoda: fixo.clearWheelSobARoda } : {}),
      ...(fixo?.trackSobARoda ? { trackSobARoda: fixo.trackSobARoda } : {}),
      ...(fixo?.faceSobARoda ? { faceSobARoda: fixo.faceSobARoda } : {}),
      ...(modos.length > 0 ? { modos } : {}),
    },
  };
}

/** Compila o combo pelo caminho do jogo. Nunca lança: o problema volta em `erros`, legível. */
export function montarCombo(dados: Dados, pecas: PecasDoCombo, o: OpcoesCombo = {}): ResultadoCombo {
  const enc = validarEncaixe(dados, pecas, [], o.sistemaEstrito); // peça que não existe ou encaixe proibido: nem tenta montar
  if (enc.erros.length > 0) return { ok: false, erros: enc.erros, avisos: enc.avisos };
  const montado = montarBey(dados, pecas, o);
  if ('erro' in montado) return { ok: false, erros: [montado.erro], avisos: enc.avisos };
  const { bey } = montado, avisos = [...enc.avisos, ...montado.avisos];
  // claude---(modos-motor) o modo pedido que o combo descartou (o track ou a clear wheel não é a do modelo) é erro com o motivo, não "o modo não existe"
  const descartado = o.modo === undefined ? undefined : montado.avisos.find((a) => a.startsWith(`modo '${o.modo}' descartado:`));
  if (descartado) return { ok: false, erros: [descartado], avisos: enc.avisos };
  const copia: Dados = { ...dados, beys: new Map(dados.beys).set(bey.id, bey) };
  try {
    const spec = compilarBey(bey.id, copia, o.modo);
    const atributos = atributosEfetivos(copia, bey.id, o.modo, o.ajuste);
    const { geos } = geometriasDoBey(bey.id, copia), dy = pilhaDoBey(bey.id, copia);
    const topo = (k: keyof typeof geos): number => geos[k]!.yMax + dy[k]!;
    const alturaTotal = Math.max(topo('ponta'), topo('roda'), topo('clearWheel'), topo('face'), ...(geos.track ? [topo('track')] : []));
    return {
      ok: true, spec, atributos, bey, avisos,
      resumo: { massa: spec.massa, l: spec.l, I1: spec.I1, I3: spec.I3, alturaDaRoda: spec.roda.alturaBase, alturaTotal }
    };
  } catch (e) {
    return { ok: false, erros: [e instanceof Error ? e.message : String(e)], avisos };
  }
}
