// claude---(pos-rodada)
// A mesa de madeira em volta do estádio (src/sim/mesa.ts) e o chão da sala: tampo com textura de madeira procedural
// (CanvasTexture, nada baixado), quatro pés e o piso. Só desenha; os números vêm da Mesa do contexto.
import * as THREE from 'three';
import type { Mesa } from '../../sim/mesa.ts';

const ESPESSURA = 0.03, PE = 0.05;

let textura: THREE.CanvasTexture | null = null;

/** Veios de madeira: faixas de tom com ondulação e nós, numa textura que se repete (feita uma vez). */
function madeira(): THREE.CanvasTexture {
  if (textura) return textura;
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  const g = c.getContext('2d') as CanvasRenderingContext2D;
  g.fillStyle = '#8a5a34';
  g.fillRect(0, 0, c.width, c.height);
  let s = 7;
  const alea = (): number => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 260; i++) { // veios ao longo de x
    const y0 = alea() * c.height, amp = 2 + alea() * 6, fase = alea() * 6.28, claro = alea() < 0.5;
    g.strokeStyle = claro ? `rgba(196,140,88,${0.12 + alea() * 0.2})` : `rgba(70,40,20,${0.12 + alea() * 0.25})`;
    g.lineWidth = 0.6 + alea() * 2.2;
    // períodos que dividem a largura e cópia a ±altura: a textura emenda sem costura nas duas direções
    for (const dy of [-c.height, 0, c.height]) {
      g.beginPath();
      for (let x = 0; x <= c.width; x += 16) {
        const u = (2 * Math.PI * x) / c.width;
        const y = y0 + dy + amp * Math.sin(2 * u + fase) + 1.5 * Math.sin(11 * u + fase * 2);
        if (x === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke();
    }
  }
  for (let i = 0; i < 6; i++) { // nós
    const x = 60 + alea() * (c.width - 120), y = 40 + alea() * (c.height - 80);
    for (let k = 6; k > 0; k--) {
      g.strokeStyle = `rgba(60,34,16,${0.25})`;
      g.beginPath(); g.ellipse(x, y, 5 * k, 2.2 * k, 0, 0, 6.2832); g.stroke();
    }
  }
  textura = new THREE.CanvasTexture(c);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.wrapS = textura.wrapT = THREE.RepeatWrapping;
  textura.anisotropy = 8;
  return textura;
}

/** Tampo, pés e piso. O tampo fica 0,5 mm abaixo da base, para não brigar com o fundo da grade do estádio. */
export function malhaMesa(m: Mesa): THREE.Group {
  const grupo = new THREE.Group();
  const lx = 2 * m.meiaLargura, lz = 2 * m.meiaProfundidade, topo = m.altura - 0.0005;
  const tampo = new THREE.Mesh(new THREE.BoxGeometry(lx, ESPESSURA, lz), new THREE.MeshStandardMaterial({ color: 0x8a5a34, roughness: 0.55, metalness: 0 }));
  if (typeof document !== 'undefined') { // sem DOM (teste no Node), a cor de madeira lisa
    const mapa = madeira().clone();
    mapa.repeat.set(lx / 0.6, lz / 0.6);
    mapa.needsUpdate = true;
    tampo.material.map = mapa;
    tampo.material.color.set(0xffffff);
  }
  tampo.position.y = topo - ESPESSURA / 2;
  grupo.add(tampo);
  const altPe = topo - ESPESSURA - m.alturaChao;
  const matPe = new THREE.MeshStandardMaterial({ color: 0x5e3b20, roughness: 0.7 });
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) {
    const pe = new THREE.Mesh(new THREE.BoxGeometry(PE, altPe, PE), matPe);
    pe.position.set(sx * (m.meiaLargura - PE), m.alturaChao + altPe / 2, sz * (m.meiaProfundidade - PE));
    grupo.add(pe);
  }
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshStandardMaterial({ color: 0x2a2c31, roughness: 0.95 }));
  piso.rotation.x = -Math.PI / 2;
  piso.position.y = m.alturaChao;
  grupo.add(piso);
  return grupo;
}
