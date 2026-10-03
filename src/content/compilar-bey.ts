// claude---(content-compilar-bey)
// Empilha as 5 peças de um bey no quadro do bey (y = 0 no fundo da ponta) e produz o BeySpec.
// claude---(pilha-assento) a pilha vem de pilha-bey.ts (assento por célula)
import type { BeySpec } from '../sim/bey-spec.ts';
import type { Medida } from './autoria.ts';
import { resolver } from './carregar.ts';
import type { Dados } from './carregar.ts';
import type { Geometria } from './formatos-gerados.ts';
import { contornoDoBey } from './contorno-bey.ts'; // claude---(content-1b)
import { arFormato, coeficienteDoAr } from './arrasto-ar.ts'; // claude---(ar-geometrico)
import { pilhaDasGeometrias } from './pilha-bey.ts'; // claude---(pilha-assento)
import { rigidezInclinacao } from './rigidez-ponta.ts'; // claude---(ponta-johnson)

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

export function compilarBey(id: string, dados: Dados): BeySpec {
  const bey = dados.beys.get(id);
  if (!bey) throw new Error(`bey '${id}' não existe (ou foi recusado; ver Dados.erros)`);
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
  const track = peca(dados.tracks, bey.pecas.track);
  const mw = peca(dados.metalWheels, bey.pecas.metalWheel);
  const cw = peca(dados.clearWheels, bey.pecas.clearWheel);
  const face = peca(dados.faces, bey.pecas.face);

  const tuning = dados.tuning;
  const hR = resolver(bey.alturaDaRoda, `${bey.id}.alturaDaRoda`, tuning);
  // claude---(pilha-assento) pilha por assento (core/pilha-do-bey.ts): ponta no chão, roda no hR, track sobe até a
  // roda, clear wheel e face descem até encostar
  const dy = pilhaDasGeometrias(hR, { ponta: tip.geo, track: track.geo, roda: mw.geo, clearWheel: cw.geo, face: face.geo });
  const partes = [
    contribuicao(tip.p.massa, tip.geo, dy.ponta),
    contribuicao(track.p.massa, track.geo, dy.track),
    contribuicao(mw.p.massa, mw.geo, dy.roda),
    contribuicao(cw.p.massa, cw.geo, dy.clearWheel),
    contribuicao(face.p.massa, face.geo, dy.face),
  ];

  const massa = partes.reduce((s, c) => s + c.m, 0);
  const l = partes.reduce((s, c) => s + c.m * c.yc, 0) / massa;
  const I3 = partes.reduce((s, c) => s + c.I3, 0);
  const I1 = partes.reduce((s, c) => s + c.I1 + c.m * (c.yc - l) ** 2, 0);

  // claude---(content-1b) contorno medido das malhas (cilindro de raioMax onde falta)
  const contorno = contornoDoBey(
    {
      track: { id: track.p.geometria, geo: track.geo },
      roda: { id: mw.p.geometria, geo: mw.geo },
      clearWheel: { id: cw.p.geometria, geo: cw.geo },
    },
    { track: dy.track, roda: dy.roda, clearWheel: dy.clearWheel }, // claude---(pilha-assento)
    dados,
  );

  const t = tip.p;
  const chaveTip = (campo: string) => `tips.${t.id}.${campo}`;
  const raioPonta = resolver(t.raio, chaveTip('raio'), tuning); // claude---(ponta-johnson) o k usa o raio
  return {
    id: bey.id,
    nome: bey.nome,
    sentido: bey.sentido === 'direita' ? 1 : -1,
    massa, I1, I3, l,
    ponta: {
      forma: t.forma,
      raio: raioPonta,
      atrito: resolver(t.atrito, chaveTip('atrito'), tuning),
      raioGiro: resolver(t.raioGiro, chaveTip('raioGiro'), tuning),
      // claude---(ponta-johnson) k = (4/3)·E*·a³ da punção plana inclinada (rigidez-ponta.ts); aposenta o anguloTransicao
      rigidezInclinacao: rigidezInclinacao(fisica, t.forma, raioPonta, tuning),
      solta: t.solta ?? false,
      // claude---(content-1b) eixo interno só vale na ponta solta; sem dado, 0
      atritoInterno: t.solta && t.atritoInterno ? resolver(t.atritoInterno, chaveTip('atritoInterno'), tuning) : 0,
      raioInterno: t.solta && t.raioInterno ? resolver(t.raioInterno, chaveTip('raioInterno'), tuning) : 0,
    },
    roda: { raio: mw.geo.raioMax, alturaBase: hR },
    contorno,
    ar: { c: coeficienteDoAr(contorno, arFormato(fisica, tuning)) }, // claude---(ar-geometrico)
    restituicao: resolver(fisica.restituicao, 'fisica.restituicao', tuning),
  };
}
