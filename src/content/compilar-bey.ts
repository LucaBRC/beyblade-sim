// claude---(content-compilar-bey)
// Empilha as 5 peças de um bey no quadro do bey (y = 0 no fundo da ponta) e produz o BeySpec.
// claude---(pilha-assento) a pilha vem de pilha-bey.ts (assento por célula)
// claude---(sistema-4d) bey de fundo 4D: 4 peças (a ponta faz o papel do track, na massa e no contorno acima do corte)
import type { BeySpec, PontaSpec } from '../sim/bey-spec.ts';
import type { Medida } from './autoria.ts';
import { resolver } from './carregar.ts';
import type { Dados } from './carregar.ts';
import type { Geometria } from './formatos-gerados.ts';
import { contornoDoBey } from './contorno-bey.ts'; // claude---(content-1b)
import { arFormato, coeficienteDoAr } from './arrasto-ar.ts'; // claude---(ar-geometrico)
import { pilhaDasGeometrias } from './pilha-bey.ts'; // claude---(pilha-assento)
import { compilarContatoPonta } from './compilar-ponta.ts'; // claude---(sistema-4d)
import { modoDoBey } from './modos-bey.ts'; // claude---(sistema-4d)
import { malhaDoModo, subidaDoTrack } from './pecas-do-modo.ts'; // claude---(modos-motor)
import type { Fisica, ModoBey, Tip } from './tipos.ts'; // claude---(calibrar-pontas)

interface Contribuicao { m: number; yc: number; I3: number; I1: number }

/**
 * Uma peça como sólido uniforme com a massa medida (a malha só dá a forma).
 * Simetriza em torno de Y: I3 = yy, I1 = (xx + zz)/2. Ignora os produtos de inércia e o
 * desvio horizontal do centroide (o bey é tratado como corpo de revolução).
 */
function contribuicao(massa: Medida, geo: Geometria, dy: number): Contribuicao {
  const m = massa.si;
  const densidade = m / geo.volume;
  const { xx, yy, zz } = geo.inerciaPorDensidade;
  return { m, yc: geo.centro.y + dy, I3: densidade * yy, I1: (densidade * (xx + zz)) / 2 };
}

/** claude---(sistema-4d) a ponta do bey no modo: a variante da peça (modo 4D) ou a peça; a conta de `compilar-ponta.ts` */
function pontaDoModo(tip: Tip, m: ModoBey | null, id: string, fisica: Fisica, tuning: Record<string, number>): PontaSpec {
  const variante = m?.ponta !== undefined ? tip.variantes?.[m.ponta] : undefined;
  if (m?.ponta !== undefined && !variante) throw new Error(`bey '${id}', modo '${m.id}': a ponta '${tip.id}' não tem a variante '${m.ponta}'`);
  return variante && m?.ponta !== undefined
    ? compilarContatoPonta(variante, `tips.${tip.id}.variantes.${m.ponta}`, fisica, tuning)
    : compilarContatoPonta(tip, `tips.${tip.id}`, fisica, tuning);
}

/**
 * claude---(desempenho-boot) SÓ a ponta de `compilarBey(id, dados, modo)`: o mesmo valor, sem empilhar as peças nem medir o contorno. A ficha da seleção
 * lê só a cadeia de troca de ponta (marcas do giro); compilar o bey inteiro 157 vezes custava 1,4 s no 1º quadro. Objeto novo a cada chamada, sem cache.
 */
export function compilarPontaDoBey(id: string, dados: Dados, modo?: string): PontaSpec {
  const bey = dados.beys.get(id);
  if (!bey) throw new Error(`bey '${id}' não existe (ou foi recusado; ver Dados.erros)`);
  const fisica = dados.fisica;
  if (!fisica) throw new Error('data/fisica.ts ausente ou inválido (ver Dados.erros)');
  const tip = dados.tips.get(bey.pecas.tip);
  if (!tip) throw new Error(`bey '${id}': peça '${bey.pecas.tip}' não existe`);
  return pontaDoModo(tip, modoDoBey(bey, modo), id, fisica, dados.tuning);
}

