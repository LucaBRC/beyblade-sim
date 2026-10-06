// claude---(configs-livres)
// Os tipos do Tweakpane que o painel F1 usa (saíram de painel.ts pelo limite de 200 linhas).
import type { Controle } from '../painel/modelo.ts';

// O Tweakpane 4.0.5 declara os tipos sobre `@tweakpane/core`, que não está instalado (só o pacote `tweakpane`, MIT):
// aqui vai o pedaço da API que o painel usa, e o `Pane` é visto por ele.
export interface Ligacao { refresh(): void; element: HTMLElement; on(ev: 'change', f: (e: { value: number }) => void): unknown }
export interface Pasta_ {
  addBinding(o: object, k: string, p: object): Ligacao;
  addFolder(p: { title: string; expanded: boolean }): Pasta_;
  addButton(p: { title: string }): { on(ev: 'click', f: () => void): unknown };
}
export interface Ligado { c: Controle; obj: { v: number }; ligacao: Ligacao; campo: HTMLInputElement | null }

