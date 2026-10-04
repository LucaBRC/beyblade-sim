// claude---(debug-c)
// A marca de um choque no modo de depuração (C): ponto de contato, normal, o impulso em cada bey (cor do lado, comprimento
// proporcional), a velocidade de cada um no instante do choque e quem atacou × quem tomou (pela velocidade de fechamento).

import * as THREE from 'three';
import type { Vec3 } from '../../core/vec3.ts';

/** Um choque guardado no tick da sim, com o estado dos dois beys logo depois do passo. */
export interface ChoqueDepuracao {
  readonly tick: number; readonly ponto: Vec3; readonly normal: Vec3; readonly impulso: number;
  readonly a: number; readonly b: number; readonly pa: Vec3; readonly pb: Vec3; readonly va: Vec3; readonly vb: Vec3;
  readonly materiais: readonly [string, string];
}

const M_POR_NS = 0.4; // seta de impulso: 0,1 N·s → 40 mm
const M_POR_MS = 0.03; // seta de velocidade: 1 m/s → 30 mm
const AMARELO = 0xffe14d;

const ponto3 = (v: Vec3): THREE.Vector3 => new THREE.Vector3(v.x, v.y, v.z);
const dot = (u: Vec3, w: Vec3): number => u.x * w.x + u.y * w.y + u.z * w.z;

/** Quem atacou: o que fecha mais rápido sobre o outro ao longo da normal (normal de b para a). */
export function atacante(k: Pick<ChoqueDepuracao, 'normal' | 'va' | 'vb' | 'a' | 'b'>): { atacou: number; tomou: number; fechaA: number; fechaB: number } {
  const fechaA = -dot(k.va, k.normal), fechaB = dot(k.vb, k.normal);
  return fechaA >= fechaB ? { atacou: k.a, tomou: k.b, fechaA, fechaB } : { atacou: k.b, tomou: k.a, fechaA, fechaB };
}

function seta(origem: THREE.Vector3, dir: THREE.Vector3, comprimento: number, cor: number): THREE.ArrowHelper {
  const c = Math.max(0.004, comprimento);
  const s = new THREE.ArrowHelper(dir.clone().normalize(), origem, c, cor, Math.min(0.006, c * 0.35), Math.min(0.004, c * 0.25));
  s.traverse((o) => { o.renderOrder = 11; const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (m) { m.depthTest = false; m.transparent = true; } });
  return s;
}

function rotulo(texto: string, cor: string): THREE.Sprite {
  const tela = document.createElement('canvas');
  tela.width = 512; tela.height = 96;
  const g = tela.getContext('2d')!;
  g.fillStyle = 'rgba(10,12,18,0.78)'; g.fillRect(0, 0, 512, 96);
  g.fillStyle = cor; g.fillRect(0, 0, 10, 96);
  g.font = 'bold 40px system-ui, sans-serif'; g.fillStyle = '#fff'; g.textBaseline = 'middle';
  g.fillText(texto, 26, 48);
  const mat = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(tela), depthTest: false, transparent: true });
  const s = new THREE.Sprite(mat);
  s.scale.set(0.12, 0.0225, 1); // legível na distância da câmera da batalha
  s.renderOrder = 12;
  return s;
}

/** Monta o grupo da marca. `cores`: cor de cada lado (0 vermelho, 1 azul). */
export function marcaDeChoque(k: ChoqueDepuracao, cores: readonly number[]): THREE.Group {
  const g = new THREE.Group();
  const p = ponto3(k.ponto), n = ponto3(k.normal);
  const bola = new THREE.Mesh(new THREE.SphereGeometry(0.0022, 12, 8), new THREE.MeshBasicMaterial({ color: AMARELO, depthTest: false, transparent: true }));
  bola.position.copy(p); bola.renderOrder = 11;
  g.add(bola, seta(p, n, 0.014, AMARELO));
  // o impulso que cada um recebeu: em a ao longo da normal, em b ao contrário
  const lado = (i: number): number => cores[i] ?? 0xffffff;
  g.add(seta(ponto3(k.pa), n, k.impulso * M_POR_NS, lado(k.a)), seta(ponto3(k.pb), n.clone().negate(), k.impulso * M_POR_NS, lado(k.b)));
  // a velocidade de cada um no choque (mais clara, saindo do centro de massa)
  for (const [pp, vv, i] of [[k.pa, k.va, k.a], [k.pb, k.vb, k.b]] as const) {
    const v = ponto3(vv), modulo = v.length();
    if (modulo > 1e-4) g.add(seta(ponto3(pp), v, modulo * M_POR_MS, new THREE.Color(lado(i)).lerp(new THREE.Color(0xffffff), 0.55).getHex()));
  }
  const { atacou, tomou } = atacante(k);
  const anel = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.002, 6, 40), new THREE.MeshBasicMaterial({ color: lado(atacou), depthTest: false, transparent: true }));
  const pAt = atacou === k.a ? k.pa : k.pb, pTo = tomou === k.a ? k.pa : k.pb;
  anel.position.set(pAt.x, pAt.y, pAt.z); anel.rotation.x = Math.PI / 2; anel.renderOrder = 11;
  g.add(anel);
  const ns = k.impulso.toFixed(3).replace('.', ',');
  const rAt = rotulo(`ATACOU ${ns} N·s`, `#${lado(atacou).toString(16).padStart(6, '0')}`);
  rAt.position.set(pAt.x, pAt.y + 0.05, pAt.z);
  const rTo = rotulo(`TOMOU · ${k.materiais[0]} × ${k.materiais[1]}`, `#${lado(tomou).toString(16).padStart(6, '0')}`);
  rTo.position.set(pTo.x, pTo.y + 0.05, pTo.z);
  g.add(rAt, rTo);
  return g;
}

/** Opacidade de todos os materiais do grupo. */
export function desbotar(g: THREE.Object3D, a: number): void {
  g.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (m) m.opacity = a; });
}

/** Libera geometrias, materiais e texturas do grupo. */
export function descartar(g: THREE.Object3D): void {
  g.traverse((o) => {
    const x = o as THREE.Mesh;
    x.geometry?.dispose();
    const m = x.material as (THREE.Material & { map?: THREE.Texture | null }) | undefined;
    m?.map?.dispose(); m?.dispose();
  });
}
