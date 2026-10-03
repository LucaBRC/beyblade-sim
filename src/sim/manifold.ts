// claude---(manifold)
// Contato com vários pontos por par (manifold) e warm starting: a configuração e a escolha dos pontos.
// Os candidatos são máximos locais da penetração numa grade (faixa × amostra de ângulo); a escolha é
// gulosa, do mais fundo para o mais raso, e descarta o que cai no mesmo lobo de um ponto já escolhido
// (ângulo a menos de separacaoAngular E altura a menos de separacaoAltura). Os empates se desfazem pela
// ordem do candidato, então a escolha não depende de nada além da geometria.

import type { ChavePar } from './materiais.ts'; // claude---(contato-duracao)

export interface ConfigContato {
  /** vários pontos por par (bey × bey e roda × estádio); false = o ponto mais fundo, como antes */
  readonly manifold: boolean;
  /** começa cada passo do impulso guardado do ponto casado no passo anterior. Desligado por padrão (decisão
   * de 02-10-2026: não baixou o tremor da moagem e é estado a mais entre ticks) */
  readonly warmStart: boolean;
  /** pontos por par, no máximo */
  readonly maxPontos: number;
  /** dois pontos a menos disso em ângulo, rad, E a menos de separacaoAltura são o mesmo contato */
  readonly separacaoAngular: number;
  /** m */
  readonly separacaoAltura: number;
  /** ponto especulativo a mais de tanto abaixo do mais fundo não entra (m; profundidade na normal): longe, com a
   * normal de uma quina (60°), levaria impulso de mentira; 0,5 mm cobre a borracha da L-Drago (0,2–0,4 mm do
   * metal). Ponto que já penetra fica sempre (é contato de verdade: a parede a 0,6 mm e o piso a 0,05 mm) */
  readonly janelaProfundidade: number;
  /** fração do impulso guardado aplicada no começo (≤ 1) */
  readonly fatorWarmStart: number;
  /** ponto novo casa com o antigo do mesmo par a menos disso, no mundo, m */
  readonly raioCasamento: number;
  /** solução em bloco da normal dos grupos de 2+ pontos (bloco.ts): em todo passo, ou só sem warm start casado */
  readonly bloco: 'sempre' | 'choque';
  /** claude---(contato-duracao) bey × bey com duração (Hertz + Hunt–Crossley em subpassos, subpassos-beys.ts); null = rígido */
  readonly duracao: ConfigDuracao | null;
}

// claude---(contato-duracao)
/** O contato bey × bey com duração. Ligado, o par sai do laço rígido do tick e se resolve em subpassos. */
export interface ConfigDuracao {
  /** subpasso, s (fixo no tempo: o tick tem round(dt/passo) subpassos) */
  readonly passo: number;
  /** raio efetivo da quina no ponto, m (o R* de Hertz) */
  readonly raio: number;
  /** E* por par de materiais, Pa (Johnson 1985, eq. 4.22) */
  readonly modulos: Readonly<Record<ChavePar, number>>;
}

export const CONTATO_PADRAO: ConfigContato = {
  manifold: true, warmStart: false, maxPontos: 3, separacaoAngular: 0.2, separacaoAltura: 0.002, janelaProfundidade: 0.0005,
  fatorWarmStart: 1, raioCasamento: 0.001, bloco: 'sempre', duracao: null, // claude---(contato-duracao)
};

export function configContato(sobre: Partial<ConfigContato> = {}): ConfigContato {
  const c = { ...CONTATO_PADRAO, ...sobre };
  if (!(c.fatorWarmStart >= 0 && c.fatorWarmStart <= 1)) throw new Error(`fatorWarmStart ${c.fatorWarmStart} fora de [0, 1]`);
  if (!(c.maxPontos >= 1)) throw new Error(`maxPontos ${c.maxPontos} < 1`);
  const d = c.duracao; // claude---(contato-duracao)
  if (d && !(d.passo > 0 && d.raio > 0 && Object.values(d.modulos).every((x) => x > 0))) throw new Error('duracao: passo, raio e E* têm de ser > 0');
  return c;
}

/** Diferença abaixo disso (m) é empate: o ruído de arredondamento não cria máximo local. */
export const EMPATE = 1e-12;

/** Candidato a ponto: valor (maior = mais fundo), ordem (desempate) e o lobo (ângulo, altura). */
export interface Candidato {
  readonly valor: number;
  readonly ordem: number;
  readonly ang: number;
  readonly y: number;
  /** só nos fixos (o ponto do CCD): a profundidade que conta na janela, a varrida (padrão: valor) */
  readonly alcance?: number;
}

/** a ganha de b: mais fundo, ou empatado e antes na ordem */
export const ganha = (va: number, oa: number, vb: number, ob: number): boolean =>
  va > vb + EMPATE || (Math.abs(va - vb) <= EMPATE && oa < ob);

function mesmoLobo(a: Candidato, b: Candidato, cfg: ConfigContato): boolean {
  let d = Math.abs(a.ang - b.ang) % (2 * Math.PI);
  d = Math.min(d, 2 * Math.PI - d);
  return d < cfg.separacaoAngular && Math.abs(a.y - b.y) < cfg.separacaoAltura;
}

/**
 * Até cfg.maxPontos candidatos, começando pelos já escolhidos (`fixos`, na ordem), depois do mais fundo
 * para o mais raso, pulando quem cai no lobo de um escolhido. Fora da janela (especulativo a mais de
 * janelaProfundidade abaixo do mais fundo) não entra, nem um fixo.
 */
export function escolher<T extends Candidato>(fixos: readonly T[], candidatos: readonly T[], cfg: ConfigContato): T[] {
  // ordem total estrita (valor, depois ordem), igual em qualquer motor de JS
  const ordem = [...candidatos].sort((a, b) => b.valor - a.valor || a.ordem - b.ordem);
  const piso = Math.max(...ordem.slice(0, 1).map((c) => c.valor), ...fixos.map((c) => c.valor)) - cfg.janelaProfundidade;
  // claude---(manifold) o que penetra fica; o especulativo, só dentro da janela (o fixo, pela varrida: alcance ≥ valor)
  const dentro = (p: number): boolean => p >= 0 || p >= piso;
  const escolhidos = fixos.filter((c) => dentro(c.alcance ?? c.valor)).slice(0, cfg.maxPontos);
  for (const c of ordem) {
    // na ordem decrescente, o primeiro fora da janela é especulativo e abaixo do piso: os seguintes também
    if (escolhidos.length >= cfg.maxPontos || !dentro(c.valor)) break;
    if (escolhidos.some((e) => e === c || mesmoLobo(e, c, cfg))) continue;
    escolhidos.push(c);
  }
  return escolhidos;
}
