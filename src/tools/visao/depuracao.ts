// claude---(debug-c)
// Modo de depuração da batalha (tecla C). Só nele aparecem: as marcas de choque (quem atacou e quem tomou, ponto, impulso,
// velocidades), os vetores contínuos de cada bey (velocidade e eixo de giro), o rastro da trajetória e o ponto verde do
// contato da ponta. Fora dele, a batalha fica limpa.

import * as THREE from 'three';
import type { Corpo } from '../../sim/corpo.ts';
import type { Rodada, Choque } from './batalha.ts';
import { DT } from '../../sim/mundo.ts';
import { marcaDeChoque, desbotar, descartar } from './depuracao-choque.ts';
import type { ChoqueDepuracao } from './depuracao-choque.ts';

export const DURACAO_MARCA = 1.5; // s do tempo da sim

const copia = (v: { x: number; y: number; z: number }) => ({ x: v.x, y: v.y, z: v.z });

interface Marca { readonly grupo: THREE.Group; readonly t0: number }

export class Depuracao {
  readonly grupo = new THREE.Group();
  ligado = false;
  private pendentes: ChoqueDepuracao[] = [];
  private marcas: Marca[] = [];
  private readonly setasV: THREE.ArrowHelper[];
  private readonly eixos: THREE.Line[];

  private readonly cores: readonly number[];

  constructor(cores: readonly number[]) {
    this.cores = cores;
    this.grupo.visible = false;
    this.setasV = cores.map(
      (c) => new THREE.ArrowHelper(
        new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 0.01, new THREE.Color(c).lerp(new THREE.Color(0xffffff), 0.55).getHex(), 0.0025, 0.0015
      )
    );
    this.eixos = cores.map(
      () => new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 0.05, 0)]),
        new THREE.LineBasicMaterial({ color: 0xffffff, depthTest: false })
      )
    );
    for (const o of [...this.setasV, ...this.eixos]) o.traverse(
      (x) => { x.renderOrder = 11; const m = (x as THREE.Mesh).material as THREE.Material | undefined; if (m) m.depthTest = false; }
    );
    this.grupo.add(...this.setasV, ...this.eixos);
  }

  alternar(): void { this.ligado = !this.ligado; this.grupo.visible = this.ligado; }

  /** Chamado a cada tick da sim, logo depois de `avancar`: guarda o estado dos dois beys no choque. */
  registrar(r: Rodada, choques: readonly Choque[]): void {
    for (const k of choques) {
      const ca = r.mundo.corpos[k.a]!, cb = r.mundo.corpos[k.b]!;
      this.pendentes.push({
        tick: k.tick, ponto: copia(k.ponto), normal: copia(k.normal), impulso: k.impulso, a: k.a, b: k.b,
        pa: copia(ca.p), pb: copia(cb.p), va: copia(ca.v), vb: copia(cb.v), materiais: [k.materiais[0], k.materiais[1]],
      });
    }
  }

  /** A cada quadro: mostra os choques que o render alcançou, desbota os velhos e move os vetores contínuos. */
  quadro(tickRender: number, beys: readonly THREE.Object3D[], corpos: readonly Corpo[]): void {
    const tR = tickRender * DT;
    this.pendentes = this.pendentes.filter((k) => {
      if (k.tick > tickRender) return true;
      if (this.ligado) { const g = marcaDeChoque(k, this.cores); this.grupo.add(g); this.marcas.push({ grupo: g, t0: k.tick * DT }); }
      return false;
    });
    this.marcas = this.marcas.filter((m) => {
      const idade = tR - m.t0;
      if (idade >= DURACAO_MARCA || idade < 0) { this.grupo.remove(m.grupo); descartar(m.grupo); return false; }
      desbotar(m.grupo, 1 - idade / DURACAO_MARCA);
      return true;
    });
    corpos.forEach((c, lado) => {
      const s = this.setasV[lado], e = this.eixos[lado], bey = beys[lado];
      if (!s || !e || !bey) return;
      const v = new THREE.Vector3(c.v.x, c.v.y, c.v.z), modulo = v.length();
      s.visible = e.visible = c.ativo || modulo > 1e-3;
      s.position.copy(bey.position);
      if (modulo > 1e-4) { s.setDirection(v.normalize()); s.setLength(Math.max(0.006, modulo * 0.03), 0.0025, 0.0015); }
      e.position.copy(bey.position);
      e.quaternion.set(c.q.x, c.q.y, c.q.z, c.q.w);
    });
  }

  limpar(): void {
    this.pendentes = [];
    for (const m of this.marcas) { this.grupo.remove(m.grupo); descartar(m.grupo); }
    this.marcas = [];
  }
}
