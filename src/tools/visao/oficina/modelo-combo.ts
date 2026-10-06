// claude---(oficina-tela)
// O modelo 3D de um combo da Oficina (combo não tem .glb próprio): cada peça sai do glb dela (ou, sem ele, do bey nativo dela;
// malhas-pecas.ts) e vai para a altura da pilha do COMBO. O nó do doador está na pilha dele: y_combo = y_nó − pilha(doador) + pilha(combo),
// a mesma conta para todo deslocamento que o glb já traga (baseNoZero e afins). Peça sem glb fica de fora (o contorno da física cobre).
import * as THREE from 'three';
import type { Dados } from '../../../content/carregar.ts';
import { ENCAIXES } from '../../../content/oficina-pecas.ts';
import type { Encaixe } from '../../../content/oficina-pecas.ts';
import { pilhaDoBey } from '../../../content/pilha-bey.ts';
import type { MalhasPecas } from './malhas-pecas.ts';

const NA_PILHA: Readonly<Record<Encaixe, 'ponta' | 'track' | 'roda' | 'clearWheel' | 'face'>> = {
  tip: 'ponta', track: 'track', metalWheel: 'roda', clearWheel: 'clearWheel', face: 'face'
};

/** O grupo do combo `id` (y = 0 no fundo da ponta, como os glb), ou null se nenhuma peça tem malha. */
export async function modeloDoCombo(dados: Dados, malhas: MalhasPecas, id: string): Promise<THREE.Object3D | null> {
  const bey = dados.beys.get(id);
  if (!bey) return null;
  const pilha = pilhaDoBey(id, dados), grupo = new THREE.Group();
  for (const e of ENCAIXES) {
    const pid = bey.pecas[e], k = NA_PILHA[e], y = pilha[k];
    if (pid === undefined || y === undefined) continue;
    const achado = await malhas.noDaPeca(e, pid); // claude---(oficina-visual) o glb da própria peça está na origem (y da pilha = 0); o do doador, na pilha dele
    const yDoador = !achado ? undefined : achado.doador === undefined ? 0 : pilhaDoBey(achado.doador, dados)[k];
    if (!achado || yDoador === undefined) continue;
    achado.no.position.y += y - yDoador;
    // material próprio: quem carrega põe o envMap do renderer DELE (Modelos.carregar), e o do doador é dividido com a vista da Oficina
    achado.no.traverse(
      (o) => {
        if (o instanceof THREE.Mesh) o.material = Array.isArray(o.material) ? o.material.map(
          (m: THREE.Material) => m.clone()
        ) : (o.material as THREE.Material).clone();
      }
    );
    grupo.add(achado.no);
  }
  return grupo.children.length > 0 ? grupo : null;
}
