// claude---(leva-lancador-cenario)
// A pose do bey e do lançador 3D ANTES do primeiro tick, lida do comando `lancar` do tick 0 (a mesma conta de src/sim/lancar.ts, só para o
// desenho: nada aqui volta ao sim). O corpo ainda não foi posto no estádio (está na origem, inativo), então a tela o desenha no ponto de
// lançamento enquanto o lançador o segura. Puro (só `three` para vetor e quatérnio; roda no Node).
import * as THREE from 'three';
import type { BeySpec } from '../../../sim/bey-spec.ts';
import type { LaunchParams } from '../../../sim/comandos.ts';

const CIMA = new THREE.Vector3(0, 1, 0);
/** folga entre o alto do bey e o piso do suporte do lançador, m */
export const FOLGA_TOPO = 0.0003;

export interface PoseDoPar {
  /** o corpo do bey (origem no centro de massa): posição e orientação do grupo da tela */
  readonly corpo: { readonly p: THREE.Vector3; readonly q: THREE.Quaternion };
  /** o lançador: origem no alto do bey, eixo do bey, +x do glb contra a direção do lançamento (o ripper sai para trás) */
  readonly lancador: { readonly p: THREE.Vector3; readonly q: THREE.Quaternion; readonly espelhado: boolean };
}

/**
 * `params`: o comando `lancar` do lado; `alturaDoChao`: ctx.chao.altura(x, z); `topo`: o y mais alto do bey no quadro do corpo (origem no
 * centro de massa), m. A empunhadura (+z do glb) fica para fora do estádio: se cairia para dentro, o lançador sai espelhado em z.
 */
export function poseDoLancamento(params: LaunchParams, spec: Pick<BeySpec, 'l' | 'ponta'>, alturaDoChao: number, topo: number): PoseDoPar {
  const d = new THREE.Vector3(Math.cos(params.direcao), 0, Math.sin(params.direcao));
  const u = d.clone().multiplyScalar(Math.sin(params.inclinacao)).addScaledVector(CIMA, Math.cos(params.inclinacao));
  // a mesma queda de src/sim/lancar.ts: a ponta com disco inclinada abaixa a borda
  const comDisco = spec.ponta.forma === 'flat' || spec.ponta.forma === 'borracha';
  const deficit = comDisco ? spec.ponta.raio * Math.abs(Math.sin(params.inclinacao)) - params.alturaQueda : 0;
  const queda = deficit > 0 ? params.alturaQueda + deficit : params.alturaQueda;
  const fundo = new THREE.Vector3(params.x, alturaDoChao + queda, params.z);
  const inclina = new THREE.Quaternion().setFromUnitVectors(CIMA, u);
  const corpo = {
    p: fundo.clone().addScaledVector(u, spec.l),
    q: inclina.clone().multiply(new THREE.Quaternion().setFromAxisAngle(CIMA, params.fase ?? 0)),
  };
  const guinada = new THREE.Quaternion().setFromAxisAngle(CIMA, Math.PI - params.direcao); // +x do glb → −d
  const empunhadura = new THREE.Vector3(Math.sin(params.direcao), 0, -Math.cos(params.direcao)); // +z do glb depois da guinada
  const espelhado = params.x * empunhadura.x + params.z * empunhadura.z < 0;
  return {
    corpo,
    lancador: { p: corpo.p.clone().addScaledVector(u, topo + FOLGA_TOPO), q: inclina.multiply(guinada), espelhado },
  };
}

/** O y mais alto do que se vê do bey (contorno ou glb) no quadro do grupo `raiz`, m; 0 se não há malha visível. */
export function topoDoBey(raiz: THREE.Object3D): number {
  raiz.updateMatrixWorld(true);
  const inversa = raiz.matrixWorld.clone().invert();
  let topo = -Infinity;
  const caixa = new THREE.Box3();
  raiz.traverseVisible((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const g = o.geometry as THREE.BufferGeometry;
    if (!g.boundingBox) g.computeBoundingBox();
    caixa.copy(g.boundingBox!).applyMatrix4(inversa.clone().multiply(o.matrixWorld));
    topo = Math.max(topo, caixa.max.y);
  });
  return Number.isFinite(topo) ? topo : 0;
}
