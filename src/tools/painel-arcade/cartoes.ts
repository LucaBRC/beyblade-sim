// claude---(janela-arcade)
// Os cartões dos beys, por tipo: foto (renderizada de public/modelos/<id>.glb, chega depois) e nome. Clique esquerdo
// escolhe o vermelho, clique direito escolhe o azul; a borda mostra quem está escolhido.
import { comDica } from './dica.ts';
import type { GrupoTipo } from './modelo.ts';

export type Lado = 0 | 1;

export class Cartoes {
  private readonly cartoes = new Map<string, HTMLElement>();

  constructor(raiz: HTMLElement, grupos: readonly GrupoTipo[], aoEscolher: (id: string, lado: Lado) => void) {
    for (const g of grupos) {
      const secao = document.createElement('section');
      secao.className = `grupo tipo-${g.tipo}`;
      const titulo = document.createElement('h3');
      titulo.textContent = `${g.titulo} · ${g.beys.length}`;
      const grade = document.createElement('div');
      grade.className = 'grade';
      for (const b of g.beys) {
        const c = comDica(document.createElement('button'), 'clique: vermelho · botão direito: azul', b.nome);
        c.className = 'bey';
        c.type = 'button';
        const foto = document.createElement('div');
        foto.className = 'foto carregando';
        const nome = document.createElement('span');
        nome.className = 'nome-bey';
        nome.textContent = b.nome;
        c.append(foto, nome);
        c.addEventListener('click', () => aoEscolher(b.id, 0));
        c.addEventListener('contextmenu', (e) => { e.preventDefault(); aoEscolher(b.id, 1); });
        grade.appendChild(c);
        this.cartoes.set(b.id, c);
      }
      secao.append(titulo, grade);
      raiz.appendChild(secao);
    }
  }

  /** Borda vermelha no vermelho, azul no azul (os dois no mesmo bey, se for o caso). */
  marcar(vermelho: string, azul: string): void {
    for (const [id, c] of this.cartoes) {
      c.classList.toggle('vermelho', id === vermelho);
      c.classList.toggle('azul', id === azul);
    }
  }

  /** A foto chegou (url null = sem .glb: fica a silhueta). */
  foto(id: string, url: string | null): void {
    const f = this.cartoes.get(id)?.querySelector<HTMLElement>('.foto');
    if (!f) return;
    f.classList.remove('carregando');
    if (url) f.style.backgroundImage = `url(${url})`;
    else f.classList.add('sem-foto');
  }
}
