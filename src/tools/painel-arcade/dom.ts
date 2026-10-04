// claude---(painel-b)
// Ajudantes de DOM da janela arcade (os cartões de sensação, o ajuste fino e o Avançado usam).
export const el = <K extends keyof HTMLElementTagNameMap>(tag: K, classe: string, texto = ''): HTMLElementTagNameMap[K] => {
  const x = document.createElement(tag);
  x.className = classe;
  if (texto) x.textContent = texto;
  return x;
};

/** Posição horizontal (0 a 1) sobre o trilho de um slider, descontando o meio do botão (8 px de cada lado). */
export const sobreTrilho = (fracao: number): string => `calc(8px + (100% - 16px) * ${Math.min(1, Math.max(0, fracao))})`;
