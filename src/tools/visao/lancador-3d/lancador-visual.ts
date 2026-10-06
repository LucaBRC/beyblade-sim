// claude---(leva-lancador-cenario)
// O lançador 3D na batalha (glb `lancador`, pipeline:cena; opção `arcade.lancador3d.ligado`, desligada por padrão). Com ela ligada: enquanto a
// rodada está no tick 0 (a contagem 3-2-1, a barra de força ou o R), um lançador por lado aparece segurando o bey no ponto de lançamento,
// virado para a mira (a direção do comando `lancar`); no primeiro tick o ripper é puxado para trás e o lançador sobe, recua e some.
// SÓ DESENHO: lê o comando da fila e o chão, nunca escreve no sim; mexe só nos grupos da tela (os beys no tick 0 e o próprio lançador).
import * as THREE from 'three';
import type { Contexto, Rodada } from '../batalha.ts';
import type { Modelos } from '../modelos-batalha.ts';
import { entrada, saida } from './animacao.ts';
import type { QuadroDoLancador } from './animacao.ts';
import { poseDoLancamento, topoDoBey } from './pose.ts';
import type { PoseDoPar } from './pose.ts';

interface Instancia { readonly raiz: THREE.Group; readonly ripper: THREE.Object3D | null; readonly materiais: THREE.Material[] }

export class LancadorVisual {
  private readonly lancadores: Instancia[] = [];
  private modelo: THREE.Object3D | null = null;
  private fase: 'entrando' | 'saindo' = 'entrando';
  private t = 0;
  private poses: PoseDoPar[] | null = null;
  private readonly cena: THREE.Scene;
  private readonly modelos: Modelos;
  private pedido = false;

  constructor(cena: THREE.Scene, modelos: Modelos) {
    this.cena = cena;
    this.modelos = modelos;
  }

  /** Rodada nova no tick 0: o lançador volta a entrar. As poses saem já daqui (o 1º quadro pode vir depois do 1º tick). */
  aoLancar(r: Rodada, ctx: Contexto, beys: readonly THREE.Object3D[], ligado: boolean): void {
    this.fase = 'entrando';
    this.t = 0;
    this.poses = ligado ? this.calcular(r, ctx, beys) : null; // desligado: nem a conta (nada toca nos grupos da tela)
    this.ocultar();
  }

  /** A cada quadro de tela (`dt` em s reais), depois das poses do VFX. `tickRender`: o tick que a tela mostra. */
  quadro(dt: number, r: Rodada, ctx: Contexto, beys: readonly THREE.Object3D[], tickRender: number, ligado: boolean): void {
    if (!ligado) { this.ocultar(); return; }
    // só com a opção ligada: desligada, nem o glb é pedido
    if (!this.pedido) { this.pedido = true; void this.modelos.carregar('lancador').then((m) => { this.modelo = m; }); }
    if (!this.modelo) return;
    this.garantir();
    if (r.mundo.tick === 0) {
      this.t += dt;
      this.poses = this.calcular(r, ctx, beys) ?? this.poses;
    } else if (this.fase === 'entrando') { this.fase = 'saindo'; this.t = 0; } else this.t += dt;
    if (!this.poses) { this.ocultar(); return; }
    // os beys no ponto, nas mãos do lançador
    if (tickRender === 0) this.poses.forEach((p, lado) => { beys[lado]?.position.copy(p.corpo.p); beys[lado]?.quaternion.copy(p.corpo.q); });
    const q = this.fase === 'entrando' ? entrada(this.t) : saida(this.t);
    this.lancadores.forEach((inst, lado) => this.pousar(inst, this.poses![lado]!, q));
  }

  /** As poses de cada lado a partir do comando `lancar` do tick 0 da fila; null se a fila já não o tem (a rodada andou). */
  private calcular(r: Rodada, ctx: Contexto, beys: readonly THREE.Object3D[]): PoseDoPar[] | null {
    const poses: PoseDoPar[] = [];
    for (const lado of [0, 1] as const) {
      const c = r.mundo.fila.find((x) => x.tipo === 'lancar' && x.corpo === lado && x.tick === 0);
      const bey = beys[lado];
      if (!c || c.tipo !== 'lancar' || !bey) return null;
      poses.push(poseDoLancamento(c.params, r.specs[lado], ctx.chao.altura(c.params.x, c.params.z), topoDoBey(bey)));
    }
    return poses;
  }

  private garantir(): void {
    if (this.lancadores.length > 0 || !this.modelo) return;
    for (let lado = 0; lado < 2; lado++) {
      const raiz = new THREE.Group();
      const copia = this.modelo.clone(true);
      const materiais: THREE.Material[] = [];
      copia.traverse((o) => { // um material por instância: o fade não pode mexer no outro lado nem no glb guardado
        if (!(o instanceof THREE.Mesh)) return;
        const m = (o.material as THREE.Material).clone();
        m.transparent = true;
        o.material = m;
        materiais.push(m);
      });
      raiz.add(copia);
      raiz.visible = false;
      this.cena.add(raiz);
      this.lancadores.push({ raiz, ripper: copia.getObjectByName('ripper') ?? null, materiais });
    }
  }

  private pousar(inst: Instancia, pose: PoseDoPar, q: QuadroDoLancador): void {
    const { lancador } = pose;
    inst.raiz.visible = q.visivel;
    if (!q.visivel) return;
    const paraTras = new THREE.Vector3(1, 0, 0).applyQuaternion(lancador.q); // +x do glb: o lado em que o ripper sai
    inst.raiz.position.copy(lancador.p).addScaledVector(paraTras, q.recuo).add(new THREE.Vector3(0, q.subida, 0));
    inst.raiz.quaternion.copy(lancador.q);
    inst.raiz.scale.set(1, 1, lancador.espelhado ? -1 : 1);
    if (inst.ripper) inst.ripper.position.x = q.ripper;
    for (const m of inst.materiais) m.opacity = q.opacidade;
  }

  private ocultar(): void { for (const i of this.lancadores) i.raiz.visible = false; }
}
