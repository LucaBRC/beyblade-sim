// claude---(ajustes)
// Cada chave do catálogo vira um item da janela: nome, descrição, aba, etiqueta (FÍS/ARC/VIS/SOM), selo (salva, não
// salvável hoje, fixo, sem efeito hoje), faixa em unidade humana e os três "restaurar" (salvo, física pura, meio). Puro.
import type { Parametro } from '../../content/parametros.ts';
import { SEM_CONSUMIDOR } from '../painel-arcade/modelo.ts';
import { controleDe, fmt } from '../painel/modelo.ts';
import { abaDe } from './abas.ts';
import type { IdAba } from './abas.ts';
import { descrever, nomear } from './nomes.ts';
import type { NomesDoJogo } from './nomes.ts';

export type Etiqueta = 'FÍS' | 'ARC' | 'VIS' | 'SOM';
export type Selo = 'salva' | 'nao-salvavel' | 'fixo' | 'sem-efeito';

export const TEXTO_SELO: Readonly<Record<Selo, string>> = {
  salva: 'salva', 'nao-salvavel': 'não salvável hoje', fixo: 'fixo', 'sem-efeito': 'sem efeito hoje',
};

/** O valor da física pura das chaves arcade (o que `ARCADE_NEUTRO` faz); `sem-teto` = sem limite, fora da faixa. */
export const PURO: Readonly<Record<string, number | 'sem-teto'>> = {
  'arcade.choque.forca': 'sem-teto', 'arcade.giro.ar': 1, 'arcade.giro.ponta': 1, 'arcade.giro.pancada': 1,
  // claude---(firmeza-eixo) amortecimento 'arcade.jogo.velocidade': 1,
  'arcade.estabilidade.firmeza': 0, 'arcade.estabilidade.amortecimento': 0, 'arcade.ponta.tracao': 1,
};

export const ARQUIVO_CALIBRACAO = 'data/tuning/calibracao.ts';

export interface Item {
  chave: string; nome: string; contexto: string; descricao: string;
  aba: IdAba; bloco: string; etiqueta: Etiqueta; selo: Selo;
  unidade: string; fator: number;
  /** null = não se arrasta (medida, número cru, faixa sem folga) */
  faixa: { min: number; max: number; passo: number; minSi: number; maxSi: number } | null;
  /** o valor de disco (tuning de data/tuning/, senão o meio da faixa), SI */
  salvoSi: number;
  meioSi: number | null;
  puro: number | 'sem-teto' | null;
  arquivoDado: string;
  /** o arquivo de data/tuning/ que guarda a chave (o Salvar reescreve só ali) */
  arquivoTuning: string | null;
  fonte: string;
}

export function etiquetaDe(p: Pick<Parametro, 'chave' | 'bloco'>): Etiqueta {
  if (p.bloco === 'vfx') return 'VIS';
  if ((p.bloco === 'arcade' && p.chave !== 'fisica.lancadorRpm') || p.bloco === 'regras') return 'ARC';
  return 'FÍS';
}

/** Lacuna 5: o que é fixo ou não tem efeito aparece assim, e não como um botão que não faz nada. */
export function seloDe(p: Parametro, arquivoTuning: string | null): Selo {
  if (SEM_CONSUMIDOR.has(p.chave) || (p.faixa !== null && !p.usada)) return 'sem-efeito';
  if (!p.faixa || !p.calibravel || !(p.faixa.max > p.faixa.min)) return 'fixo';
  return arquivoTuning ? 'salva' : 'nao-salvavel';
}

/** chave → arquivo de data/tuning/ (o último em ordem alfabética ganha, como no `validarModulos`). */
export function arquivosDoTuning(modulos: Readonly<Record<string, unknown>>): Map<string, string> {
  const m = new Map<string, string>();
  for (const caminho of Object.keys(modulos).sort()) {
    const arq = caminho.replace(/\\/g, '/').replace(/^\/+/, '');
    // claude---(a1-colunas) _*.ts é pedaço, não dado
    if (!/^data\/tuning\/[^/_][^/]*\.ts$/.test(arq)) continue;
    const mod = modulos[caminho] as { default?: unknown } | null;
    const d = mod?.default;
    if (typeof d === 'object' && d !== null) for (const k of Object.keys(d)) m.set(k, arq);
  }
  return m;
}

const textoFonte = (p: Parametro): string => {
  const f = p.fonte;
  return f ? `${f.tipo}: ${f.ref}${f.nota ? ` (${f.nota})` : ''}` : 'sem fonte no dado';
};

export function itemDe(p: Parametro, nomes: NomesDoJogo, arquivoTuning: string | null): Item {
  const c = controleDe(p);
  const { contexto, nome } = nomear(p.chave, nomes);
  const puro = PURO[p.chave] ?? null;
  return {
    chave: p.chave, nome, contexto, descricao: descrever(p.chave), aba: abaDe(p), bloco: p.bloco, etiqueta: etiquetaDe(p),
    selo: seloDe(p, arquivoTuning), unidade: c.unidade, fator: c.fator,
    faixa: c.faixa && !SEM_CONSUMIDOR.has(p.chave) ? { ...c.faixa } : null,
    salvoSi: p.valor, meioSi: p.faixa ? (p.faixa.min + p.faixa.max) / 2 : null, puro,
    arquivoDado: p.arquivo, arquivoTuning, fonte: textoFonte(p),
  };
}

export function montarItens(parametros: readonly Parametro[], nomes: NomesDoJogo, tuning: ReadonlyMap<string, string>): Item[] {
  return parametros.map((p) => itemDe(p, nomes, tuning.get(p.chave) ?? null));
}

/** SI → texto da tela, em unidade humana, vírgula decimal (`0,6`, `4750 rpm`, `2,12 mm`). */
export function formatar(item: Pick<Item, 'unidade' | 'fator'>, si: number): string {
  const n = fmt(Number((si * item.fator).toPrecision(4))).replace('.', ',');
  const u = item.unidade === 'pontos' && n === '1' ? 'ponto' : item.unidade;
  return u ? `${n} ${u}` : n;
}

/** Humano → SI; nas pontas, a ponta exata da faixa (a conta poderia sair 1 ulp fora, como no F1). */
export function siDe(item: Item, humano: number): number {
  const f = item.faixa;
  if (!f) return humano / item.fator;
  return humano <= f.min ? f.minSi : humano >= f.max ? f.maxSi : humano / item.fator;
}

/** Diferente do disco? (o "alterado" da janela: perfil ou mexido, tanto faz) */
export const alterado = (item: Item, atualSi: number | undefined): boolean => atualSi !== undefined && atualSi !== item.salvoSi;
