// claude---(selecao-hud)
// Ajudantes de DOM da seleção e do HUD: criar elemento e trocar texto só quando muda (o quadro roda a 60 Hz).

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, classe = '', texto = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto) e.textContent = texto;
  return e;
}

/** Troca o texto só se mudou (evita relayout a cada quadro). */
export function texto(e: HTMLElement, t: string): void {
  if (e.textContent !== t) e.textContent = t;
}

/** Liga ou desliga uma classe só se mudou. */
export function classe(e: HTMLElement, nome: string, ligada: boolean): void {
  if (e.classList.contains(nome) !== ligada) e.classList.toggle(nome, ligada);
}

/** Encaixa a tela fixa de 1600 × 900 (o tamanho dos mockups) na janela, centrada. */
export function encaixar(palco: HTMLElement): void {
  const k = Math.min(window.innerWidth / 1600, window.innerHeight / 900);
  palco.style.transform = `translate(-50%, -50%) scale(${k})`;
}
