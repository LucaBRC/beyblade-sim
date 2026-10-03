// claude---(vfx-desempenho)
// Patch da medida (--patch): registra cada quadro em que o three cria programa de shader novo (primeiro uso de um
// material/variante) ou usa pela 1ª vez um programa já compilado (primeiroUso: onFirstUse trava até o link),
// com o tempo de parede do Vfx.render daquele quadro. window.__compilas: [{ t, ms, novos, primeiroUso }].
const { Vfx } = await import('/src/tools/visao/vfx/vfx.ts');
const render = Vfx.prototype.render, t0 = performance.now();
window.__compilas = [];
Vfx.prototype.render = function () {
  const info = this.o.renderer.info, antes = new Set(info.programs), a = performance.now(), usados = [];
  for (const p of info.programs) if (!p.__usado) { const g = p.getUniforms; p.getUniforms = function () { usados.push(p.name || '?'); p.__usado = 1; p.getUniforms = g; return g.call(this); }; }
  render.call(this);
  const ms = performance.now() - a;
  const novos = info.programs.filter((p) => !antes.has(p)).map((p) => p.name || p.type || '?');
  if (novos.length || usados.length) window.__compilas.push({ t: Math.round(a), ms: Math.round(ms), novos: novos.join(','), primeiroUso: usados.join(',') });
};
