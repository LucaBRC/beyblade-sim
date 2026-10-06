// claude---(arcade-choque)
// As regras arcade que só a batalha aplica (data/arcade.ts → SI). A bancada, a calibração, a fidelidade e os replays
// não chamam isto: rodam a física pura (decisão de 03-10-2026; senão a calibração reajustaria o ar e desfaria o botão).
// O sim valida as regras no criarMundo (src/regras/arcade.ts); aqui só os números.
import { resolver } from './carregar.ts';
import { sen } from '../core/trig/index.ts';
import type { Dados } from './carregar.ts';
import type { BeySpec } from '../sim/bey-spec.ts';
import { compilarForca, type ForcaDoLancamento } from './compilar-lancador.ts'; // claude---(lancamento-forca)
import { perdaPassiva, SEM_ARCADE, type ImaCentro, type RegrasArcade } from '../regras/arcade.ts'; // claude---(arcade-regras) perdaPassiva, SEM_ARCADE
export { ds3Ligado } from './ds3-ligado.ts'; // claude---(leva-efeitos-sons) os toggles dos efeitos e dos sons do 3DS (o catálogo os resolve por aqui)
// claude---(oficina-tela) o toggle da Oficina mora em data/arcade.ts (o catálogo o resolve por aqui); a rodada não o lê
export { oficinaLigada } from './oficina-ligada.ts';
// claude---(batalha-serie-relogio) os toggles da série e do relógio (data/arcade.ts, grupo partida); a rodada não os lê
export { partidaLigada, serieLigada, relogioDaPartida } from './partida-ligada.ts';

export { compilarParamsAtributos } from './atributos-arcade.ts'; // claude---(arcade-regras) para o catálogo (parametros.ts)

export interface ArcadeDaBatalha {
  /** vai para OpcoesMundo.arcade */
  readonly regras: RegrasArcade;
  /** multiplica o arrasto do ar de cada bey (1 = a física; menor = o giro dura mais) */
  readonly escalaAr: number;
  /** claude---(arcade-feel) segundos de sim por segundo real na tela (não é física: o laço da visão, main.ts); 1 = tempo real */
  readonly velocidade: number;
  /**
   * claude---(lancamento-forca) a força do lançamento (toggle em teste `arcade.lancador.ligado`); ausente = desligada (como antes: força 1, mesmo JSON e hash).
   * Vai no replay junto com o resto
   */
  readonly lancador?: ForcaDoLancamento;
  /** claude---(busca-familia) toggle `arcade.atracao.familia`: a rodada põe o peso da busca de cada bey (atributos-rodada.ts); ausente = desligado */
  readonly buscaFamilia?: boolean;
}

export const ARCADE_NEUTRO: ArcadeDaBatalha = { regras: SEM_ARCADE, escalaAr: 1, velocidade: 1 }; // claude---(arcade-feel) claude---(arcade-regras) SEM_ARCADE

/** claude---(cambaleio-folga) a folga do tuning está em graus; o sim usa o seno (0 = sem folga). */
const senDosGraus = (g: number): number => (g > 0 ? sen(g * Math.PI / 180) : 0);

/** claude---(ima-centro) o ímã do centro: só com o toggle `arcade.imaCentro.ligado` em 1 (0 = desligado, o jogo de antes); sem o grupo, null */
function ima(dados: Dados): ImaCentro | null {
  const g = dados.arcade?.imaCentro;
  if (!g) return null;
  // resolve as 4 chaves mesmo desligado: o catálogo marca como "sem uso" a chave que a compilação não lê
  const ligado = resolver(g.ligado, 'arcade.imaCentro.ligado', dados.tuning) >= 0.5;
  const regra = {
    aceleracao: resolver(g.aceleracao, 'arcade.imaCentro.aceleracao', dados.tuning),
    inicio: resolver(g.inicio, 'arcade.imaCentro.inicio', dados.tuning),
    vReferencia: resolver(g.vReferencia, 'arcade.imaCentro.vReferencia', dados.tuning),
  };
  return ligado ? regra : null;
}

/**
 * claude---(teto-primeiro-choque) toggle `arcade.choque.soPrimeiro` (0/1): o teto do choque vale só no 1º choque de cada par. Resolve a chave mesmo desligado
 * (o catálogo)
 */
function soPrimeiro(dados: Dados): boolean {
  const g = dados.arcade?.choque?.soPrimeiro;
  return g ? resolver(g, 'arcade.choque.soPrimeiro', dados.tuning) >= 0.5 : false;
}

/**
 * claude---(arcade-status) toggle `arcade.status.modelo` (0, 1 ou 2): o modelo dos status. Resolve a chave mesmo desligado (o catálogo); 0 = ausente no objeto
 * das regras
 */
function modeloDosStatus(dados: Dados): number {
  const g = dados.arcade?.status?.modelo;
  return g ? Math.round(resolver(g, 'arcade.status.modelo', dados.tuning)) : 0;
}