/** claude---(sistema-4d) `modo`: um dos `modos` do bey (modos-bey.ts); ausente, o primeiro. Bey sem modos: a spec de sempre. */
export function compilarBey(id: string, dados: Dados, modo?: string): BeySpec {
  const bey = dados.beys.get(id);
  if (!bey) throw new Error(`bey '${id}' não existe (ou foi recusado; ver Dados.erros)`);
  const m = modoDoBey(bey, modo); // claude---(sistema-4d)
  const fisica = dados.fisica;
  if (!fisica) throw new Error('data/fisica.ts ausente ou inválido (ver Dados.erros)');

  const peca = <T extends { geometria: string }>(mapa: Map<string, T>, pid: string): { p: T; geo: Geometria } => {
    const p = mapa.get(pid);
    if (!p) throw new Error(`bey '${id}': peça '${pid}' não existe`);
    const geo = dados.geometrias.get(p.geometria);
    if (!geo) throw new Error(`bey '${id}': geometria '${p.geometria}' não existe`);
    return { p, geo };
  };
  const tip = peca(dados.tips, bey.pecas.tip);
  const track = bey.pecas.track !== undefined ? peca(dados.tracks, bey.pecas.track) : null; // claude---(sistema-4d)
  const base = peca(dados.metalWheels, bey.pecas.metalWheel);
  const cw = peca(dados.clearWheels, bey.pecas.clearWheel);
  // claude---(modos-assets) claude---(modos-motor) o modo pode pôr a roda, a clear wheel e o track em outra pose: mesma peça e massa, outra malha
  const onde = `bey '${id}', modo '${m?.id}'`;
  const mw = malhaDoModo(base, m?.geometriaDaRoda, dados, onde), cwM = malhaDoModo(cw, m?.geometriaDaClear, dados, onde);
  const trM = track ? malhaDoModo(track, m?.geometriaDoTrack, dados, onde) : null;
  const face = peca(dados.faces, bey.pecas.face);

  const tuning = dados.tuning;
  // claude---(modos-motor) o track mais alto do modo (TH170) sobe a roda sobre a ponta; sem `alturaDoTrack` a soma é 0 e o hR é o de sempre
  const hR = resolver(bey.alturaDaRoda, `${bey.id}.alturaDaRoda`, tuning) + subidaDoTrack(id, m, track?.p, tuning);
  // claude---(pilha-assento) pilha por assento (core/pilha-do-bey.ts): ponta no chão, roda no hR, track sobe até a
  // roda, clear wheel e face descem até encostar
  const sob = bey.clearWheelSobARoda ? resolver(bey.clearWheelSobARoda, `${bey.id}.clearWheelSobARoda`, tuning) : undefined; // claude---(integra-stl)
  const fixos = { // claude---(integra-assets) track e face fixos pela montagem do STL, quando o cubo da roda é fechado
    ...(bey.trackSobARoda ? { track: resolver(bey.trackSobARoda, `${bey.id}.trackSobARoda`, tuning) } : {}),
    ...(bey.faceSobARoda ? { face: resolver(bey.faceSobARoda, `${bey.id}.faceSobARoda`, tuning) } : {}),
  };
  const dy = pilhaDasGeometrias(hR, {
    ponta: tip.geo, roda: base.geo, clearWheel: cw.geo, face: face.geo, ...(track ? { track: track.geo } : {}),
  }, sob, fixos); // claude---(integra-assets) claude---(modos-assets) a pilha é a da pose de fábrica: clear wheel e face apoiam no core, que o modo não mexe
  const partes = [
    contribuicao(tip.p.massa, tip.geo, dy.ponta),
    ...(trM ? [contribuicao(trM.p.massa, trM.geo, dy.track as number)] : []), // claude---(modos-motor) a malha do modo, a posição da pilha
    contribuicao(mw.p.massa, mw.geo, dy.roda),
    contribuicao(cwM.p.massa, cwM.geo, dy.clearWheel),
    contribuicao(face.p.massa, face.geo, dy.face),
  ];

  const massa = partes.reduce((s, c) => s + c.m, 0);
  const l = partes.reduce((s, c) => s + c.m * c.yc, 0) / massa;
  const I3 = partes.reduce((s, c) => s + c.I3, 0);
  const I1 = partes.reduce((s, c) => s + c.I1 + c.m * (c.yc - l) ** 2, 0);

  // claude---(content-1b) contorno medido das malhas (cilindro de raioMax onde falta)
  const corte = tip.p.fundo4d; // claude---(sistema-4d)
  const contorno = contornoDoBey(
    {
      ...(trM ? { track: { id: trM.p.geometria, geo: trM.geo } } : {}), // claude---(modos-motor)
      // claude---(integra-stl) frame girado no modo claude---(material-peca)
      roda: {
        id: mw.p.geometria, geo: mw.geo, ...(m?.giroDaRoda ? { giro: resolver(m.giroDaRoda, `${bey.id}.modos.${m.id}.giroDaRoda`, tuning) } : {}),
        ...(mw.p.material ? { material: mw.p.material } : {})
      },
      // claude---(material-peca) claude---(modos-motor) a clear wheel na malha do modo e girada no eixo (Destroyer sobre a Gravity)
      clearWheel: {
        id: cwM.p.geometria, geo: cwM.geo, ...(m?.giroDaClear ? { giro: resolver(m.giroDaClear, `${bey.id}.modos.${m.id}.giroDaClear`, tuning) } : {}),
        ...(cw.p.material ? { material: cw.p.material } : {}),
      },
      ...(corte ? { fundo4d: { id: tip.p.geometria, geo: tip.geo, acimaDe: corte.contornoAcimaDe.si } } : {}),
    },
    { roda: dy.roda, clearWheel: dy.clearWheel, ...(track ? { track: dy.track as number } : {}), fundo4d: dy.ponta }, // claude---(pilha-assento)
    dados,
  );

  // claude---(sistema-4d) o modo troca o sentido, a ponta (uma variante da peça; massa e malha ficam) e o frame livre
  const sentido = m?.sentido ?? bey.sentido;
  const ponta = pontaDoModo(tip.p, m, id, fisica, tuning); // claude---(desempenho-boot) a mesma conta de antes, agora também chamável sozinha
  return {
    id: bey.id,
    nome: bey.nome,
    sentido: sentido === 'direita' ? 1 : -1,
    massa, I1, I3, l,
    ponta,
    ...(m?.frameLivre ? { escalaAtritoMetal: resolver(m.frameLivre, `${bey.id}.modos.${m.id}.frameLivre`, tuning) } : {}),
    roda: { raio: mw.geo.raioMax, alturaBase: hR },
    contorno,
    ar: { c: coeficienteDoAr(contorno, arFormato(fisica, tuning)) }, // claude---(ar-geometrico)
    ...choqueLimitado(fisica, tuning), ...quiqueGeometrico(fisica, tuning), // claude---(calibrar-pontas)
    restituicao: resolver(fisica.restituicao, 'fisica.restituicao', tuning),
    // claude---(choque-especulativo)
    ...(
      fisica.choqueSemQuiqueEspeculativo && resolver(
        fisica.choqueSemQuiqueEspeculativo, 'fisica.choqueSemQuiqueEspeculativo', tuning
      ) > 0.5 ? { semQuiqueEspeculativo: true as const } : {}
    ),
    // claude---(choque-geometrico)
    ...(
      fisica.choqueFechamentoGeometrico && resolver(
        fisica.choqueFechamentoGeometrico, 'fisica.choqueFechamentoGeometrico', tuning
      ) > 0.5 ? { fechamentoGeometrico: true as const } : {}
    ),
    ...(fisica.arSoNoEixo && resolver(fisica.arSoNoEixo, 'fisica.arSoNoEixo', tuning) > 0.5 ? { arSoNoEixo: true as const } : {}), // claude---(f6-baixos)
    // claude---(correcao-chao)
    ...(
      fisica.correcaoChaoMaxima && resolver(fisica.correcaoChaoMaxima, 'fisica.correcaoChaoMaxima', tuning) < 1 ? {
        correcaoChao: resolver(fisica.correcaoChaoMaxima, 'fisica.correcaoChaoMaxima', tuning)
      } : {}
    ),
  };
}

