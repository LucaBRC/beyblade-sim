// claude---(ajustes)
// O inspetor (à direita, em cima): o item escolhido com o valor grande, o campo exato, os três restaurar, a descrição,
// a chave e os arquivos copiáveis, a fonte, quando vale e os avisos (calibração, fonte que o valor salvo deixou para trás).
import { slider, textoFaixa } from './cartao.ts';
import { copiavel, el, etiqueta, filhos, selo } from './dom.ts';
import type { Acoes, EstadoJanela } from './estado-janela.ts';
import { ARQUIVO_CALIBRACAO, formatar, siDe } from './itens.ts';
import type { Item } from './itens.ts';
import { TITULO_SENTIDO, alvo } from './restaurar.ts';
import type { Sentido } from './restaurar.ts';

const QUANDO: Readonly<Record<Item['etiqueta'], string>> = {
  'FÍS': 'na próxima rodada (R); muda a bancada, a calibração e os replays', ARC: 'na próxima rodada (R); só na batalha',
  VIS: 'só leitura hoje (medido)', SOM: 'na hora',
};

function restaurar(i: Item, a: Acoes): HTMLElement {
  const caixa = el('div', 'rest');
  (['salvo', 'puro', 'meio'] as Sentido[]).forEach((s, n) => {
    const r = alvo(i, s);
    const b = el('button', n === 0 ? 'r1' : n === 1 ? 'r2' : '');
    b.type = 'button';
    filhos(
      b, TITULO_SENTIDO[s], el('b', '', 'si' in r ? formatar(i, r.si) : '—'),
      'si' in r ? (s === 'salvo' ? i.arquivoTuning ?? 'meio da faixa' : s === 'meio' ? textoFaixa(i) : 'ARCADE_NEUTRO') : r.motivo
    );
    b.disabled = !('si' in r);
    if ('si' in r) b.addEventListener('click', () => a.mudar({ [i.chave]: r.si }));
    caixa.append(b);
  });
  return caixa;
}

function campoExato(i: Item, j: EstadoJanela, a: Acoes, grande: HTMLElement): HTMLElement | null {
  const f = i.faixa;
  if (!f || j.replay) return null;
  const n = el('input', 'num');
  n.type = 'number';
  n.min = String(f.min); n.max = String(f.max); n.step = 'any';
  n.value = String(Number(((j.atual(i.chave) ?? i.salvoSi) * i.fator).toPrecision(6)));
  n.title = `valor exato em ${i.unidade || 'unidade nenhuma'}; Enter aplica (encaixa na faixa)`;
  n.addEventListener('change', () => { const x = Number(n.value.replace(',', '.')); if (Number.isFinite(x)) a.mudar({ [i.chave]: siDe(i, x) }); });
  const s = slider(i, j, a, (si) => { grande.textContent = formatar({ unidade: '', fator: i.fator }, si); });
  return filhos(el('div', 'exato'), n, s);
}

export function desenharInspetor(raiz: HTMLElement, j: EstadoJanela, a: Acoes): void {
  const i = j.selecionado ? j.porChave.get(j.selecionado) : undefined;
  if (!i) {
    raiz.replaceChildren(
      el('div', 'k2', 'INSPETOR'), el('div', 'vazio', 'Clique num item (ou num resultado da busca) para ver a faixa, a fonte, os arquivos e os três restaurar.')
    );
    return;
  }
  const v = j.atual(i.chave) ?? i.salvoSi;
  const grande = el('b', '', formatar({ unidade: '', fator: i.fator }, v));
  const delta = v === i.salvoSi ? 'igual ao salvo' : `salvo ${formatar(i, i.salvoSi)}`;
  const kv = el('div', 'kv');
  const par = (k: string, x: Node | string): void => { kv.append(el('span', '', k), typeof x === 'string' ? el('span', '', x) : filhos(el('span'), x)); };
  const aviso = (t: string): void => { j.mensagem = t; const m = document.querySelector('.rod .msg'); if (m) m.textContent = t; };
  par('chave', copiavel(i.chave, aviso));
  par('dado', copiavel(i.arquivoDado, aviso));
  par('tuning', i.arquivoTuning ? copiavel(i.arquivoTuning, aviso) : 'nenhum: salva só num perfil (data/tuning/perfis/)');
  par('faixa', textoFaixa(i));
  par('fonte', i.fonte);
  par('vale', QUANDO[i.etiqueta]);
  if (j.pendentes.has(i.chave)) par('batalha', 'mexido e não salvo (o F1 também o vê)');
  raiz.replaceChildren(el('div', 'k2', 'INSPETOR'), el('h3', '', i.nome), el('div', 'ctx', i.contexto),
    filhos(el('div', 'linha'), etiqueta(i), selo(i), j.alterado(i.chave) && el('span', 'alt', 'alterado')),
    filhos(el('div', 'big'), grande, el('small', '', i.unidade), el('span', 'de', delta)));
  const exato = campoExato(i, j, a, grande);
  if (exato) raiz.append(exato);
  raiz.append(restaurar(i, a), el('div', 'txt', i.descricao), kv);
  if (i.arquivoTuning === ARQUIVO_CALIBRACAO) {
    raiz.append(el('div', 'aviso', 'Chave da calibração: o próximo npm run calibrar reescreve data/tuning/calibracao.ts inteiro, inclusive o que você salvar aqui. Num perfil ela fica a salvo.'));
  }
  if (i.arquivoTuning && i.selo === 'salva') {
    raiz.append(el('div', 'av', 'O comentário ao lado do valor em data/tuning/ não muda quando você salva: a fonte acima é a do dado, não a do valor salvo.'));
  }
}
