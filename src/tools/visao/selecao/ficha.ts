// claude---(selecao-hud)
// A ficha de um bey para o cartão, o painel do lado e a comparação (Tab): números reais de data/ (massa das peças,
// altura da roda, tipo, giro, modos, troca de ponta). Puro: sem DOM.
import type { Dados } from '../../../content/carregar.ts';
import { compilarPontaDoBey } from '../../../content/compilar-bey.ts'; // claude---(desempenho-boot) só a ponta, sem compilar o bey inteiro
import type { Valor } from '../../../content/autoria.ts';
import type { TipoBey } from '../../../content/tipos.ts';
import { marcasDeTroca } from '../hud/marcas.ts';

export interface LinhaPeca {
  readonly rotulo: 'face' | 'clear wheel' | 'metal wheel' | 'track' | 'ponta';
  /** null: o bey não tem a peça (fundo 4D sem track) */
  readonly nome: string | null;
  readonly massaG: number;
}

export interface Ficha {
  readonly id: string;
  readonly nome: string;
  readonly combo: string;
  readonly tipo: TipoBey;
  readonly sentido: 'direita' | 'esquerda';
  /** soma das peças de data/parts, g */
  readonly massaG: number;
  readonly pecas: readonly LinhaPeca[];
  /** altura da base da roda acima do fundo da ponta, mm (meio da faixa) */
  readonly alturaDaRodaMm: number;
  /** fundo 4D (a ponta faz o papel do track) */
  readonly quatroD: boolean;
  /** nomes dos modos (K); vazio se não tem */
  readonly modos: readonly string[];
  /** claude---(modos-ui) a descrição de cada modo, na mesma ordem de `modos` ('' quando o modo não tem texto; `fichaDoBey` sempre põe) */
  readonly descricoesDosModos?: readonly string[];
  /** rpm da troca de ponta no modo padrão, de cima para baixo */
  readonly trocaRpm: readonly number[];
}

export const NOME_TIPO: Readonly<Record<TipoBey, string>> = { ataque: 'ataque', defesa: 'defesa', stamina: 'stamina', equilibrio: 'equilíbrio' };

/** Nome da peça sem o tipo dela na frente ('4D Fusion Wheel Cosmic (Big Bang)' → 'Cosmic (Big Bang)'): a linha já diz o tipo. */
export const nomeCurto = (nome: string): string =>
  nome.replace(/^(4D )?(Face Bolt|Clear Wheel|Energy Ring|Fusion Wheel|Metal Wheel|Spin Track|Performance Tip|Bottom|Track|Tip) /i, '');

const meio = (v: Valor): number => ('si' in v ? v.si : (v.min + v.max) / 2);

/** Último pedaço com número, dois-pontos ou barra é o combo (F:D, 105RF, 100HF/S); o resto é o nome. */
export function separarNome(nome: string): { nome: string; combo: string } {
  const partes = nome.split(' ');
  const ultimo = partes.at(-1) ?? '';
  return partes.length > 1 && /[0-9:/]/.test(ultimo) ? { nome: partes.slice(0, -1).join(' '), combo: ultimo } : { nome, combo: '' };
}

export function fichaDoBey(dados: Dados, id: string): Ficha {
  const b = dados.beys.get(id);
  if (!b) throw new Error(`bey '${id}' não existe em data/beys`);
  const peca = (rotulo: LinhaPeca['rotulo'], p: { nome: string; massa: Valor } | undefined): LinhaPeca =>
    ({ rotulo, nome: p ? nomeCurto(p.nome) : null, massaG: p ? meio(p.massa) * 1000 : 0 });
  const tip = dados.tips.get(b.pecas.tip);
  const pecas = [
    peca('face', dados.faces.get(b.pecas.face)),
    peca('clear wheel', dados.clearWheels.get(b.pecas.clearWheel)),
    peca('metal wheel', dados.metalWheels.get(b.pecas.metalWheel)),
    peca('track', b.pecas.track === undefined ? undefined : dados.tracks.get(b.pecas.track)),
    peca('ponta', tip),
  ];
  return {
    id, ...separarNome(b.nome), tipo: b.tipo, sentido: b.sentido, pecas,
    massaG: pecas.reduce((s, p) => s + p.massaG, 0),
    alturaDaRodaMm: meio(b.alturaDaRoda) * 1000,
    quatroD: tip?.fundo4d !== undefined,
    modos: (b.modos ?? []).map((m) => m.nome),
    descricoesDosModos: (b.modos ?? []).map((m) => m.descricao ?? ''), // claude---(modos-ui)
    trocaRpm: marcasDeTroca({ ponta: compilarPontaDoBey(id, dados) }),
  };
}

/** Número com vírgula decimal (pt-BR). */
export const num = (x: number, casas = 1): string => x.toFixed(casas).replace('.', ',');
