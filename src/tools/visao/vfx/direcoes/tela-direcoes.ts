// claude---(vfx-opus)
// O lado do three das direções: as duas camadas de sprites (luz aditiva, matéria normal) e uma fita de rastro por bey,
// alimentadas pelo motor (motor.ts). A batalha (vfx.ts) e a demo (vfx-demo/) usam esta mesma tela.

import * as THREE from 'three';
import type { Cor3 } from '../receitas.ts';
import { Fita } from './fita.ts';
import type { MotorDirecoes } from './motor.ts';
import { CamadaSprites } from './sprites.ts';
import { CamadaQuarks } from '../quarks/camada-quarks.ts'; // claude---(vfx-quarks)
import { CamadaDs3 } from '../ds3/camada.ts'; // claude---(leva-efeitos-sons)
import { opcoes3ds } from '../../opcoes-3ds.ts';
import { CamadaFolhas } from '../folhas/camada.ts'; // claude---(vfx-bonitos)
import { SIGLAS_FOLHAS } from '../folhas/catalogo.ts'; // claude---(vfx-bonitos)

export class TelaDirecoes {
  readonly luz: CamadaSprites;
  readonly materia: CamadaSprites;
  readonly frente: CamadaSprites;
  readonly fitas: Fita[];
  readonly quarks: CamadaQuarks; // claude---(vfx-quarks)
  readonly ds3: CamadaDs3; // claude---(leva-efeitos-sons) os efeitos do 3DS
  readonly folhas: CamadaFolhas; // claude---(vfx-bonitos) as folhas animadas dos looks GM e EN
  private readonly motor: MotorDirecoes;
  /** a fita vazia não desenha (drawRange 0): um triângulo transparente por material da fita, só para o aquecimento */
  private readonly extras: THREE.Mesh[];

  constructor(cena: THREE.Scene, motor: MotorDirecoes, cores: readonly Cor3[]) {
    this.motor = motor;
    this.luz = new CamadaSprites(motor.luz, true);
    this.materia = new CamadaSprites(motor.materia, false);
    this.frente = new CamadaSprites(motor.frente, false, true);
    this.fitas = cores.map((c) => new Fita(c));
    this.quarks = new CamadaQuarks(cena); // claude---(vfx-quarks)
    this.ds3 = new CamadaDs3(cena); // claude---(leva-efeitos-sons)
    this.folhas = new CamadaFolhas(cena); // claude---(vfx-bonitos)
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(12), 4));
    this.extras = (this.fitas[0]?.materiais() ?? []).map((m) => { const x = new THREE.Mesh(g, m); x.frustumCulled = false; return x; });
    cena.add(...this.extras, this.luz.malha, this.materia.malha, this.frente.malha, ...this.fitas.map((f) => f.malha));
    this.esconder();
  }

  limpar(): void { // claude---(vfx-quarks) claude---(leva-efeitos-sons) claude---(vfx-bonitos)
    for (const f of this.fitas) f.limpar(); this.quarks.limpar(); this.ds3.limpar(); this.folhas.limpar();
  }

  /** Sem direção ativa: nada desenha (as malhas ficam na cena para o aquecimento). */
  esconder(): void {
    for (const m of [this.luz.malha, this.materia.malha, this.frente.malha, ...this.fitas.map((f) => f.malha), ...this.extras]) m.visible = false;
    this.quarks.ativar(false); // claude---(vfx-quarks)
    this.ds3.ativar(false); // claude---(leva-efeitos-sons)
    this.folhas.ativar(false); // claude---(vfx-bonitos)
  }

  /** Um ponto novo no caminho de cada bey (chamar a cada passo do render; `escrever` também chama). */
  alimentar(agora: number, so?: number): void {
    const d = this.motor.direcao;
    if (!d?.fita) return;
    this.fitas.forEach((f, lado) => {
      const p = this.motor.poses[lado];
      if ((so !== undefined && so !== lado) || !p?.ativo) return;
      // claude---(vfx-astra) fita só na separação real e na estocada; nada permanente.
      if (d.sigla === 'M' && agora > Math.max(this.motor.metal.rastroAte, this.motor.golpesMetal.rastroAte[lado] ?? -1)) return;
      const v = Math.sqrt(p.vx * p.vx + p.vz * p.vz);
      if (d.fitaNoPiso) f.adicionar(p.px, p.py, p.pz, agora, v); else f.adicionar(p.x, p.y, p.z, agora, v);
    });
  }

  /** Depois de `motor.quadro`: fitas pelas poses e as camadas. `agora`: s do render. */
  escrever(agora: number, camera: THREE.PerspectiveCamera, alturaTela: number, dtVisual = 0): void { // claude---(vfx-quarks)
    const d = this.motor.direcao;
    if (!d) { this.esconder(); return; }
    const ativoQ = d.sigla === 'Q';
    this.quarks.ativar(ativoQ);
    if (ativoQ && dtVisual > 0) this.quarks.passo(dtVisual);
    // claude---(leva-efeitos-sons) por cima do look de impacto
    const ativo3 = d.sigla === 'D' && opcoes3ds.efeitos; this.ds3.ativar(ativo3); if (ativo3) this.ds3.quadro(dtVisual, camera, this.motor.poses);
    this.folhas.ativar(SIGLAS_FOLHAS.has(d.sigla)); this.folhas.quadro(dtVisual); // claude---(vfx-bonitos)
    for (const x of this.extras) x.visible = false;
    this.fitas.forEach((f, lado) => {
      if (d.sigla === 'M' && this.motor.metal.fim) { f.limpar(); return; } // claude---(vfx-astra)
      f.estilo = d.fita; this.alimentar(agora, lado); f.escrever(agora);
    });
    const px = (2 * Math.tan((camera.fov * Math.PI) / 360)) / Math.max(1, alturaTela);
    this.luz.escrever(px);
    this.materia.escrever(px);
    this.frente.escrever(px);
  }

  /** Avanço fixo do relógio de partículas Quarks na demo das folhas */
  passoQuarks(dt: number): void { this.quarks.passo(dt); } // claude---(vfx-quarks)

  /** Para o aquecimento (aquecer.ts): cada malha com algo para desenhar, inclusive os dois materiais da fita. */
  preparar(): THREE.Mesh[] {
    this.luz.preparar(); this.materia.preparar(); this.frente.preparar();
    // claude---(leva-efeitos-sons) claude---(vfx-bonitos)
    return [this.luz.malha, this.materia.malha, this.frente.malha, ...this.extras, ...this.ds3.preparar(), ...this.folhas.preparar()];
  }
}
