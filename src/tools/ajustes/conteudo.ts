// claude---(ajustes)
// O meio da janela: o conteúdo da aba ativa. Cabeçalho, restaurar da aba, os painéis próprios (Partida: o par e a
// semente; Sensação arcade: física pura), os atalhos de tecla e os itens por seção (cartões; no Catálogo cru, tabela).
import { ABAS, AVISO_ETAPA2, TITULO_BLOCO, abaPorId } from './abas.ts';
import type { Aba } from './abas.ts';
import { itensDaAba, secoes } from './busca.ts';
import { botoesRestaurar, cartao, linha } from './cartao.ts';
import { botao, el, filhos } from './dom.ts';
import type { Acoes, EstadoJanela } from './estado-janela.ts';
import { TECLAS } from './protocolo.ts';

export interface BeyDaLista { id: string; nome: string }

const NOTA: Partial<Record<Aba['id'], string>> = {
  partida: 'Física e arcade valem na próxima rodada (R). O par e a semente relançam na hora.',
  arcade: 'Hoje estes números moram em data/arcade.ts (faixa) e data/tuning/arcade.ts (valor). A janela J mostra os mesmos.',
  beys: 'Muda os replays: depois de salvar de propósito, npm run replays:regerar. As massas são medidas publicadas (só leitura).',
  estadios: 'O número de um laboratório só vale com ele na tela. No lab-padrao, os sliders do lab fixam alguns (faixa de um valor só).',
  fisica: 'Nada daqui tem arquivo de tuning além do formato do ar: salva num perfil.',
  avancado: 'O mesmo que docs/parametros.md (npm run catalogo), com o valor em uso agora.',
};

function cabecalho(aba: Aba): HTMLElement {
  const t = filhos(el('div'), el('h2', '', aba.titulo), el('p', '', aba.resumo));
  const nota = aba.etapa2 ? AVISO_ETAPA2 : NOTA[aba.id];
  return filhos(el('div', 'cab'), t, nota ? el('div', 'nt', nota) : null);
}

function sub(titulo: string, conta?: string): HTMLElement {
  return filhos(el('div', 'sub'), titulo, el('i'), conta ? el('span', 'c', conta) : null);
}

function painelPartida(j: EstadoJanela, a: Acoes, beys: readonly BeyDaLista[]): HTMLElement {
  const lado = (i: 0 | 1): HTMLSelectElement => {
    const s = el('select');
    for (const b of beys) { const o = el('option', '', b.nome); o.value = b.id; s.append(o); }
    s.value = j.par[i];
    s.disabled = j.replay;
    s.addEventListener('change', () => { const p: [string, string] = [...j.par]; p[i] = s.value; a.par(p[0], p[1]); });
    return s;
  };
  return filhos(el('div', 'painel'),
    filhos(el('label'), el('span', '', 'Vermelho'), lado(0)), filhos(el('label'), el('span', '', 'Azul'), lado(1)),
    filhos(el('label'), el('span', '', 'Semente'), el('b', '', j.semente === null ? '—' : String(j.semente))),
    botao('Relançar', () => a.relancar(false), 'btn', 'mesmos beys, semente nova'),
    botao('Repetir semente', () => a.relancar(true), 'btn', 'a mesma partida de novo, para comparar valores'));
}

function painelArcade(j: EstadoJanela, a: Acoes): HTMLElement {
  const b = botao(j.fisicaPura ? 'Física pura: ligada' : 'Física pura: desligada', () => a.fisicaPura(), `btn${j.fisicaPura ? ' ligado' : ''}`,
    'desliga a camada arcade inteira na próxima rodada (ARCADE_NEUTRO), como nos testes; clique de novo para religar');
  const estado = j.fisicaPuraNaRodada ? 'esta rodada está em física pura' : 'esta rodada usa a camada arcade';
  return filhos(el('div', 'painel'), b, el('span', 'vazio', estado));
}

function teclas(aba: Aba, a: Acoes): HTMLElement | null {
  if (aba.teclas.length === 0) return null;
  const p = el('div', 'painel');
  for (const code of aba.teclas) p.append(
    botao(TECLAS[code] ?? code, () => a.tecla(code), 'btn', 'aperta a mesma tecla na batalha (não salva: volta ao padrão ao recarregar)')
  );
  return filhos(el('div'), sub('Atalhos da batalha (manda a tecla)'), p);
}

export function desenharConteudo(raiz: HTMLElement, j: EstadoJanela, a: Acoes, beys: readonly BeyDaLista[]): void {
  const aba = abaPorId(j.aba) ?? ABAS[0]!;
  raiz.replaceChildren(cabecalho(aba));
  if (aba.etapa2) {
    raiz.append(filhos(el('div', 'etapa2'), el('b', '', 'Etapa 2. '),
      `Os números desta aba ainda são constantes no código (src/tools/visao/). Quando forem para data/ com faixa e fonte, entram no catálogo e aparecem aqui sozinhos, com busca, perfil e restaurar. Por enquanto, só os atalhos que a batalha já tem.`));
    const t = teclas(aba, a);
    if (t) raiz.append(t);
    return;
  }
  const itens = itensDaAba(j.itens, aba.id, j.filtros, (k) => j.alterado(k));
  raiz.append(botoesRestaurar(itens, a, `Restaurar os ${itens.length} desta aba:`));
  if (aba.id === 'partida') raiz.append(sub('Rodada'), painelPartida(j, a, beys));
  if (aba.id === 'arcade') raiz.append(sub('Camada arcade'), painelArcade(j, a));
  const t = teclas(aba, a);
  if (t) raiz.append(t);
  if (itens.length === 0) { raiz.append(el('div', 'vazio', 'nenhum item com estes filtros')); return; }
  if (aba.id === 'avancado') {
    const tb = el('table', 'tbl');
    const cols = el('colgroup');
    for (const c of ['c-tag', 'c-k', 'c-nome', 'c-v', 'c-fx', 'c-selo']) cols.append(el('col', c));
    const cab = el('tr');
    for (const h of ['', 'CHAVE', 'NOME', 'VALOR', 'FAIXA', 'SELO']) cab.append(el('th', '', h));
    tb.append(cols, cab);
    for (const s of secoes(itens, (i) => TITULO_BLOCO[i.bloco] ?? i.bloco)) {
      const tr = el('tr');
      const td = el('td', '', `${s.titulo.toUpperCase()} · ${s.itens.length}`);
      td.colSpan = 6;
      td.style.cssText = 'font:700 10.5px Bahnschrift,"Segoe UI";letter-spacing:1.5px;color:#6a718a;padding-top:12px';
      tb.append(filhos(tr, td));
      for (const i of s.itens) tb.append(linha(i, j, a));
    }
    raiz.append(tb);
    return;
  }
  const posicao = (t: string): number => (aba.id !== 'beys' ? 0 : t.startsWith('Ponta ') ? 0 : t === 'Altura da roda' ? 1 : t.startsWith('Modos') ? 2 : 3);
  for (const s of secoes(itens, () => null, posicao)) {
    const mud = s.itens.filter((i) => j.alterado(i.chave)).length;
    raiz.append(sub(s.titulo, `${s.itens.length}${mud ? ` · ${mud} alterado${mud > 1 ? 's' : ''}` : ''}`));
    raiz.append(filhos(el('div', 'grade'), ...s.itens.map((i) => cartao(i, j, a))));
  }
}
