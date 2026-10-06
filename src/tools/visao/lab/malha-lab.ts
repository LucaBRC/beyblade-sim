// claude---(arena-lab)
// Malhas do estádio de laboratório para a visão: o piso analítico, amostrado numa grade polar, e a parede,
// montada pelos segmentos compilados. O piso é escuro, o disco central é cinza e a crista é vermelha.
// A parede tem face de dentro em cone, topo, face de fora e as pontas das aberturas; os blocos saem como
// segmentos mais altos. Só lê o estádio e nunca escreve no sim. A visão pode usar Math.sin/cos (não é replay).

import * as THREE from 'three';
import type { ChaoLab } from '../../../sim/chao-lab.ts';
import type { ParedeLab, SegmentoLab } from '../../../sim/parede-lab.ts';
import { perfil } from '../../../sim/perfil-lab.ts';

const COR_PISO = new THREE.Color(0x2a2d33);
const COR_DISCO = new THREE.Color(0x8a8d93);
const COR_CRISTA = new THREE.Color(0xc0392b);

/** Piso de 0 até `ate` (m): `anel` anéis × `setores` setores. Cor pela região: disco, crista ou piso. */
export function malhaPiso(chao: ChaoLab, ate: number, aneis = 160, setores = 256): THREE.Mesh {
  const { perfil: pf, cristas } = chao.parametros;
  const pos: number[] = [], cor: number[] = [], idx: number[] = [];
  pos.push(0, chao.altura(0, 0), 0);
  cor.push(COR_DISCO.r, COR_DISCO.g, COR_DISCO.b);
  for (let i = 1; i <= aneis; i++) {
    const r = (ate * i) / aneis;
    for (let k = 0; k < setores; k++) {
      const a = (2 * Math.PI * k) / setores, x = r * Math.cos(a), z = r * Math.sin(a);
      pos.push(x, chao.altura(x, z), z);
      const naCrista = r < pf.raioPiso && cristas.some(
        (c) => Math.abs(r - c.raio) < c.largura / 2 + (c.perfil === 'degrau' ? Math.max(c.subida, c.descida) : 0)
      );
      const c = naCrista && chao.altura(x, z) - alturaSemCrista(chao, r) > 0.0002 ? COR_CRISTA : r < pf.raioDisco ? COR_DISCO : COR_PISO;
      cor.push(c.r, c.g, c.b);
    }
  }
  const no = (i: number, k: number) => (i === 0 ? 0 : 1 + (i - 1) * setores + (k % setores));
  for (let i = 0; i < aneis; i++) {
    for (let k = 0; k < setores; k++) {
      if (i === 0) idx.push(0, no(1, k + 1), no(1, k));
      else idx.push(no(i, k), no(i, k + 1), no(i + 1, k), no(i, k + 1), no(i + 1, k + 1), no(i + 1, k));
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }));
}

/** Altura do perfil radial sozinho (sem as cristas), para achar onde a crista aparece. */
const alturaSemCrista = (chao: ChaoLab, r: number): number => perfil(chao.parametros.perfil, r, { valor: 0, deriv: 0 }).valor;

/** Ângulo de começo e largura de um segmento (o anel inteiro: 0 e 2π). */
function faixaAngular(s: SegmentoLab): { a0: number; largura: number } {
  if (!s.setor) return { a0: 0, largura: 2 * Math.PI };
  const a0 = Math.atan2(s.setor.az, s.setor.ax), a1 = Math.atan2(s.setor.bz, s.setor.bx);
  let largura = a1 - a0;
  while (largura <= 0) largura += 2 * Math.PI;
  return { a0, largura };
}

/** Um segmento da parede: face de dentro (cone), topo, face de fora e, se é setor, as duas pontas. */
function malhaSegmento(w: ParedeLab, s: SegmentoLab, material: THREE.Material): THREE.Mesh {
  const { a0, largura } = faixaAngular(s);
  const passos = Math.max(4, Math.ceil((largura / (2 * Math.PI)) * 192));
  const topo = w.base + s.altura, rTopo = w.raio + (s.altura * w.cos) / w.sen;
  // o perfil do corte: pé de dentro → alto de dentro → alto de fora → pé de fora
  const corte: [number, number][] = [[w.raio, w.base], [rTopo, topo], [w.externo, topo], [w.externo, w.base]];
  const pos: number[] = [], idx: number[] = [];
  for (let k = 0; k <= passos; k++) {
    const a = a0 + (largura * k) / passos, c = Math.cos(a), sn = Math.sin(a);
    for (const [r, y] of corte) pos.push(r * c, y, r * sn);
  }
  for (let k = 0; k < passos; k++) {
    for (let j = 0; j < corte.length - 1; j++) {
      const p = k * 4 + j, q = (k + 1) * 4 + j;
      idx.push(p, q, p + 1, p + 1, q, q + 1);
    }
  }
  if (s.setor) for (const k of [0, passos]) idx.push(k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, material);
}

/** A parede inteira (null: sem parede). Os segmentos mais altos que a parede são os blocos. */
export function malhaParede(chao: ChaoLab): THREE.Group | null {
  const w = chao.parede;
  if (!w) return null;
  const g = new THREE.Group();
  const menor = Math.min(...w.segmentos.map((s) => s.altura));
  // a parede recua um pouco no depth: onde o bloco a cobre (mesma face de dentro), o bloco ganha sem cintilar
  const parede = new THREE.MeshStandardMaterial(
    { color: 0x5b6472, roughness: 0.6, side: THREE.DoubleSide, flatShading: true, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 }
  );
  const bloco = new THREE.MeshStandardMaterial({ color: 0x9aa3b0, roughness: 0.5, side: THREE.DoubleSide, flatShading: true });
  for (const s of w.segmentos) g.add(malhaSegmento(w, s, s.altura > menor ? bloco : parede));
  return g;
}
