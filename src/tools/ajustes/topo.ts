// claude---(ajustes)
// As abas (à esquerda, com a contagem e os alterados), os filtros, os resultados da busca agrupados por aba e o perfil do topo.
import { ABAS } from './abas.ts';
import { buscar, contagens, normalizar } from './busca.ts';
import { el, etiqueta, filhos } from './dom.ts';
import type { Acoes, EstadoJanela } from './estado-janela.ts';
import { formatar } from './itens.ts';
import type { Etiqueta } from './itens.ts';

/** Quantos resultados cada grupo mostra antes do "+ N". */
export const POR_GRUPO = 8;

export function desenharAbas(nav: HTMLElement, j: EstadoJanela, a: Acoes): void {
  const c = contagens(j.itens, (k) => j.alterado(k));
  nav.replaceChildren();
  for (const aba of ABAS) {
    const n = c.get(aba.id)!;
    const b = el('button', `aba${j.aba === aba.id ? ' on' : ''}${aba.etapa2 ? ' e2' : ''}${aba.id === 'avancado' ? ' cru' : ''}`);
    b.type = 'button';
    b.title = aba.etapa2 ? 'etapa 2: as constantes vão para data/' : aba.resumo;
    filhos(b, el('span', 'ic', aba.letra), aba.titulo,
      n.alterados > 0 && aba.id !== 'avancado' && el('span', 'alt', String(n.alterados)),
      aba.etapa2 ? el('span', 'nv', 'ETAPA 2') : el('span', 'n', String(n.total)));
    b.addEventListener('click', () => a.irAba(aba.id));
    nav.append(b);
  }
  const leg = el('div', 'leg');
  for (const [t, txt] of [['FÍS', 'física e replays'], ['ARC', 'só a batalha'], ['VIS', 'só a imagem'], ['SOM', 'só o som']] as const) {
    leg.append(etiqueta({ etiqueta: t }), ` ${txt}`, el('br'));
  }
  leg.append('ETAPA 2 = hoje é constante no código; a aba pede passar os números para data/');
  nav.append(leg);
}

const CHIPS: readonly [Etiqueta | 'alterados' | 'salvaveis', string, string | null][] = [
  ['FÍS', 'Física', 'var(--fis)'], ['ARC', 'Arcade', 'var(--arc)'], ['VIS', 'Visual', 'var(--vis)'], ['alterados', 'Só alterados', null],
  ['salvaveis', 'Só salváveis', null],
];

export function desenharChips(raiz: HTMLElement, j: EstadoJanela, a: Acoes): void {
  raiz.replaceChildren();
  for (const [id, texto, cor] of CHIPS) {
    const on = id === 'alterados' ? j.filtros.soAlterados : id === 'salvaveis' ? j.filtros.soSalvaveis : j.filtros.etiquetas.has(id);
    const b = el('button', `chip${on ? ' on' : ''}`);
    b.type = 'button';
    if (cor) { const d = el('span', 'dot'); d.style.background = cor; b.append(d); }
    b.append(texto);
    b.addEventListener('click', () => a.filtro(id));
    raiz.append(b);
  }
}

/** O nome com o trecho buscado marcado (cada palavra). */
function marcado(texto: string, consulta: string): HTMLElement {
  const s = el('span');
  const termos = normalizar(consulta).split(/\s+/).filter((t) => t !== '');
  const n = normalizar(texto);
  let i = 0;
  while (i < texto.length) {
    let achou = -1, tam = 0;
    for (const t of termos) { const p = n.indexOf(t, i); if (p >= 0 && (achou < 0 || p < achou)) { achou = p; tam = t.length; } }
    if (achou < 0) { s.append(texto.slice(i)); break; }
    s.append(texto.slice(i, achou), el('mark', '', texto.slice(achou, achou + tam)));
    i = achou + tam;
  }
  return s;
}

export function desenharResultados(raiz: HTMLElement, j: EstadoJanela, a: Acoes): void {
  if (normalizar(j.consulta).trim() === '') { raiz.hidden = true; return; }
  const grupos = buscar(j.itens, j.consulta, j.filtros, (k) => j.alterado(k));
  raiz.hidden = false;
  raiz.replaceChildren();
  if (grupos.length === 0) raiz.append(el('div', 'g', 'NADA ACHADO COM ESTES FILTROS'));
  for (const g of grupos) {
    raiz.append(el('div', 'g', `${g.titulo.toUpperCase()} · ${g.itens.length}`));
    for (const i of g.itens.slice(0, POR_GRUPO)) {
      const nm = marcado(i.nome, j.consulta);
      nm.className = 'nm';
      const r = filhos(el('div', 'r'), etiqueta(i), nm, el('span', 'ctx', i.contexto), el('small', '', i.chave),
        el('span', 'v', formatar(i, j.atual(i.chave) ?? i.salvoSi)));
      r.addEventListener('click', () => { a.irAba(i.aba); a.selecionar(i.chave); });
      raiz.append(r);
    }
    if (g.itens.length > POR_GRUPO) {
      const m = el('div', 'mais r', `+ ${g.itens.length - POR_GRUPO} em ${g.titulo} (abre a aba com a busca)`);
      m.addEventListener('click', () => a.irAba(g.aba));
      raiz.append(m);
    }
  }
  raiz.append(el('div', 'ft', 'clique abre no inspetor · Esc fecha · os filtros do topo valem aqui também'));
}

export function desenharPerfilTopo(raiz: HTMLElement, j: EstadoJanela): void {
  const p = j.perfilBatalha;
  const difs = p ? Object.entries(j.perfis.get(p) ?? {}).filter(([k, v]) => j.porChave.get(k)?.salvoSi !== v).length : 0;
  raiz.replaceChildren(el('small', '', 'Perfil'), el('b', '', p ?? 'só o salvo'), p ? el('span', 'alt', `${difs} ≠ disco`) : '');
}
