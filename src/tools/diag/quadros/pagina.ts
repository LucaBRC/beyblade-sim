// claude---(vfx-desempenho)
// O lado da página da medida de quadros (quadros.ts injeta como texto, antes do main da visão). Embrulha o
// requestAnimationFrame para cronometrar o JS do laço `quadro` e expõe `__medir(s)`: tempo entre quadros, JS por
// quadro, long tasks e partículas. `perdidos` = intervalos acima de 1,5× a mediana (vsync perdido; o monitor do dono é 164 Hz). Rodada que acaba é repetida
// (Shift+R, mesma semente); os 5 quadros depois de
// cada relance saem da conta e o pior deles vai à parte (`relance`), porque relançar recria os modelos.
// `travas`: intervalos > 50 ms entre dois `quadro` desde a carga (pega a do 1º glb, antes da janela de medida).

export const INJETADO = `(() => {
  const raf = window.requestAnimationFrame.bind(window);
  const q = window.__q = { js: 0 };
  window.requestAnimationFrame = (f) => raf((t) => {
    if (f.name !== 'quadro') return f(t);
    const a = performance.now(); f(t); q.js = performance.now() - a;
    q.inicio ??= Math.round(a); // 1º quadro da batalha, ms desde a navegação
    if (a - (q.ult ?? a) > 50) (q.travas ??= []).push([Math.round(a), Math.round(a - q.ult)]); // [quando, ms], desde a carga
    q.ult = a;
  });
  const pc = (o, x) => o.length ? o[Math.min(o.length - 1, Math.floor(o.length * x))] : 0;
  const hud = () => document.getElementById('hud')?.textContent ?? '';
  window.__medir = (s) => new Promise((fim) => {
    const dt = [], js = [], lt = [];
    let t = performance.now(), sujos = 0, relance = 0, relances = 0, part = 0;
    const t0 = t;
    if (window.__gpuMs) window.__gpuMs.length = 0;
    const ob = new PerformanceObserver((l) => { for (const e of l.getEntries()) lt.push(e.duration); });
    try { ob.observe({ type: 'longtask' }); } catch {}
    const passo = (n) => {
      const d = n - t; t = n;
      const h = hud(), m = /([0-9]+) part/.exec(h);
      if (m) part = Math.max(part, Number(m[1]));
      if (sujos > 0) { sujos--; relance = Math.max(relance, d); }
      else { dt.push(d); js.push(q.js); }
      if (h.includes('encerrou') && sujos === 0) {
        window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyR', shiftKey: true }));
        sujos = 5; relances++;
      }
      if (n - t0 < s * 1000) return raf(passo);
      ob.disconnect();
      const o = [...dt].sort((a, b) => a - b), j = [...js].sort((a, b) => a - b), r1 = (x) => Math.round(x * 10) / 10;
      const g = [...(window.__gpuMs ?? [])].sort((a, b) => a - b);
      const travas = (q.travas ?? []).splice(0);
      fim({ inicio: q.inicio, travas: JSON.stringify(travas), ...(g.length ? { gpuP50: r1(pc(g, 0.5)), gpuP99: r1(pc(g, 0.99)), gpuMax: r1(g[g.length - 1]) } : {}), quadros: dt.length, p50: r1(pc(o, 0.5)), p95: r1(pc(o, 0.95)), p99: r1(pc(o, 0.99)), max: r1(o[o.length - 1] ?? 0),
        perdidos: o.filter((x) => x > 1.5 * pc(o, 0.5)).length, acima33: o.filter((x) => x > 33).length, acima50: o.filter((x) => x > 50).length,
        jsP50: r1(pc(j, 0.5)), jsP99: r1(pc(j, 0.99)), jsP999: r1(pc(j, 0.999)), jsMax: r1(j[j.length - 1] ?? 0),
        longTasks: lt.length, ltMax: r1(Math.max(0, ...lt)), particulas: part, relances, relanceMax: r1(relance) });
    };
    raf(passo);
  });
})();`;
