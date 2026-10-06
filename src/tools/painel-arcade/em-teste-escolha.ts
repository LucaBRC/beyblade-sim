// claude---(janela-j)
// Uma escolha com nome para um número do Em teste, no lugar do slider: a paleta da seleção no layout C (1 Neon ciano, 2 Brasa, 3 Galáxia). Os
// botões são os do modelo dos status (classes `opcoes` e `opcao`); o valor de agora aparece pelo nome. Travada no modo que não tem a chave.
import { comDica } from './dica.ts';
import { el } from './dom.ts';
import type { OpcaoTeste } from './em-teste.ts';
import type { EstadoJanela } from './estado-janela.ts';
import { pedirEstado } from './protocolo.ts';
import type { Mensagem } from './protocolo.ts';

export class EscolhaNomeada {
  readonly raiz: HTMLElement;
  private readonly chave: string;
  private readonly opcoes: readonly OpcaoTeste[];
  private readonly botoes = new Map<number, HTMLButtonElement>();
  private readonly valor = el('span', 'valor');
  private readonly aviso = el('span', 'aviso');

  constructor(chave: string, opcoes: readonly OpcaoTeste[], e: EstadoJanela, enviar: (m: Mensagem[]) => void, nome: string, curta: string, descricao: string) {
    this.chave = chave;
    this.opcoes = opcoes;
    this.raiz = comDica(el('div', 'av-linha teste-numero'), descricao, `${nome} · ${chave}`);
    const topo = el('div', 'topo'), grupo = el('div', 'opcoes');
    topo.append(el('span', 'nome', nome), el('span', 'marca', 'alterado'), this.valor);
    for (const o of opcoes) {
      const b = comDica(el('button', 'opcao', o.nome), `${o.nome}: ${o.frase}`);
      b.type = 'button';
      b.addEventListener('click', () => enviar([...e.mudar(chave, o.valor), pedirEstado()]));
      this.botoes.set(o.valor, b);
      grupo.append(b);
    }
    this.raiz.append(topo, grupo, el('p', 'muda', curta), this.aviso);
  }

  atualizar(e: EstadoJanela): void {
    const off = e.desligados.has(this.chave), atual = Math.round(e.valores[this.chave] ?? Number.NaN);
    for (const [valor, b] of this.botoes) { b.classList.toggle('ligado', valor === atual); b.disabled = off; }
    this.valor.textContent = this.opcoes.find((o) => o.valor === atual)?.nome ?? '';
    this.raiz.classList.toggle('desligado', off);
    this.raiz.classList.toggle('alterado', e.mudouDoPadrao(this.chave));
    this.aviso.textContent = off ? 'não existe neste modo' : '';
  }
}
