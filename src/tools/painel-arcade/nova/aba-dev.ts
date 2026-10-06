// claude---(janela-j)
// A aba Dev: o F1 inteiro numa janela de verdade (sai "daquele F1 minúsculo"). As 7 pastas (Beys e peças, Materiais, Estádio, Física, Regras, VFX,
// Arcade) → grupo → ajuste, com busca (a caixa do topo, a mesma da J), contagem de alterados por pasta e as ações do F1: Relançar (aplica), Salvar
// alterados (disco/app), Descartar. "Salvar no perfil" e "Padrão" são os botões do topo da J (valem para tudo, Dev inclusive). O grupo só monta as
// linhas quando abre (são ~728 ajustáveis e só-leitura). O estado e a conta são os do F1 (dev-acoes.ts); aqui só o desenho.
import { el } from '../dom.ts';
import type { DevAcoes } from './dev-acoes.ts';
import type { DevCanal } from './dev-canal.ts';
import { DevLinha } from './dev-linha.ts';
import { contarDev, filtrarPastas } from './dev-modelo.ts';
import type { Pasta } from './dev-modelo.ts';

const ABRE_SOZINHO = 40; // com a busca achando até isto, os grupos já abrem

export class AbaDev {
  private readonly arvore = el('div', 'dev-arvore');
  private readonly status = el('p', 'dev-status');
  private readonly resumo = el('p', 'nota');
  private linhas: DevLinha[] = [];
  private busca = '';
  private readonly pastas: readonly Pasta[];
  private readonly acoes: DevAcoes;
  private readonly dev: DevCanal;
  private readonly aoMexer: () => void;

  constructor(raiz: HTMLElement, pastas: readonly Pasta[], acoes: DevAcoes, dev: DevCanal, relancar: () => void, aoMexer: () => void) {
    this.pastas = pastas; this.acoes = acoes; this.dev = dev; this.aoMexer = aoMexer;
    const n = contarDev(pastas), barra = el('div', 'dev-acoes');
    const botao = (nome: string, dica: string, f: () => void): void => {
      const b = el('button', 'btn', nome);
      b.type = 'button'; b.title = dica; b.addEventListener('click', f); barra.append(b);
    };
    botao('Relançar (aplica)', 'a rodada nova usa os valores de agora (o mesmo que R)', relancar);
    botao('Salvar alterados', 'grava em data/tuning/ (ou no app) o que está alterado, como o Salvar do F1', () => acoes.salvarAlterados());
    botao('Descartar', 'volta o que foi mexido ao valor de disco (as chaves da J, ao padrão do preset)', () => { acoes.descartarTudo(); aoMexer(); });
    this.resumo.textContent = `${n.total} itens: ${n.ajustaveis} ajustáveis, ${n.somenteLeitura} só leitura · o campo numérico aceita qualquer valor`;
    raiz.append(barra, this.status, this.resumo, this.arvore);
    this.desenhar('');
  }

  /** Refaz a árvore para a busca (vazia: tudo, tudo fechado). */
  desenhar(busca: string): void {
    this.busca = busca;
    const pastas = filtrarPastas(this.pastas, busca), total = contarDev(pastas).total;
    this.linhas = [];
    this.arvore.replaceChildren();
    const aberto = busca.trim() !== '' && total <= ABRE_SOZINHO;
    if (pastas.length === 0) this.arvore.append(el('div', 'vazio', 'Nenhum item do catálogo com esse texto.'));
    for (const p of pastas) {
      const d = el('details', 'dev-pasta'), s = el('summary', '');
      d.open = aberto || (busca.trim() !== '' && pastas.length === 1);
      const n = contarDev([p]);
      s.append(el('b', '', p.titulo), el('small', '', `${n.total} itens · ${p.grupos.length} grupos`));
      d.append(s);
      for (const g of p.grupos) d.append(this.grupo(g.nome, g.controles, aberto));
      this.arvore.append(d);
    }
    this.atualizar();
  }

  private grupo(nome: string, controles: Pasta['grupos'][number]['controles'], aberto: boolean): HTMLElement {
    const d = el('details', 'dev-grupo'), s = el('summary', ''), corpo = el('div', 'dev-corpo');
    s.append(el('span', '', nome), el('small', '', String(controles.length)));
    d.append(s, corpo);
    let montado = false;
    const montar = (): void => {
      if (montado || !d.open) return;
      montado = true;
      for (const c of controles) { const l = new DevLinha(c, this.acoes, this.aoMexer); this.linhas.push(l); corpo.append(l.raiz); l.atualizar(); }
    };
    d.addEventListener('toggle', montar);
    d.open = aberto;
    montar();
    return d;
  }

  /** Redesenha só as linhas que existem e a frase do Salvar. */
  atualizar(): void {
    for (const l of this.linhas) l.atualizar();
    this.status.textContent = this.dev.mensagem;
    this.status.hidden = this.dev.mensagem === '';
  }
}
