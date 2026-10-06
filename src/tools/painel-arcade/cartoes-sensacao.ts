// claude---(painel-b)
// Os cartões de sensação (Duelo clássico, Torneio longo...): nome, resumo e quatro mini-barras calculadas dos valores reais
// que a sensação aplica no modo (sensacoes.ts). Clicar aplica; a que vale agora fica acesa e a linha de baixo diz "<sensação> + ajustes".
import { comDica } from './dica.ts';
import { el } from './dom.ts';
import type { EstadoJanela } from './estado-janela.ts';
import { SENSACOES, aplicaveis, barras } from './sensacoes.ts';
import type { Barras, Sensacao } from './sensacoes.ts';

const LINHAS: readonly (readonly [keyof Barras, string])[] = [['duracao', 'duração'], ['batidas', 'batidas'], ['dano', 'dano'], ['ritmo', 'ritmo']];

interface Cartao { s: Sensacao; raiz: HTMLButtonElement; barras: Map<keyof Barras, HTMLElement> }

export class CartoesSensacao {
  private readonly cartoes: Cartao[] = [];
  private readonly rotulo = el('p', 'sens-rotulo');

  constructor(raiz: HTMLElement, aoClicar: (s: Sensacao) => void) {
    const grade = el('div', 'sensacoes');
    for (const s of SENSACOES) {
      const b = comDica(
        el('button', 'sens'), `${s.resumo}. Aplica ${Object.keys(s.valores).length} botões de uma vez; mexer num ajuste depois vira "${s.nome} + ajustes".`,
        s.nome
      );
      b.type = 'button';
      b.append(el('h4', '', s.nome), el('p', 'resumo', s.resumo));
      const mapa = new Map<keyof Barras, HTMLElement>();
      for (const [k, rotulo] of LINHAS) {
        const trilho = el('span', 'trilho'), preenche = el('i', '');
        trilho.append(preenche);
        mapa.set(k, preenche);
        const linha = el('div', 'barra');
        linha.append(el('span', '', rotulo), trilho);
        b.append(linha);
      }
      b.addEventListener('click', () => aoClicar(s));
      grade.append(b);
      this.cartoes.push({ s, raiz: b, barras: mapa });
    }
    raiz.append(grade, this.rotulo);
  }

  atualizar(e: EstadoJanela): void {
    const atual = e.sensacao();
    for (const c of this.cartoes) {
      const vazio = aplicaveis(c.s, e.desligados).length === 0;
      c.raiz.classList.toggle('ativa', c.s.id === atual.id);
      c.raiz.classList.toggle('travada', vazio);
      c.raiz.disabled = vazio;
      const b = barras(c.s, e.desligados);
      for (const [k, i] of c.barras) i.style.width = `${Math.round(b[k] * 100)}%`;
    }
    this.rotulo.textContent = e.preset === 'pura' ? 'Física pura: não existe camada arcade, nada para escolher' : `Sensação: ${e.rotulo()}${
      e.desligados.size > 0 ? ' · só o que este modo tem' : ''
    }`;
  }
}
