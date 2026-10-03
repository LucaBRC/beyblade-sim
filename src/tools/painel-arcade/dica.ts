// claude---(janela-arcade)
// O hover da janela arcade: um balão só, que segue o mouse sobre qualquer elemento com `data-dica` (e `data-titulo`).
// O `title` nativo demora a aparecer e corta texto longo; este mostra a descrição inteira na hora.

export function ligarDicas(balao: HTMLElement): void {
  let alvo: HTMLElement | null = null;
  const posicionar = (x: number, y: number): void => {
    const r = balao.getBoundingClientRect();
    const esquerda = Math.min(x + 16, window.innerWidth - r.width - 8);
    const topo = y + 18 + r.height > window.innerHeight - 8 ? y - r.height - 12 : y + 18;
    balao.style.left = `${Math.max(8, esquerda)}px`;
    balao.style.top = `${Math.max(8, topo)}px`;
  };
  document.addEventListener('mouseover', (e) => {
    const el = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-dica]') : null;
    if (el === alvo) return;
    alvo = el;
    if (!el) { balao.classList.remove('visivel'); return; }
    balao.replaceChildren();
    const titulo = el.dataset.titulo;
    if (titulo) {
      const t = document.createElement('strong');
      t.textContent = titulo;
      balao.appendChild(t);
    }
    const p = document.createElement('p');
    p.textContent = el.dataset.dica ?? '';
    balao.appendChild(p);
    balao.classList.add('visivel');
    posicionar(e.clientX, e.clientY);
  });
  document.addEventListener('mousemove', (e) => { if (alvo) posicionar(e.clientX, e.clientY); });
}

/** Põe o hover num elemento. */
export function comDica<T extends HTMLElement>(el: T, dica: string, titulo?: string): T {
  el.dataset.dica = dica;
  if (titulo) el.dataset.titulo = titulo;
  return el;
}
