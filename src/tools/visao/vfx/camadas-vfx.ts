// claude---(a1-colunas)
// As quatro camadas instanciadas do VFX (faísca, brilho, anel, fumaça): geometria e material (saiu de vfx.ts pelo limite de 200 linhas).
import * as THREE from 'three';
import { CamadaInstanciada } from './camada.ts';
import type { Camadas } from './receitas.ts';

export function criarCamadas(c: Camadas): CamadaInstanciada[] {
  const aditivo = (): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial(
    { blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false }
  );
  const fumaca = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.35, depthWrite: false });
  const anel = aditivo();
  anel.side = THREE.DoubleSide;
  return [
    new CamadaInstanciada(c.faiscas, new THREE.BoxGeometry(1, 1, 1), aditivo(), 'faisca', true),
    new CamadaInstanciada(c.brilhos, new THREE.IcosahedronGeometry(1, 1), aditivo(), 'esfera', true),
    new CamadaInstanciada(c.aneis, new THREE.RingGeometry(0.82, 1, 40), anel, 'anel', true),
    new CamadaInstanciada(c.fumacas, new THREE.IcosahedronGeometry(1, 1), fumaca, 'esfera', false),
  ];
}
