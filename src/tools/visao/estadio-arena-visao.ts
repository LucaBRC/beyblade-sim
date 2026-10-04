// claude---(estadio-arena)
// Visual do estádio do beyblade-arena (tema "Arena" de src/render/theme.ts e buildStadium em src/render/stadium.ts):
// malha do próprio mapa de altura, pintada por zona (tigela azul-marinho, parede, rampas dos bolsos), mais os anéis-guia,
// o anel ciano da crista, os riscos radiais da faixa de fora e os postes laranja dos bolsos. Só desenha.
import * as THREE from 'three';
import type { Dados } from '../../content/carregar.ts';
import type { EstadioCompilado } from '../../content/compilar-estadio.ts';
import { alturaNaGrade } from '../../content/medir-parede.ts';
import { saidaNoAngulo } from '../../sim/arena.ts';
import type { Arena } from '../../sim/arena.ts';

/** Ids que a batalha cicla além do bb10 (tecla E, ?estadio=, seleção): estádios de grade e laboratórios. */
export const outrosEstadios = (d: Dados): string[] => [...[...d.estadios.keys()].filter((id) => id !== 'bb10'), ...d.laboratorios.keys()];

// tema "Arena" do beyblade-arena (theme.ts:234-245), um pouco mais claro: a cena daqui tem menos luz que a dele
const COR = { prato: 0x2c3a55, guia: 0x51627f, crista: 0x38bdf8, parede: 0x3a475e, poste: 0xf97316 };
const U = 0.217; // 1 u do arena em m (pipeline/alturas-arena.ts)

interface Zonas { readonly raio: number; readonly raioCrista: number; readonly topoParede: number }

/** Raio da face de dentro da parede e altura do topo, lidos da grade (sem repetir os números do gerador). */
function zonas(g: EstadioCompilado): Zonas {
  let topo = 0;
  for (const h of g.alturas) topo = Math.max(topo, h);
  let r = 0.1;
  while (r < 0.3 && alturaNaGrade(g, r, 0) < topo * 0.75) r += g.passo / 4;
  return { raio: r, raioCrista: 0.82 * U, topoParede: topo };
}

function malhaPintada(g: EstadioCompilado, z: Zonas, arena: Arena, salto = 2): THREE.Mesh {
  const lado = Math.floor((g.n - 1) / salto) + 1;
  const pos = new Float32Array(lado * lado * 3), cor = new Float32Array(lado * lado * 3);
  const c = new THREE.Color(), prato = new THREE.Color(COR.prato), parede = new THREE.Color(COR.parede);
  for (let j = 0; j < lado; j++) {
    for (let i = 0; i < lado; i++) {
      const k = j * lado + i, x = g.origem + i * salto * g.passo, y = g.origem + j * salto * g.passo;
      const h = g.alturas[j * salto * g.n + i * salto] as number, r = Math.hypot(x, y);
      pos.set([x, h, y], k * 3);
      if (r < z.raio - 0.002) c.copy(prato).multiplyScalar(1.15 - 0.35 * (r / z.raio)); // mais claro no centro, como a luz dele
      else if (saidaNoAngulo(arena, Math.atan2(y, x)) !== null) c.copy(prato).multiplyScalar(0.75); // rampa do bolso: o piso segue
      else c.copy(parede).multiplyScalar(h >= z.topoParede * 0.98 ? 1.25 : 1); // topo mais claro; faces e saia na cor da parede
      cor.set([c.r, c.g, c.b], k * 3);
    }
  }
  const indices: number[] = [];
  const base = (k: number): boolean => (pos[k * 3 + 1] as number) <= 0; // fora do estádio: a mesa aparece (como semBase)
  for (let j = 0; j < lado - 1; j++) {
    for (let i = 0; i < lado - 1; i++) {
      const a = j * lado + i;
      if (!(base(a) && base(a + lado) && base(a + 1))) indices.push(a, a + lado, a + 1);
      if (!(base(a + 1) && base(a + lado) && base(a + lado + 1))) indices.push(a + 1, a + lado, a + lado + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(cor, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.25 }));
}

/** Linha que acompanha o chão (0,6 mm acima), amostrada no mapa. */
function linhaNoChao(g: EstadioCompilado, pontos: [number, number][], material: THREE.LineBasicMaterial, fechada: boolean): THREE.Line {
  const p = pontos.map(([x, y]) => new THREE.Vector3(x, alturaNaGrade(g, x, y) + 0.0006, y));
  return fechada ? new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(p), material) : new THREE.Line(new THREE.BufferGeometry().setFromPoints(p), material);
}

const anel = (r: number, n = 256): [number, number][] =>
  Array.from({ length: n }, (_, k) => [r * Math.cos((2 * Math.PI * k) / n), r * Math.sin((2 * Math.PI * k) / n)]);

export function malhasArena(g: EstadioCompilado, arena: Arena): THREE.Object3D[] {
  const z = zonas(g);
  const grupo = new THREE.Group();
  grupo.add(malhaPintada(g, z, arena));
  // anéis-guia em 0,25 e 0,5 u e a crista em 0,82 u (stadium.ts:313-327)
  const guia = new THREE.LineBasicMaterial({ color: COR.guia, transparent: true, opacity: 0.8 });
  for (const r of [0.25 * U, 0.5 * U]) grupo.add(linhaNoChao(g, anel(r), guia, true));
  const crista = new THREE.LineBasicMaterial({ color: COR.crista, transparent: true, opacity: 0.9 });
  for (const dr of [-0.0006, 0, 0.0006]) grupo.add(linhaNoChao(g, anel(z.raioCrista + dr, 384), crista, true));
  // 24 riscos radiais entre a crista e a borda (stadium.ts:357-370)
  const risco = new THREE.LineBasicMaterial({ color: COR.guia, transparent: true, opacity: 0.6 });
  for (let k = 0; k < 24; k++) {
    const a = (2 * Math.PI * k) / 24, r0 = z.raioCrista + 0.03 * U, r1 = z.raio - 0.02 * U;
    grupo.add(linhaNoChao(g, Array.from({ length: 12 }, (_, i) => {
      const r = r0 + ((r1 - r0) * i) / 11;
      return [r * Math.cos(a), r * Math.sin(a)];
    }), risco, false));
  }
  // postes laranja nas duas bordas de cada saída medida (stadium.ts:449-470)
  const poste = new THREE.MeshStandardMaterial({ color: COR.poste, emissive: COR.poste, emissiveIntensity: 0.6 });
  const altura = z.topoParede - alturaNaGrade(g, z.raio - 0.004, 0) + 0.004;
  const geo = new THREE.BoxGeometry(0.004, altura, 0.006);
  for (const s of arena.saidas) {
    for (const lado of [-1, 1]) {
      const a = s.angulo + (lado * s.largura) / 2, r = z.raio + 0.003;
      const m = new THREE.Mesh(geo, poste);
      m.position.set(r * Math.cos(a), z.topoParede - altura / 2 + 0.002, r * Math.sin(a));
      m.rotation.y = -a;
      grupo.add(m);
    }
  }
  return [grupo];
}
