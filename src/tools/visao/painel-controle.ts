// claude---(configs-livres)
// Um controle do F1: o slider do Tweakpane (na faixa editável, mais larga que a medida: painel/faixa-ui.ts) e, ao lado, um campo numérico que
// aceita qualquer valor digitado (mesmo fora do slider). Fora da faixa medida do dado a linha ganha o aviso "fora da faixa medida".
import { foraDaMedida, siDaTela } from '../painel/faixa-ui.ts';
import { fmt } from '../painel/modelo.ts';
import type { Controle } from '../painel/modelo.ts';
import type { Ligado, Pasta_ } from './painel-tipos.ts';

/** Liga `c` na `pasta`; `mudar` recebe o valor novo em SI (do slider ou do campo). */
export function ligarControle(pasta: Pasta_, c: Controle, mudar: (si: number) => void): Ligado {
  const obj = { v: c.valorHumano };
  const f = c.faixa;
  const ligacao = pasta.addBinding(
    obj, 'v', f ? { label: c.rotulo, min: f.uiMin, max: f.uiMax, step: f.passo } : { label: c.rotulo, readonly: true, format: (x: number) => fmt(x) }
  );
  ligacao.element.title = c.dica;
  if (!f) return { c, obj, ligacao, campo: null };
  const campo = document.createElement('input');
  campo.type = 'number'; campo.step = 'any'; campo.className = 'painel-campo'; campo.value = fmt(c.valorHumano);
  campo.title = 'digite qualquer valor (mesmo fora do slider); fora da faixa medida o jogo avisa, mas usa';
  campo.addEventListener('change', () => {
    const x = Number(campo.value.replace(',', '.'));
    if (campo.value.trim() === '' || !Number.isFinite(x)) return;
    obj.v = x; ligacao.refresh(); mudar(siDaTela(f, x));
  });
  ligacao.element.appendChild(campo);
  ligacao.on('change', (ev) => { campo.value = fmt(ev.value); mudar(siDaTela(f, ev.value)); });
  return { c, obj, ligacao, campo };
}

/** O valor (SI) em uso na tela: slider, campo e as marcas (alterado e não salvo, fora da faixa medida). */
export function mostrarLigado(l: Ligado, si: number, alterada: boolean): void {
  const f = l.c.faixa;
  if (!f) return;
  l.obj.v = si * l.c.fator;
  l.ligacao.refresh();
  if (l.campo && document.activeElement !== l.campo) l.campo.value = fmt(l.obj.v);
  l.ligacao.element.classList.toggle('painel-alterado', alterada);
  l.ligacao.element.classList.toggle('painel-fora', foraDaMedida(si, f.minSi, f.maxSi));
}