/** claude---(balanceamento-diag) toggle `arcade.status.handicapMassa` (β em [0, 4]): o handicap de massa no dano. 0 = ausente no objeto das regras */
function handicapDeMassa(dados: Dados): number {
  const g = dados.arcade?.status?.handicapMassa;
  return g ? resolver(g, 'arcade.status.handicapMassa', dados.tuning) : 0;
}

/** claude---(coice-v3) `arcade.atributos.coice` (k em [0, 2]): o empurrão do v3 por ATK/DEF; resolvida mesmo desligada (o catálogo). 0 = ausente nas regras */
function coiceAtributos(dados: Dados): number {
  const c = dados.arcade?.atributos?.coice;
  return c ? resolver(c, 'arcade.atributos.coice', dados.tuning) : 0;
}

/**
 * claude---(coice-base) `arcade.atributos.coiceBase` (g em [1, 5]), `.coiceRearme` (passos, [1, 60]) e `.coiceVmin` (m/s, [0, 3]): o ganho base do
 * coice, uma vez por impacto (arcade-coice.ts). Resolvidas mesmo desligadas (o catálogo); g ≤ 1 = ausentes nas regras
 */
function coiceDaBase(dados: Dados): { coiceBase?: number; coiceRearme?: number; coiceVmin?: number } {
  const a = dados.arcade?.atributos, t = dados.tuning;
  if (!a?.coiceBase || !a.coiceRearme || !a.coiceVmin) return {};
  const g = resolver(a.coiceBase, 'arcade.atributos.coiceBase', t), rearme = resolver(a.coiceRearme, 'arcade.atributos.coiceRearme', t);
  const vmin = resolver(a.coiceVmin, 'arcade.atributos.coiceVmin', t);
  return g > 1 ? { coiceBase: g, coiceRearme: Math.max(1, Math.round(rearme)), coiceVmin: vmin } : {};
}

/**
 * claude---(balanceamento-v3) toggle `arcade.equilibrio.*`: recuo e inclinação (β em [0, 4]), elástico (κ em [0, 50]) e o teto dele ([0, 1]). Recuo, inclinação
 * e elástico em 0 = ausente no objeto das regras
 */
function equilibrioDeMassa(dados: Dados): { recuo: number; inclinacao: number; elastico: number; tetoElastico: number } | null {
  const e = dados.arcade?.equilibrio;
  if (!e) return null;
  const recuo = resolver(e.recuo, 'arcade.equilibrio.recuo', dados.tuning), inclinacao = resolver(e.inclinacao, 'arcade.equilibrio.inclinacao', dados.tuning);
  const elastico = resolver(e.elastico, 'arcade.equilibrio.elastico', dados.tuning),
  tetoElastico = resolver(e.tetoElastico, 'arcade.equilibrio.tetoElastico', dados.tuning);
  return recuo > 0 || inclinacao > 0 || elastico > 0 ? { recuo, inclinacao, elastico, tetoElastico } : null;
}

/** claude---(triangulo-tipos) toggle `arcade.triangulo.ligado`: o dano cresce com a velocidade de aproximação (arcade-triangulo.ts). Resolve as chaves mesmo
 * desligado (o catálogo).
 * claude---(triangulo-tipos-2) `.pressao` (ganho; janela em `.janela`) e `.desgaste` são chaves próprias (0 = desligada, fora do objeto); o `ganho` só vale com
 * `.ligado` */
function triangulo(dados: Dados): { ganho: number; vRef: number; pressao?: number; janela?: number; desgaste?: number } | null {
  const g = dados.arcade?.triangulo;
  if (!g) return null;
  const k = (f: typeof g.ligado | undefined, nome: string): number => (f ? resolver(f, `arcade.triangulo.${nome}`, dados.tuning) : 0);
  const ligado = k(g.ligado, 'ligado') >= 0.5, pressao = k(g.pressao, 'pressao'), desgaste = k(g.desgaste, 'desgaste');
  // todas resolvidas mesmo desligado (o catálogo marca faixa sem uso)
  const ganho = k(g.ganho, 'ganho'), vRef = k(g.vReferencia, 'vReferencia'), janela = k(g.janela, 'janela');
  if (!ligado && !(pressao > 0) && !(desgaste > 0)) return null;
  return { ganho: ligado ? ganho : 0, vRef, ...(pressao > 0 ? { pressao, janela } : {}), ...(desgaste > 0 ? { desgaste } : {}) };
}

/** Chaves do tuning: `arcade.choque.forca` (N), `arcade.giro.ar`, `.ponta` e `.pancada`, `arcade.estabilidade.firmeza` (1/s), `arcade.ponta.tracao`,
 * `arcade.jogo.velocidade`.
 * Sem o arquivo ou o campo: neutro. */
