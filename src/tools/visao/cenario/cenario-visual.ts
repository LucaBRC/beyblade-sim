// claude---(leva-lancador-cenario)
// O cenário do 3DS em volta do estádio (glb `cenario-*`, pipeline:cena; opção `arcade.cenario.escolha`, 0 = nenhum). O glb tem o raio da parede em
// 1 m, o gramado em y = 0 e o céu em cúpula; aqui ele é escalado para a parede ficar a RAIOS_DE_PAREDE raios do estádio (envolve a câmera) e posto
// sob o tampo da mesa. Material sem luz (MeshBasicMaterial, como no 3DS) dos dois lados: a câmera fica dentro do cilindro. Grupo próprio, fora
// de `estadio.malhas` (o E, que troca o estádio, não o apaga). SÓ DESENHO: nada de física.
import * as THREE from 'three';
import type { Modelos } from '../modelos-batalha.ts';
import { ABAIXO_DO_PISO, ABAIXO_DO_TAMPO, RAIOS_DE_PAREDE, cenarioDoValor } from './lista.ts';

export class CenarioVisual {
  private readonly grupo = new THREE.Group();
  private mostrado = '';
  private pedido = 0;
  private readonly modelos: Modelos;

  constructor(cena: THREE.Scene, modelos: Modelos) {
    this.modelos = modelos;
    this.grupo.visible = false;
    cena.add(this.grupo);
  }

  /** A cada quadro: `valor` da opção, `raio` do estádio (m) e `altura` do tampo da mesa (undefined = sem mesa). Só refaz quando algo muda. */
  quadro(valor: number, raio: number, altura: number | undefined): void {
    const c = cenarioDoValor(valor);
    if (!c) { this.grupo.visible = false; this.mostrado = ''; this.pedido++; return; }
    const chave = `${c.id}|${raio}|${altura ?? 'sem-mesa'}`;
    if (chave === this.mostrado) return;
    this.mostrado = chave;
    const meu = ++this.pedido;
    void this.modelos.carregar(c.id).then((m) => {
      if (!m || meu !== this.pedido) return; // outra escolha chegou antes, ou o glb faltou (o aviso já saiu no console)
      this.grupo.clear();
      this.grupo.add(semLuz(m.clone(true)));
      this.grupo.scale.setScalar(RAIOS_DE_PAREDE * raio);
      this.grupo.position.y = altura === undefined ? -ABAIXO_DO_PISO : altura - ABAIXO_DO_TAMPO;
      this.grupo.visible = true;
    });
  }
}

/** Troca os materiais do glb por básicos de dois lados com a textura de cor (o glb guardado fica como veio). */
export function semLuz(raiz: THREE.Object3D): THREE.Object3D {
  raiz.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const antigo = o.material as THREE.MeshStandardMaterial;
    o.material = new THREE.MeshBasicMaterial({ map: antigo.map ?? null, color: antigo.map ? 0xffffff : antigo.color, side: THREE.DoubleSide });
  });
  return raiz;
}
