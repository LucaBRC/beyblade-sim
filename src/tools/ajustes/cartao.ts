// claude---(ajustes)
// Um item como cartão (nome, valor, descrição, slider com a marca do salvo, selo e faixa) e como linha do Catálogo cru.
import { botao, el, etiqueta, filhos, selo } from './dom.ts';
import type { Acoes, EstadoJanela } from './estado-janela.ts';
import { formatar, siDe } from './itens.ts';
import type { Item } from './itens.ts';

/** Texto da faixa em unidade humana, ou o porquê de não ter. */
export function textoFaixa(i: Item): string {
  if (i.faixa) return `${formatar({ unidade: '', fator: 1 }, i.faixa.min)} – ${formatar(i, i.faixa.maxSi)}`;
  if (i.selo === 'sem-efeito') return 'sem consumidor';
  if (i.bloco === 'regras' || i.bloco === 'vfx') return 'número cru';
  return i.meioSi === null ? 'medida' : 'faixa sem folga';
}

/** O slider do item (humano), com a marca verde no valor salvo; `change` manda à batalha. */
export function slider(i: Item, j: EstadoJanela, a: Acoes, aoArrastar: (si: number) => void): HTMLElement | null {
  const f = i.faixa;
  if (!f) return null;
  const trk = el('div', 'trk');
  const r = el('input');
  r.type = 'range';
  r.min = String(f.min); r.max = String(f.max); r.step = String(f.passo);
  r.value = String((j.atual(i.chave) ?? i.salvoSi) * i.fator);
  r.disabled = j.replay;
  r.addEventListener('input', () => aoArrastar(siDe(i, Number(r.value))));
  r.addEventListener('change', () => a.mudar({ [i.chave]: siDe(i, Number(r.value)) }));
  r.addEventListener('click', (e) => e.stopPropagation());
  const marca = el('span', 's');
  marca.style.left = `${Math.min(100, Math.max(0, ((i.salvoSi * i.fator - f.min) / (f.max - f.min)) * 100))}%`;
  marca.title = `salvo: ${formatar(i, i.salvoSi)}`;
  return filhos(trk, r, marca);
}

export function cartao(i: Item, j: EstadoJanela, a: Acoes): HTMLElement {
  const mud = j.alterado(i.chave);
  const c = el('div', `it${j.selecionado === i.chave ? ' sel' : ''}${mud ? ' mud' : ''}`);
  c.addEventListener('click', () => a.selecionar(i.chave));
  const v = el('span', 'v', formatar(i, j.atual(i.chave) ?? i.salvoSi));
  const nome = el('span', 'nm', i.nome);
  nome.title = `${i.nome} · ${i.contexto}\n${i.chave}`;
  filhos(c, filhos(el('div', 'l1'), etiqueta(i), nome, mud && el('span', 'alt', 'alterado'), v), el('div', 'ds', i.descricao));
  const s = slider(i, j, a, (si) => { v.textContent = formatar(i, si); });
  if (s) c.append(s);
  filhos(c, filhos(el('div', 'l3'), selo(i), el('span', 'fx', textoFaixa(i))));
  return c;
}

/** Linha da tabela do Catálogo cru. */
export function linha(i: Item, j: EstadoJanela, a: Acoes): HTMLTableRowElement {
  const tr = el('tr', `${j.selecionado === i.chave ? 'sel' : ''}${j.alterado(i.chave) ? ' mud' : ''}`);
  tr.addEventListener('click', () => a.selecionar(i.chave));
  const td = (cls: string, ...x: (Node | string)[]): HTMLTableCellElement => filhos(el('td', cls), ...x) as HTMLTableCellElement;
  const k = td('k', i.chave);
  k.title = i.chave;
  const nome = td('', `${i.nome} · ${i.contexto}`);
  nome.title = nome.textContent ?? '';
  tr.append(td('', etiqueta(i)), k, nome, td('v', formatar(i, j.atual(i.chave) ?? i.salvoSi)), td('', textoFaixa(i)), td('', selo(i)));
  return tr;
}

/** Os três restaurar de um grupo, como botões pequenos. */
export function botoesRestaurar(itens: readonly Item[], a: Acoes, rotulo: string): HTMLElement {
  return filhos(el('div', 'barra'), el('span', '', rotulo),
    botao('Voltar ao salvo', () => a.restaurar(itens, 'salvo'), 'btn peq', 'o valor de data/tuning/ (ou o meio da faixa, se não há tuning)'),
    botao(
      'Física pura', () => a.restaurar(itens, 'puro'), 'btn peq',
      'só as chaves arcade: o valor que desliga a camada (a força do choque sem teto só pelo botão Física pura)'
    ),
    botao('Meio da faixa', () => a.restaurar(itens, 'meio'), 'btn peq', 'o que o resolver usa quando não há tuning'));
}
