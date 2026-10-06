// claude---(janela-arcade)
// A janela arcade como dado: os sliders (do catálogo, sem número fixo aqui) e os beys agrupados por tipo. Puro.
// A conversão humano ↔ SI é a do painel F1 (`controleDe` de src/tools/painel/modelo.ts), com o mesmo encaixe nas pontas.
import type { Parametro } from '../../content/parametros.ts';
import { TIPOS_BEY } from '../../content/tipos.ts';
import type { TipoBey } from '../../content/tipos.ts';
import { siDaTela } from '../painel/faixa-ui.ts'; // claude---(configs-livres)
import { controleDe } from '../painel/modelo.ts';
import { TEXTOS, curtaDe, textoDe } from './textos.ts';
import { CHAVES_DE_CONTROLES_EM_TESTE } from './em-teste.ts'; // claude---(batalha-ativa)

/** O lançador vale só até recarregar: a janela não o salva. */
export const NAO_SALVA: ReadonlySet<string> = new Set(['fisica.lancadorRpm']);

/**
 * claude---(salvar-j) o Salvar da J grava tudo o que ela mostra, golpes e CPU (controles.*) inclusive; antes eles ficavam de fora sem aviso e o dono via o
 * Salvar "não funcionar".
 */
export const naoSalva = (chave: string): boolean => NAO_SALVA.has(chave);

/** claude---(janela-arcade) chaves sem consumidor no sim (só o content compila): não viram slider até alguém ler. */
/** claude---(consertos-pequenos) as chaves `controles.*` NUMÉRICAS que aparecem na janela (a guia da Investida teleguiada); o resto do tuning dos golpes não */
// claude---(painel-j-limpeza) o nível da CPU é número, ao lado da CPU no Em teste
export const CONTROLES_NUMERICOS: ReadonlySet<string> = new Set(['controles.investida.guiaAceleracao', 'controles.investida.guiaCadaS', 'controles.cpu.nivel']);
/** claude---(consertos-pequenos) interruptor de golpe (liga/desliga), ao contrário das chaves numéricas acima */
// claude---(batalha-ativa) todo controles.* do Em teste é interruptor
export const ehInterruptorDeGolpe = (chave: string): boolean => chave.endsWith('.ligado') || CHAVES_DE_CONTROLES_EM_TESTE.has(chave);

// claude---(lancamento-forca) forcaMin e forcaMax agora têm consumidor (src/content/compilar-lancador.ts, atrás do toggle)
export const SEM_CONSUMIDOR: ReadonlySet<string> = new Set<string>();

export interface Slider {
  chave: string;
  nome: string;
  descricao: string;
  /** claude---(painel-j-limpeza) a linha curta sob o nome (textos.ts: curtaDe) */
  curta: string;
  /** unidade humana (`N`, `rpm`; vazio = adimensional) */
  unidade: string;
  /** humano = SI × fator */
  fator: number;
  /** faixa em unidade humana e as pontas em SI (a ponta do slider vira a ponta exata da faixa) */
  min: number; max: number; minSi: number; maxSi: number;
  /** claude---(configs-livres) o que o slider alcança (mais largo que a faixa medida; igual a ela nos interruptores e seletores): painel/faixa-ui.ts */
  uiMin: number; uiMax: number;
  passo: number;
  /** casas decimais na tela */
  casas: number;
  /** valor efetivo do catálogo (tuning de disco ou meio da faixa), SI */
  valorSi: number;
  salva: boolean;
  /** claude---(painel-b) a fonte em data/arcade.ts (`ref` e `nota`), a descrição curta do Avançado */
  fonte: string;
}

/** Os botões da janela: toda chave do bloco `arcade` do catálogo (que já traz `fisica.lancadorRpm`) com faixa ajustável. */
export function botoesArcade(parametros: readonly Parametro[]): Slider[] {
  const ordem = Object.keys(TEXTOS);
  const pos = (chave: string): number => (ordem.includes(chave) ? ordem.indexOf(chave) : ordem.length);
  const lista: Slider[] = [];
  for (const p of parametros) {
    if ((p.bloco !== 'arcade' && p.chave !== 'fisica.lancadorRpm') || SEM_CONSUMIDOR.has(p.chave)) continue; // claude---(janela-arcade)
    // claude---(consertos-pequenos) + a guia numérica; // claude---(investida-guiada) a guia também é interruptor // claude---(painel-b) dos golpes manuais só
    // os interruptores (seção Em teste); o resto é do tuning dos golpes
    if (p.chave.startsWith('controles.') && !ehInterruptorDeGolpe(p.chave) && !CONTROLES_NUMERICOS.has(p.chave)) continue;
    const c = controleDe(p);
    if (!c.faixa || c.faixa.max <= c.faixa.min) continue; // claude---(configs-livres) o valor único do arcade só abre no F1
    const adimensional = c.unidade === '';
    // adimensional: 2 casas na tela, então passo de 0,01 (ou menos, se a faixa for estreita)
    const passo = adimensional ? Math.min(0.01, (c.faixa.max - c.faixa.min) / 10) : c.faixa.passo;
    const { nome, descricao } = textoDe(p.chave);
    lista.push({
      chave: p.chave, nome, descricao, curta: curtaDe(p.chave), unidade: c.unidade, fator: c.fator,
      min: c.faixa.min, max: c.faixa.max, minSi: c.faixa.minSi, maxSi: c.faixa.maxSi, uiMin: c.faixa.uiMin, uiMax: c.faixa.uiMax,
      // claude---(painel-b) claude---(janela-arcade) no máximo 1 casa com unidade (75,0 N)
      passo, casas: adimensional ? 2 : Math.min(1, Math.max(0, Math.round(-Math.log10(passo)))), valorSi: p.valor, salva: !naoSalva(p.chave),
      fonte: p.fonte ? (p.fonte.nota ? `${p.fonte.ref}: ${p.fonte.nota}` : p.fonte.ref) : '',
    });
  }
  return lista.sort((a, b) => pos(a.chave) - pos(b.chave) || (a.chave < b.chave ? -1 : 1));
}

/** Valor do slider ou do campo (humano) → SI, como o painel F1 (painel/faixa-ui.ts: as pontas exatas e o piso em 0). */
export const siDe = (s: Slider, humano: number): number => siDaTela(s, humano);

/** SI → texto da tela, com vírgula decimal e a unidade (`75,0 N`, `0,60`, `5000 rpm`). */
export function formatar(s: Slider, si: number): string {
  const n = (si * s.fator).toFixed(s.casas).replace('.', ',');
  return s.unidade ? `${n} ${s.unidade}` : n;
}

export interface BeyCartao { id: string; nome: string; tipo: TipoBey }
export interface GrupoTipo { tipo: TipoBey; titulo: string; beys: BeyCartao[] }

export const TITULOS_TIPO: Readonly<Record<TipoBey, string>> = { ataque: 'Ataque', defesa: 'Defesa', stamina: 'Stamina', equilibrio: 'Equilíbrio' };

/** Grupos na ordem Ataque, Defesa, Stamina, Equilíbrio; só os que têm bey; dentro, por nome. */
export function agruparPorTipo(beys: Iterable<BeyCartao>): GrupoTipo[] {
  const todos = [...beys];
  return TIPOS_BEY.map((tipo) => ({
    tipo, titulo: TITULOS_TIPO[tipo],
    beys: todos.filter((b) => b.tipo === tipo).map(({ id, nome, tipo: t }) => ({ id, nome, tipo: t })).sort(
      (a, b) => (a.nome < b.nome ? -1 : a.nome > b.nome ? 1 : 0)
    ),
  })).filter((g) => g.beys.length > 0);
}
