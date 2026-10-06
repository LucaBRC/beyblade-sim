// claude---(vfx-quarks)
// Criação e configuração dos 9 ParticleSystems pré-alocados para a camada Quarks.

import * as THREE from 'three';
import {
  ApplyForce,
  Bezier,
  ColorOverLife,
  ConeEmitter,
  ConstantValue,
  Gradient,
  IntervalValue,
  ParticleSystem,
  PiecewiseBezier,
  PointEmitter,
  RenderMode,
  SizeOverLife,
  SphereEmitter,
  Vector3,
} from 'three.quarks';
import { obterTextura } from './texturas.ts';

export interface ColecaoSistemasQuarks {
  readonly faiscas: ParticleSystem;
  readonly clarao: ParticleSystem;
  readonly anel: ParticleSystem;
  readonly corte: ParticleSystem;
  readonly estrelas: ParticleSystem;
  readonly fumaca: ParticleSystem;
  readonly detrito: ParticleSystem;
  readonly queimado: ParticleSystem;
  readonly rastro: ParticleSystem;
  readonly todos: readonly ParticleSystem[];
}

export function criarSistemasQuarks(): ColecaoSistemasQuarks {
  const zero = new ConstantValue(0);

  // 1. Faíscas balísticas com cauda (esfriam do branco ao vermelho via gravidade)
  const faiscas = new ParticleSystem({
    duration: 1, looping: false, worldSpace: true, emissionOverTime: zero,
    renderMode: RenderMode.StretchedBillBoard,
    rendererEmitterSettings: { speedFactor: 0.08, lengthFactor: 2.2 },
    startLife: new IntervalValue(0.28, 0.48), startSpeed: new IntervalValue(1.5, 3.2),
    startSize: new ConstantValue(0.022), shape: new ConeEmitter({ radius: 0.003, angle: Math.PI / 2.5 }),
    material: new THREE.MeshBasicMaterial({ map: obterTextura('faisca'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
    behaviors: [
      new ApplyForce(new Vector3(0, -1, 0), new ConstantValue(9.8)),
      new ColorOverLife(
        new Gradient(
          [[new Vector3(1, 1, 0.95), 0], [new Vector3(1, 0.85, 0.25), 0.25], [new Vector3(1, 0.35, 0.04), 0.6], [new Vector3(0.6, 0.06, 0.01), 1]],
          [[1, 0], [1, 0.7], [0, 1]]
        )
      ),
      new SizeOverLife(new PiecewiseBezier([[new Bezier(1, 0.9, 0.4, 0.1), 0]])),
    ],
  });

  // 2. Clarão curto no ponto de impacto (rápido, sem mancha branca duradoura)
  const clarao = new ParticleSystem({
    duration: 1, looping: false, worldSpace: true, emissionOverTime: zero,
    renderMode: RenderMode.BillBoard, startLife: new ConstantValue(0.045), startSpeed: zero,
    startSize: new ConstantValue(0.028), shape: new PointEmitter(),
    material: new THREE.MeshBasicMaterial({ map: obterTextura('clarao'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
    behaviors: [
      new ColorOverLife(new Gradient([[new Vector3(1, 0.95, 0.75), 0], [new Vector3(1, 0.6, 0.15), 1]], [[0.85, 0], [0, 1]])),
      new SizeOverLife(new PiecewiseBezier([[new Bezier(0.6, 1.1, 0.9, 0.1), 0]])),
    ],
  });

  // 3. Anel de choque no piso que expande e some
  const anel = new ParticleSystem({
    duration: 1, looping: false, worldSpace: true, emissionOverTime: zero,
    renderMode: RenderMode.HorizontalBillBoard, startLife: new ConstantValue(0.18), startSpeed: zero,
    startSize: new ConstantValue(0.012), shape: new PointEmitter(),
    material: new THREE.MeshBasicMaterial(
      { map: obterTextura('anel'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }
    ),
    behaviors: [
      new ColorOverLife(
        new Gradient([[new Vector3(1, 0.9, 0.5), 0], [new Vector3(1, 0.5, 0.1), 0.6], [new Vector3(0.6, 0.1, 0.02), 1]], [[0.7, 0], [0.4, 0.6], [0, 1]])
      ),
      new SizeOverLife(new PiecewiseBezier([[new Bezier(0.3, 1.5, 2.8, 3.8), 0]])),
    ],
  });

  // 4. Corte dramático no choque forte/fortíssimo
  const corte = new ParticleSystem({
    duration: 1, looping: false, worldSpace: true, emissionOverTime: zero,
    renderMode: RenderMode.BillBoard, startLife: new ConstantValue(0.09), startSpeed: zero,
    startSize: new ConstantValue(0.045), shape: new PointEmitter(),
    material: new THREE.MeshBasicMaterial({ map: obterTextura('corte'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
    behaviors: [new ColorOverLife(new Gradient([[new Vector3(1, 0.9, 0.4), 0], [new Vector3(1, 0.4, 0.05), 1]], [[0.85, 0], [0, 1]]))],
  });

  // 5. Estrelinhas faiscantes
  const estrelas = new ParticleSystem({
    duration: 1, looping: false, worldSpace: true, emissionOverTime: zero,
    renderMode: RenderMode.BillBoard, startLife: new IntervalValue(0.18, 0.28), startSpeed: new IntervalValue(1.5, 2.8),
    startSize: new ConstantValue(0.015), shape: new SphereEmitter({ radius: 0.005 }),
    material: new THREE.MeshBasicMaterial({ map: obterTextura('estrela'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
    behaviors: [
      new ColorOverLife(new Gradient([[new Vector3(1, 0.95, 0.8), 0], [new Vector3(1, 0.6, 0.1), 1]], [[1, 0], [0, 1]])),
      new SizeOverLife(new PiecewiseBezier([[new Bezier(1, 1.2, 0.5, 0), 0]])),
    ],
  });

  // 6. Poeira e fumaça para piso, borracha, ring out e sleep out
  const fumaca = new ParticleSystem({
    duration: 1, looping: false, worldSpace: true, emissionOverTime: zero,
    renderMode: RenderMode.BillBoard, startLife: new IntervalValue(0.32, 0.48), startSpeed: new IntervalValue(0.25, 0.75),
    startSize: new ConstantValue(0.024), shape: new SphereEmitter({ radius: 0.005 }),
    material: new THREE.MeshBasicMaterial({ map: obterTextura('fumaca'), transparent: true, blending: THREE.NormalBlending, depthWrite: false }),
    behaviors: [
      new ColorOverLife(new Gradient([[new Vector3(1, 1, 1), 0], [new Vector3(0.9, 0.9, 0.9), 1]], [[0.4, 0], [0.35, 0.4], [0, 1]])),
      new SizeOverLife(new PiecewiseBezier([[new Bezier(0.5, 1.2, 1.8, 2.2), 0]])),
    ],
  });

  // 7. Detritos e lascas balísticas
  const detrito = new ParticleSystem({
    duration: 1, looping: false, worldSpace: true, emissionOverTime: zero,
    renderMode: RenderMode.BillBoard, startLife: new IntervalValue(0.32, 0.52), startSpeed: new IntervalValue(0.9, 1.8),
    startSize: new ConstantValue(0.010), shape: new ConeEmitter({ radius: 0.003, angle: Math.PI / 3 }),
    material: new THREE.MeshBasicMaterial({ map: obterTextura('detrito'), transparent: true, blending: THREE.NormalBlending, depthWrite: false }),
    behaviors: [
      new ApplyForce(new Vector3(0, -1, 0), new ConstantValue(9.8)),
      new ColorOverLife(new Gradient([[new Vector3(1, 1, 1), 0], [new Vector3(0.8, 0.8, 0.8), 1]], [[0.9, 0], [0.8, 0.7], [0, 1]]))],
  });

  // 8. Marca de queimado no chão no choque fortíssimo
  const queimado = new ParticleSystem({
    duration: 1, looping: false, worldSpace: true, emissionOverTime: zero,
    renderMode: RenderMode.HorizontalBillBoard, startLife: new ConstantValue(2.0), startSpeed: zero,
    startSize: new ConstantValue(0.032), shape: new PointEmitter(),
    material: new THREE.MeshBasicMaterial({
      map: obterTextura('queimado'), transparent: true, blending: THREE.NormalBlending, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
    }),
    behaviors: [new ColorOverLife(new Gradient([[new Vector3(0.08, 0.06, 0.05), 0], [new Vector3(0.05, 0.04, 0.04), 1]], [[0.65, 0], [0.4, 0.7], [0, 1]]))],
  });

  // 9. Rastro de lançamento
  const rastro = new ParticleSystem({
    duration: 1, looping: false, worldSpace: true, emissionOverTime: zero,
    renderMode: RenderMode.StretchedBillBoard,
    rendererEmitterSettings: { speedFactor: 0.05, lengthFactor: 1.8 },
    startLife: new ConstantValue(0.2), startSpeed: new ConstantValue(0.1),
    startSize: new ConstantValue(0.016), shape: new PointEmitter(),
    material: new THREE.MeshBasicMaterial({ map: obterTextura('rastro'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
    behaviors: [
      new ColorOverLife(new Gradient([[new Vector3(1, 1, 1), 0], [new Vector3(0.9, 0.9, 1), 1]], [[0.85, 0], [0.5, 0.5], [0, 1]])),
      new SizeOverLife(new PiecewiseBezier([[new Bezier(1, 0.8, 0.4, 0), 0]])),
    ],
  });

  const todos = [faiscas, clarao, anel, corte, estrelas, fumaca, detrito, queimado, rastro] as const;
  return { faiscas, clarao, anel, corte, estrelas, fumaca, detrito, queimado, rastro, todos };
}