export function compilarArcade(dados: Dados): ArcadeDaBatalha {
  const a = dados.arcade;
  if (!a) return ARCADE_NEUTRO;
  const forca = compilarForca(dados); // claude---(lancamento-forca)
  return {
    regras: {
      forcaChoque: a.choque ? resolver(a.choque.forca, 'arcade.choque.forca', dados.tuning) : null,
      giroPonta: a.giro?.ponta ? resolver(a.giro.ponta, 'arcade.giro.ponta', dados.tuning) : null,
      giroPancada: a.giro?.pancada ? resolver(a.giro.pancada, 'arcade.giro.pancada', dados.tuning) : null,
      firmeza: a.estabilidade ? resolver(a.estabilidade.firmeza, 'arcade.estabilidade.firmeza', dados.tuning) : null, // claude---(arcade-feel)
      // claude---(firmeza-eixo)
      amortecimento: a.estabilidade?.amortecimento ? resolver(a.estabilidade.amortecimento, 'arcade.estabilidade.amortecimento', dados.tuning) : null,
      tracaoPonta: a.ponta ? resolver(a.ponta.tracao, 'arcade.ponta.tracao', dados.tuning) : null, // claude---(arcade-feel)
      // claude---(arcade-regras) o modo Arcade: hp, dano, atração; os atributos por bey entram por rodada (atributos-rodada.ts)
      hp: a.vida ? resolver(a.vida.hp, 'arcade.vida.hp', dados.tuning) : null,
      danoEscala: a.dano ? resolver(a.dano.escalaDano, 'arcade.dano.escalaDano', dados.tuning) : null,
      danoTeto: a.dano ? resolver(a.dano.tetoDano, 'arcade.dano.tetoDano', dados.tuning) : null,
      danoRampa: a.dano ? resolver(a.dano.rampa, 'arcade.dano.rampa', dados.tuning) : null,
      atracao: a.atracao ? resolver(a.atracao.forca, 'arcade.atracao.forca', dados.tuning) : null,
      imaCentro: ima(dados), // claude---(ima-centro)
      ...(a.atributos && resolver(a.atributos.modelo, 'arcade.atributos.modelo', dados.tuning) >= 0.5 ? { atributosV3: true } : {}), // claude---(atributos-v3)
      ...(coiceAtributos(dados) > 0 ? { coiceAtributos: coiceAtributos(dados) } : {}), // claude---(coice-v3) só ligado
      ...coiceDaBase(dados), // claude---(coice-base) só ligado (g > 1)
      ...(modeloDosStatus(dados) > 0 ? { statusModelo: modeloDosStatus(dados) } : {}), // claude---(arcade-status) só ligado: desligado, o objeto é o de antes
      ...(handicapDeMassa(dados) > 0 ? { handicapMassa: handicapDeMassa(dados) } : {}), // claude---(balanceamento-diag) só ligado
      ...(equilibrioDeMassa(dados) ? { equilibrio: equilibrioDeMassa(dados)! } : {}), // claude---(balanceamento-v3) só ligado
      ...(soPrimeiro(dados) ? { soPrimeiroChoque: true } : {}), // claude---(teto-primeiro-choque) só ligado: desligado, o objeto é o de antes
      ...(triangulo(dados) ? { triangulo: triangulo(dados)! } : {}), // claude---(triangulo-tipos) só ligado
      corpos: null,
      // claude---(perda-de-giro) toggle: só entra no objeto ligado
      ...(a.giro?.parede && resolver(a.giro.parede, 'arcade.giro.parede', dados.tuning) >= 0.5 ? { giroParede: true } : {}),
      // claude---(ganho-giro) toggle: só entra no objeto ligado
      ...(a.giro?.conservar && resolver(a.giro.conservar, 'arcade.giro.conservar', dados.tuning) >= 0.5 ? { conservarEnergia: true } : {}),
      // claude---(teto-devolucao) toggle: só entra no objeto ligado
      ...(a.giro?.teto && resolver(a.giro.teto, 'arcade.giro.teto', dados.tuning) >= 0.5 ? { tetoDevolucao: true } : {}),
      // claude---(cambaleio-folga) só com a regra no data
      ...(a.estabilidade?.folga ? { senFolga: senDosGraus(resolver(a.estabilidade.folga, 'arcade.estabilidade.folga', dados.tuning)) } : {}),
    },
    escalaAr: a.giro ? resolver(a.giro.ar, 'arcade.giro.ar', dados.tuning) : 1,
    velocidade: a.jogo ? resolver(a.jogo.velocidade, 'arcade.jogo.velocidade', dados.tuning) : 1, // claude---(arcade-feel)
    ...(forca.ligado ? { lancador: forca } : {}), // claude---(lancamento-forca)
    // claude---(busca-familia) só ligado
    ...(a.atracao?.familia && resolver(a.atracao.familia, 'arcade.atracao.familia', dados.tuning) >= 0.5 ? { buscaFamilia: true } : {}),
  };
}

/** O bey com o ar da camada arcade (o mesmo objeto se a escala é 1). claude---(arcade-regras) `corpo`: o índice no mundo, para
 * a perda passiva do modo Arcade (1/(hp·STA), perdaPassiva em regras/arcade.ts); sem hp nem atributos ela é 1 e o ar é o de antes. */
export const comArcade = (spec: BeySpec, a: ArcadeDaBatalha, corpo = 0): BeySpec => {
  const escala = a.escalaAr * perdaPassiva(a.regras, corpo);
  return escala === 1 ? spec : { ...spec, ar: { ...spec.ar, c: spec.ar.c * escala } };
};
