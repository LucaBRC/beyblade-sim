// claude---(vfx-desempenho)
// Patch da medida (--patch): registra cada quadro em que o three cria programa de shader novo (primeiro uso de um
// material/variante), com o tempo de parede do Vfx.render daquele quadro. window.__compilas: [{ t, ms, novos }].
const { Vfx } = await import('/src/tools/visao/vfx/vfx.ts');
const render = Vfx.prototype.render, t0 = performance.now();
window.__compilas = [];
Vfx.prototype.render = function () {
  const info = this.o.renderer.info, antes = new Set(info.programs), a = performance.now();
  render.call(this);
  const ms = performance.now() - a;
  const novos = info.programs.filter((p) => !antes.has(p)).map((p) => p.name || p.type || '?');
  if (novos.length) window.__compilas.push({ t: Math.round(a - t0), ms: Math.round(ms), novos: novos.join(',') });
};
