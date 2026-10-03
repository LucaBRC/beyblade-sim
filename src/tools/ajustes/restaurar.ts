// claude---(ajustes)
// Os três sentidos de "restaurar" (inventário, lacuna 3), por item e por aba. Puro.
// - salvo: o valor de disco (data/tuning/, senão o meio da faixa): desfaz perfil e mexidas;
// - puro: a física sem a camada arcade (ARCADE_NEUTRO). Só as chaves ARC têm; o raioGiro das pontas é FÍS (fonte
//   design, mas mora na ponta e a física pura não o desliga). A força do choque pura é "sem teto", fora da faixa: o slider
//   não chega lá, e quem a desliga é o botão "física pura";
// - meio: o meio da faixa, o que o `resolver` usa quando não há tuning.
import type { Item } from './itens.ts';

export type Sentido = 'salvo' | 'puro' | 'meio';

export const TITULO_SENTIDO: Readonly<Record<Sentido, string>> = { salvo: 'Voltar ao salvo', puro: 'Física pura', meio: 'Meio da faixa' };

/** O valor (SI) de restaurar o item naquele sentido, ou o motivo de não dar. Só item arrastável restaura. */
export function alvo(item: Item, sentido: Sentido): { si: number } | { motivo: string } {
  if (!item.faixa) return { motivo: item.selo === 'sem-efeito' ? 'sem efeito hoje' : 'fixo: não se mexe' };
  if (sentido === 'salvo') return { si: item.salvoSi };
  if (sentido === 'meio') return item.meioSi === null ? { motivo: 'sem faixa' } : { si: item.meioSi };
  if (item.puro === null) return { motivo: item.etiqueta === 'ARC' ? 'sem neutro' : 'não se aplica (é física)' };
  if (item.puro === 'sem-teto') return { motivo: 'sem teto: use o botão Física pura' };
  return { si: item.puro };
}

/** Restaurar vários (uma aba, ou todos): só as chaves que têm alvo e que mudam; o resto fica como está. */
export function restaurarVarios(itens: readonly Item[], sentido: Sentido, atual: (chave: string) => number | undefined): Record<string, number> {
  const v: Record<string, number> = {};
  for (const i of itens) {
    const a = alvo(i, sentido);
    if ('si' in a && a.si !== atual(i.chave)) v[i.chave] = a.si;
  }
  return v;
}
