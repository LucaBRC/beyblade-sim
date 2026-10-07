// claude---(selecao-hud)
// Comparação 1P × 2P da oficina (mockup selecao-c), aberta pela tecla Tab por cima da grade: peças com massa, massa
// total em barra (escala do bey mais pesado do jogo), altura da roda, giro, modos e troca de ponta.
import { classe, el } from './dom.ts';
import { barraAtributo, chaveAtributos, escalaTexto } from './atributos.ts'; // claude---(selecao-atributos)
import type { AtributosDaFicha } from './atributos.ts'; // claude---(selecao-atributos)
import { NOME_TIPO, num } from './ficha.ts';
import type { Ficha } from './ficha.ts';
import type { Retratos } from './retratos.ts';
import type { Vista3dDaComparacao } from './comparacao-3d.ts'; // claude---(comparacao-3d)

export class Comparacao {
  readonly raiz: HTMLDivElement;
  private readonly maisPesado: number;
  private chave = '';

  // claude---(comparacao-3d) `vista3d`: a vista de lado do glb (toggle arcade.selecao.comparacao3d); ausente ou desligada, a comparação é a de sempre
  private readonly vista3d: Vista3dDaComparacao | undefined;

  constructor(fichas: Iterable<Ficha>, vista3d?: Vista3dDaComparacao) {
    this.vista3d = vista3d;
    this.raiz = el('div', 'comp');
    let m = 0;
    for (const f of fichas) m = Math.max(m, f.massaG);
    this.maisPesado = m;
  }

  get aberta(): boolean { return this.raiz.classList.contains('on'); }
  alternar(on = !this.aberta): void {
    classe(this.raiz, 'on', on);
    if (!on && this.vista3d) { this.vista3d.fechar(); this.chave = ''; } // claude---(comparacao-3d) solta a GPU; o próximo Tab redesenha com os canvases
  }

  // claude---(selecao-atributos) `atr`: ATK/DEF/STA de cada lado (atributos.ts), lado a lado; entram na chave de redesenho
  mostrar(
    a: Ficha, b: Ficha, r: Retratos, modos: readonly [string, string], atr: readonly [AtributosDaFicha | null, AtributosDaFicha | null] = [null, null]
  ): void {
    const chave = `${a.id}|${b.id}|${modos.join('|')}|${r.temFoto(a.id)}|${r.temFoto(b.id)}|${atr.map(chaveAtributos).join('|')}` // claude---(comparacao-3d)
      + `|${this.vista3d?.ativa ?? false}`;
    if (chave === this.chave) return;
    this.chave = chave;
    const linha = (rot: string, f: (x: Ficha, lado: 0 | 1) => string): string => `<tr><td>${rot}</td><td>${f(a, 0)}</td><td>${f(b, 1)}</td></tr>`;
    const peca = (i: number) => (x: Ficha): string => {
      const p = x.pecas[i]!;
      return p.nome === null ? '<span style="color:#6c7288;font-style:italic">não tem (fundo 4D)</span>' : `${p.nome}<small>${num(p.massaG)} g</small>`;
    };
    const dif = a.massaG - b.massaG;
    const massa = (x: Ficha, lado: 0 | 1): string => {
      const mais = (lado === 0 ? dif : -dif) > 0.05 ? `<span class="mais">+${num(Math.abs(dif))}</span>` : '';
      return `<b style="font:700 17px Bahnschrift">${num(x.massaG)} g</b>${mais}<div class="barra b${lado + 1}"><i style="width:${
        (100 * x.massaG) / this.maisPesado
      }%"></i></div>`;
    };
    const foto = (x: Ficha, lado: 0 | 1): string =>
      `<div class="f${lado + 1}${r.temFoto(x.id) ? '' : ' gerado'}"><span>${lado + 1}P</span><img alt="" src="${r.url(x.id)}"></div>`;
    const giro = (x: Ficha, lado: 0 | 1): string => `${x.sentido} · ${x.modos.length ? `modo ${modos[lado]} (${lado === 0 ? 'K' : 'Shift+K'})` : 'sem modos'}`;
    const troca = (x: Ficha): string => (x.trocaRpm.length ? `abaixo de ${x.trocaRpm.join(' e ')} rpm` : '—');
    // claude---(selecao-atributos) uma linha por atributo, a barra de cada lado na escala piso–teto
    const atributo = (i: 0 | 1 | 2) => (_x: Ficha, lado: 0 | 1): string => { const l = atr[lado]?.linhas[i]; return l ? barraAtributo(l) : '—'; };
    const linhasAtr = atr[0] && atr[1] ? `${linha('ataque', atributo(0))}${linha('defesa', atributo(1))}${linha('stamina', atributo(2))}` : '';
    const escalaAtr = atr[0] ? ` ATK/DEF/STA: os da batalha (peças no modo + ajuste), barra de ${escalaTexto(atr[0])}.` : '';
    this.raiz.innerHTML = `<h2>COMPARAÇÃO · 1P × 2P<small>Tab fecha · números de data/beys e data/parts</small></h2>
      <div class="fotos"><div></div>${foto(a, 0)}${foto(b, 1)}</div>
      <table>
        ${linha('', (x) => `<span style="font:700 17px Bahnschrift">${x.nome} <span style="color:#ffd23f;font-size:13px">${x.combo}</span></span>`)}
        ${linha('tipo', (x) => `<span class="chip ${x.tipo}">${NOME_TIPO[x.tipo]}</span>`)}${linhasAtr}
        ${linha('face', peca(0))}${linha('clear wheel', peca(1))}${linha('metal wheel', peca(2))}${linha('track', peca(3))}${linha('ponta', peca(4))}
        ${linha('massa', massa)}
        ${linha('altura da roda', (x) => `${num(x.alturaDaRodaMm)} mm`)}
        ${linha('giro / modo K', giro)}
        ${linha('troca de ponta', troca)}
      </table>
      <div class="rodp">Barra de massa na escala do mais pesado do jogo (${num(this.maisPesado)} g). Massa = soma das peças; a altura da roda é a
      da base da roda de metal acima do fundo da ponta. Bey com modos troca com K / Shift+K ou clicando no painel do lado.${escalaAtr}</div>`;
    this.vista3d?.aoDesenhar(this.raiz, [a.id, b.id]); // claude---(comparacao-3d) os canvases voltam aos retratos (o innerHTML os soltou)
  }
}
