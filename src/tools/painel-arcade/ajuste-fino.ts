// claude---(painel-b)
// O "Ajuste fino": os controles nomeados (controles-nomeados.ts). Cada um tem o slider com as posições nomeadas marcadas embaixo e passo
// contínuo entre elas, o valor em unidade de jogo e a estimativa (estimativas.ts, marcada "estimativa"), a linha "o que muda", a marca do
// padrão do preset com o botão que volta só aquele controle, e o travado quando o preset desliga o grupo.
import { CONTROLES, maxX, nomeEm } from './controles-nomeados.ts';
import type { Controle } from './controles-nomeados.ts';
import { comDica } from './dica.ts';
import { el, sobreTrilho } from './dom.ts';
import type { EstadoJanela } from './estado-janela.ts';
import { leitura } from './estimativas.ts';
import type { Mensagem } from './protocolo.ts';
import { textoDe } from './textos.ts';

interface Linha {
  c: Controle; raiz: HTMLElement; entrada: HTMLInputElement; nome: HTMLElement; valor: HTMLElement; estim: HTMLElement; aviso: HTMLElement; padrao: HTMLElement;
  volta: HTMLButtonElement
}

export class AjusteFino {
  private readonly linhas: Linha[] = [];

  /** `enviar`: manda as mensagens ao canal e redesenha. */
  constructor(raiz: HTMLElement, e: EstadoJanela, enviar: (m: Mensagem[]) => void) {
    for (const c of CONTROLES) {
      const n = maxX(c);
      const raizC = el('div', 'ctl');
      const nome = el('span', 'nome', c.nome), valor = el('span', 'valor');
      const volta = comDica(el('button', 'volta', 'padrão'), 'volta só este controle ao valor de partida do preset', c.nome);
      volta.type = 'button';
      const topo = el('div', 'topo');
      topo.append(nome, el('span', 'marca', 'alterado'), valor, volta);
      const entrada = el('input', 'slider');
      entrada.type = 'range'; entrada.min = '0'; entrada.max = String(n); entrada.step = '0.01';
      const padrao = el('span', 'padrao-marca');
      padrao.title = 'valor de partida do preset';
      const trilho = el('div', 'trilho-ctl');
      trilho.append(entrada, padrao);
      const posicoes = el('div', 'posicoes');
      c.posicoes.forEach((p, i) => { const t = el('span', '', p.nome); t.style.left = sobreTrilho(i / n); posicoes.append(t); });
      const estim = el('span', 'estim'), aviso = el('span', 'aviso');
      const info = el('div', 'info');
      info.append(estim, aviso);
      raizC.append(topo, trilho, posicoes, info, el('p', 'muda', c.muda));
      raiz.append(raizC);
      entrada.addEventListener('pointerdown', () => { e.arrastando = true; });
      entrada.addEventListener('input', () => { enviar(e.aplicarControle(c, Number(entrada.value))); });
      entrada.addEventListener('change', () => { e.arrastando = false; enviar(e.aplicarControle(c, Number(entrada.value), true)); });
      volta.addEventListener('click', () => enviar(e.voltar(c.chaves)));
      this.linhas.push({ c, raiz: raizC, entrada, nome, valor, estim, aviso, padrao, volta });
    }
  }

  atualizar(e: EstadoJanela): void {
    for (const l of this.linhas) {
      const trava = e.travadoDe(l.c), total = trava === 'total';
      const x = e.posicao(l.c), n = maxX(l.c);
      const lido = leitura(l.c, e.valores, e.padroes, e.desligados);
      l.raiz.classList.toggle('travado', total);
      l.raiz.classList.toggle('alterado', e.controleMudou(l.c));
      l.entrada.disabled = total;
      l.volta.disabled = total || !e.controleMudou(l.c);
      if (!e.arrastando) l.entrada.value = String(x);
      l.valor.textContent = total ? '—' : `${nomeEm(l.c, x)} · ${lido.valor}`;
      l.estim.textContent = total ? '' : lido.estimativa ? `${lido.estimativa} (estimativa)` : '';
      l.aviso.textContent = total ? 'não existe neste modo' : trava === 'parcial' ? `neste modo só conta: ${
        l.c.chaves.filter((k) => !e.desligados.has(k)).map((k) => textoDe(k).nome).join(', ')
      }` : '';
      const p = e.posicaoPadrao(l.c);
      l.padrao.style.display = p === null || total ? 'none' : '';
      if (p !== null) l.padrao.style.left = sobreTrilho(p / n);
    }
  }
}
