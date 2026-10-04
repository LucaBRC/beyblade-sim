// claude---(painel-b)
// A seção "Em teste" no topo do Arcade: um interruptor por novidade (em-teste.ts) com a frase, a data e "desligado = como era antes".
// Fora do Arcade o interruptor trava com "não existe neste modo" (os grupos do preset ou os golpes). Itens cuja chave o catálogo não
// tem (novidade que ainda não entrou no master) nem aparecem.
import { el } from './dom.ts';
import { EM_TESTE, ligadoEm } from './em-teste.ts';
import type { ItemTeste } from './em-teste.ts';
import type { EstadoJanela } from './estado-janela.ts';
import type { Mensagem } from './protocolo.ts';

interface Linha { i: ItemTeste; raiz: HTMLElement; chave: HTMLInputElement; estado: HTMLElement; aviso: HTMLElement }

export class EmTeste {
  private readonly linhas: Linha[] = [];

  constructor(raiz: HTMLElement, e: EstadoJanela, enviar: (m: Mensagem[]) => void) {
    for (const i of EM_TESTE) {
      if (!e.sliders.some((s) => s.chave === i.chave)) continue;
      const linha = el('label', 'teste');
      const chave = el('input', 'interruptor');
      chave.type = 'checkbox';
      const texto = el('div', 'teste-texto');
      const estado = el('span', 'teste-estado'), aviso = el('span', 'aviso');
      const topo = el('div', 'topo');
      topo.append(el('b', 'nome', i.nome), el('span', 'data', i.data), estado);
      texto.append(topo, el('p', 'muda', `${i.frase} Desligado = como era antes.`));
      if (i.aviso) texto.append(el('p', 'aviso-plano', i.aviso));
      texto.append(aviso);
      linha.append(chave, texto);
      chave.addEventListener('change', () => enviar(e.alternarEmTeste(i)));
      raiz.append(linha);
      this.linhas.push({ i, raiz: linha, chave, estado, aviso });
    }
  }

  atualizar(e: EstadoJanela): void {
    for (const l of this.linhas) {
      const off = e.desligados.has(l.i.chave), on = !off && ligadoEm(l.i, e.valores[l.i.chave]);
      l.chave.checked = on;
      l.chave.disabled = off;
      l.raiz.classList.toggle('travado', off);
      l.raiz.classList.toggle('ligado', on);
      l.estado.textContent = off ? '—' : on ? 'LIGADO' : 'desligado';
      l.aviso.textContent = off ? 'não existe neste modo' : '';
    }
  }
}
