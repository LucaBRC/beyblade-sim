// claude---(vfx-opus)
// Custo de uma direção na GPU de verdade (?medir=A|B|C|0&cena=rastro, tela cheia 1920×1080): uma batalha carregada de
// propósito (os dois beys andando, poeira contínua, um choque forte a cada 0,4 s, fortíssimo a cada 1,2 s, borracha,
// raspão de parede e um ring-out a cada 2 s), muito mais densa que uma batalha real. Mede por quadro o tempo de GPU do
// render (EXT_disjoint_timer_query_webgl2, como src/tools/diag/quadros/gpu.js) e o JS do VFX (motor + escrita dos
// buffers). Pareado: os quadros alternam com e sem a direção (camadas e bloom) na mesma página, e o custo é a diferença
// das medianas; o clock da GPU varia mais entre rodadas que a diferença entre as direções. Resultado em window.__resultado.

import type * as THREE from 'three';
import type { PosProcesso } from '../vfx/posprocesso.ts';
import type { MotorDirecoes } from '../vfx/direcoes/motor.ts';
import type { TelaDirecoes } from '../vfx/direcoes/tela-direcoes.ts';
import type { Nivel } from '../vfx/niveis.ts';
import { evento } from './cenas.ts';
import type { Cena } from './cenas.ts';

export interface Medicao {
  readonly renderer: THREE.WebGLRenderer; readonly pos: PosProcesso; readonly motor: MotorDirecoes; readonly tela: TelaDirecoes;
  readonly camera: THREE.PerspectiveCamera; readonly posar: (t: number) => void; readonly andar: (t: number) => void;
  readonly olhar: () => void; readonly cenas: readonly Cena[]; readonly direcao: string;
  /** liga (true) ou desliga a direção no quadro: camadas visíveis e bloom */
  readonly ligar: (sim: boolean) => void;
}

const QUADROS = 900, PASSO = 1 / 120;
const pc = (o: readonly number[], x: number): number => o.length ? o[Math.min(o.length - 1, Math.floor(o.length * x))]! : 0;
const r2 = (x: number): number => Math.round(x * 100) / 100;

export async function medirGpu(o: Medicao): Promise<void> {
  const gl = o.renderer.getContext() as WebGL2RenderingContext, ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const gpuNome = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '?';
  o.camera.position.set(0, 0.42, 0.42); o.camera.lookAt(0, 0.02, 0);
  const gpu: number[] = [], sem: number[] = [], js: number[] = [], pend: [WebGLQuery, boolean][] = [];
  let t = 0, maxVivas = 0, prox = 0.2;
  const k = 1 / Math.sqrt(1.25);
  await new Promise<void>((fim) => {
    let q = 0;
    const quadro = (): void => {
      const a = performance.now();
      t += PASSO;
      while (t >= prox) { // a agenda de eventos, além da poeira e do rastro que a cena já manda
        const n = Math.round(prox / 0.4);
        const nivel = (n % 3 === 0 ? 4 : 3) as Nivel, mat = n % 4 === 1 ? (['borracha', 'metal'] as const) : (['metal', 'metal'] as const);
        o.motor.evento(evento('choque', prox, 0.01 * (n % 5), 0.026, -0.01 * (n % 3), [-1, 0, 0], 'bey-bey', mat, 0, 1), nivel);
        o.motor.evento(evento('contato', prox, -0.16, 0.05, 0.03, [1, 0.2, 0], 'roda-chao', ['metal', 'plastico'], 0, -1, 2), 3);
        if (n % 5 === 0) o.motor.evento(evento('saiu', prox, 0.15, 0.04, 0.1, [0.83 * k, 0.5 * k, 0.55 * k], 'saiu', ['metal', 'metal'], 1, -1));
        prox += 0.4;
      }
      for (let i = 0; i < 6; i++) o.motor.evento(
        evento('contato', t, -0.16, 0.05, 0.03 + i * 0.002, [1, 0.2, 0], 'roda-chao', ['metal', 'plastico'], 0, -1, 2), 1
      );
      o.andar(t);
      const com = q % 2 === 0;
      o.tela.escrever(t, o.camera, innerHeight);
      o.ligar(com);
      js.push(performance.now() - a);
      maxVivas = Math.max(maxVivas, o.motor.luz.n + o.motor.materia.n + o.motor.frente.n);
      const qq = ext ? gl.createQuery() : null;
      if (qq && ext) gl.beginQuery(ext.TIME_ELAPSED_EXT, qq);
      o.pos.render();
      if (qq && ext) { gl.endQuery(ext.TIME_ELAPSED_EXT); pend.push([qq, com]); }
      while (ext && pend.length && gl.getQueryParameter(pend[0]![0], gl.QUERY_RESULT_AVAILABLE)) {
        const [p, c] = pend.shift()!;
        if (!gl.getParameter(ext.GPU_DISJOINT_EXT) && q > 60) (c ? gpu : sem).push(gl.getQueryParameter(p, gl.QUERY_RESULT) / 1e6);
        gl.deleteQuery(p);
      }
      if (++q < QUADROS) requestAnimationFrame(quadro); else fim();
    };
    requestAnimationFrame(quadro);
  });
  const g = [...gpu].sort((x, y) => x - y), b = [...sem].sort((x, y) => x - y), j = [...js.slice(60)].sort((x, y) => x - y);
  const r = { direcao: o.direcao, gpuNome, tela: `${innerWidth}x${innerHeight}`, quadros: g.length, gpuP50: r2(pc(g, 0.5)), gpuP95: r2(pc(g, 0.95)),
    gpuP99: r2(pc(g, 0.99)),
    gpuMax: r2(g[g.length - 1] ?? 0), baseP50: r2(pc(b, 0.5)), baseP95: r2(pc(b, 0.95)), deltaP50: r2(pc(g, 0.5) - pc(b, 0.5)),
    deltaP95: r2(pc(g, 0.95) - pc(b, 0.95)), jsP50: r2(pc(j, 0.5)), jsP99: r2(pc(j, 0.99)), particulasMax: maxVivas, semTimer: !ext };
  (window as unknown as { __resultado: unknown }).__resultado = r;
  (document.getElementById('saida') as HTMLDivElement).textContent = JSON.stringify(r, null, 1);
}