/** claude---(calibrar-pontas) o teto da normal do choque, só com o toggle ligado; as duas chaves resolvem sempre (catálogo) */
function choqueLimitado(fisica: Fisica, tuning: Record<string, number>): { choqueTangenteMax?: number; choqueVelocidadeForte?: number } {
  if (!fisica.choqueNormalLimitada || !fisica.choqueTangenteMax) return {};
  const ligado = resolver(fisica.choqueNormalLimitada, 'fisica.choqueNormalLimitada', tuning) > 0.5;
  const t = resolver(fisica.choqueTangenteMax, 'fisica.choqueTangenteMax', tuning);
  // claude---(calibrar-pontas) pela força da pancada (normal-contato.ts, misturarPorForca): só junto com a limitada
  const porForca = fisica.choqueNormalPorForca && fisica.choqueVelocidadeForte ? resolver(
    fisica.choqueNormalPorForca, 'fisica.choqueNormalPorForca', tuning
  ) > 0.5 : false;
  const vForte = fisica.choqueVelocidadeForte ? resolver(fisica.choqueVelocidadeForte, 'fisica.choqueVelocidadeForte', tuning) : 0;
  return ligado ? { choqueTangenteMax: t, ...(porForca ? { choqueVelocidadeForte: vForte } : {}) } : {};
}

/** claude---(calibrar-pontas) o quique especulativo pela folga (preparar.ts, aproximacaoDaFolga), só com o toggle; a chave resolve sempre */
function quiqueGeometrico(fisica: Fisica, tuning: Record<string, number>): { quiqueGeometrico?: true } {
  if (!fisica.choqueQuiqueGeometrico) return {};
  return resolver(fisica.choqueQuiqueGeometrico, 'fisica.choqueQuiqueGeometrico', tuning) > 0.5 ? { quiqueGeometrico: true } : {};
}
