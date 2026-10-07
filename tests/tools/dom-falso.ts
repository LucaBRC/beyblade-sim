// claude---(comparacao-3d)
// Um DOM mínimo e permissivo para testar a seleção sem navegador (o Vitest daqui não tem jsdom): cada elemento guarda filhos, classes (pela `className`),
// ouvintes e o que for atribuído; `querySelector` devolve (e guarda) um elemento por seletor, então o código que mexe em `img`, `b`, `.n`... segue sem
// quebrar. Só serve para conferir ESTRUTURA e CHAMADAS (quantos cartões, que ouvinte, que classe), não layout.

type Ouvinte = (e?: unknown) => void;

export class NoFalso {
  [campo: string]: unknown;
  className = '';
  innerHTML = '';
  textContent = '';
  readonly filhos: NoFalso[] = [];
  readonly style: Record<string, string> = {};
  readonly dataset: Record<string, string | undefined> = {};
  readonly ouvintes = new Map<string, Ouvinte[]>();
  /** quantas vezes o HTML interno foi reescrito (a comparação refaz o HTML quando a chave muda) */
  escritas = 0;
  private html = '';
  private readonly porSeletor = new Map<string, NoFalso>();
  readonly classList = {
    contains: (n: string): boolean => this.className.split(/\s+/).includes(n),
    add: (n: string): void => { if (!this.classList.contains(n)) this.className = `${this.className} ${n}`.trim(); },
    remove: (n: string): void => { this.className = this.className.split(/\s+/).filter((c) => c && c !== n).join(' '); },
    toggle: (n: string, on?: boolean): boolean => {
      const v = on ?? !this.classList.contains(n);
      if (v) this.classList.add(n); else this.classList.remove(n);
      return v;
    },
  };

  readonly tag: string;

  constructor(tag: string) {
    this.tag = tag;
    Object.defineProperty(this, 'innerHTML', { get: () => this.html, set: (v: string) => { this.html = v; this.escritas++; } });
  }

  append(...nos: NoFalso[]): void { this.filhos.push(...nos); }
  appendChild(no: NoFalso): NoFalso { this.filhos.push(no); return no; }
  replaceChildren(...nos: NoFalso[]): void { this.filhos.length = 0; this.filhos.push(...nos); }
  insertAdjacentHTML(): void {}
  addEventListener(tipo: string, f: Ouvinte): void { this.ouvintes.set(tipo, [...(this.ouvintes.get(tipo) ?? []), f]); }
  /** o que o navegador faria ao receber o evento: chama os ouvintes registrados */
  disparar(tipo: string, e?: unknown): void { for (const f of this.ouvintes.get(tipo) ?? []) f(e); }
  querySelector(seletor: string): NoFalso {
    let n = this.porSeletor.get(seletor);
    if (!n) { n = new NoFalso('x'); this.porSeletor.set(seletor, n); }
    return n;
  }
  querySelectorAll(): NoFalso[] { return []; }
  closest(): null { return null; }
  remove(): void {}
  focus(): void {}
  blur(): void {}
  select(): void {}
  scrollIntoView(): void {}
  getContext(): null { return null; }
  getBoundingClientRect(): Record<string, number> { return { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }; }
  getAttribute(): null { return null; }
  setAttribute(): void {}
}

/** Todos os descendentes (profundidade) cuja `className` tem a classe `nome`. */
export function achar(raiz: NoFalso, nome: string): NoFalso[] {
  const saida: NoFalso[] = [];
  const ir = (n: NoFalso): void => { if (n.classList.contains(nome)) saida.push(n); n.filhos.forEach(ir); };
  ir(raiz);
  return saida;
}

/** Põe `document`, `window` e `requestAnimationFrame` falsos no ambiente do teste; devolve a função que desfaz. */
export function instalarDomFalso(): () => void {
  const g = globalThis as Record<string, unknown>;
  const antes = { document: g['document'], window: g['window'], raf: g['requestAnimationFrame'] };
  g['document'] = { createElement: (tag: string) => new NoFalso(tag) };
  g['window'] = { addEventListener: () => {}, innerWidth: 1600, innerHeight: 900 };
  g['requestAnimationFrame'] = () => 0;
  return () => { g['document'] = antes.document; g['window'] = antes.window; g['requestAnimationFrame'] = antes.raf; };
}
