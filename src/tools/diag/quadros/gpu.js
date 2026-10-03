// claude---(vfx-desempenho)
// Patch da medida (--patch): cronometra na GPU o Vfx.render (cena + bloom) com EXT_disjoint_timer_query_webgl2,
// sem travar o pipeline (o resultado chega uns quadros depois). __medir lê window.__gpuMs a cada quadro.
const gl = document.querySelector('canvas').getContext('webgl2');
const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
if (!ext) throw new Error('sem EXT_disjoint_timer_query_webgl2');
const { Vfx } = await import('/src/tools/visao/vfx/vfx.ts');
const render = Vfx.prototype.render, pendentes = [];
window.__gpuMs = [];
Vfx.prototype.render = function () {
  const q = gl.createQuery();
  gl.beginQuery(ext.TIME_ELAPSED_EXT, q);
  render.call(this);
  gl.endQuery(ext.TIME_ELAPSED_EXT);
  pendentes.push(q);
  while (pendentes.length && gl.getQueryParameter(pendentes[0], gl.QUERY_RESULT_AVAILABLE)) {
    const p = pendentes.shift();
    if (!gl.getParameter(ext.GPU_DISJOINT_EXT)) window.__gpuMs.push(gl.getQueryParameter(p, gl.QUERY_RESULT) / 1e6);
    gl.deleteQuery(p);
  }
};
