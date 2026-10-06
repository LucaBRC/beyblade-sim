// claude---(leva-lancador-cenario)
// Os glb de CENA (não são beys): o lançador 3D e os cenários `bg*` do 3DS. Ficam prontos no acervo (feitos por `npm run pipeline:cena`,
// Blender sem janela) e o `npm run pipeline:modelos` só os copia para `public/modelos/` (não versionado), como faz com os glb prontos.
// A tela os pede por `/modelos/<nome>.glb`. Só visual: nada daqui entra na física nem no hash.
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { ACERVO } from './fontes.ts';

export interface Cenario {
  /** nome do glb em public/modelos (sem a extensão) */
  readonly id: string;
  readonly nome: string;
  /** o .bcres de origem, relativo a dump-3ds/romfs */
  readonly bcres: string;
  /** pasta e arquivo do OBJ que o bcres2obj.py gera, relativos a dump-3ds/obj/cenario */
  readonly obj: string;
  /** metros por unidade do OBJ: leva o raio da parede do cenário a 1 m (a tela o escala para envolver o estádio) */
  readonly escala: number;
}

const R_PAREDE_MM = 37.5; // bg1, bg2, bg3 e bg6 (mesma parede de 37,5 unidades de raio)
const R_PAREDE_BIG = 5031.5; // bg4 e bg5 (o modelo é ~134 vezes maior no OBJ)
const R_PAREDE_DEMO = 25; // demo1208/bg

/** Os 7 cenários do 3DS (bg1 a bg6 e o `bg` da demo): a ordem é a da opção da janela J (1 a 7). */
export const CENARIOS: readonly Cenario[] = [
  ...[1, 2, 3].map((n): Cenario => ({ id: `cenario-bg${n}`, nome: `bg${n}`, bcres: `bg${n}.bcres`, obj: `bg${n}/bg${n}/bg${n}.obj`, escala: 1 / R_PAREDE_MM })),
  { id: 'cenario-bg4', nome: 'bg4', bcres: 'bg4.bcres', obj: 'bg4/bg4/bg4.obj', escala: 1 / R_PAREDE_BIG },
  { id: 'cenario-bg5', nome: 'bg5', bcres: 'bg5.bcres', obj: 'bg5/bg5/bg5.obj', escala: 1 / R_PAREDE_BIG },
  { id: 'cenario-bg6', nome: 'bg6', bcres: 'bg6.bcres', obj: 'bg6/bg6/bg6.obj', escala: 1 / R_PAREDE_MM },
  { id: 'cenario-demo1208', nome: 'bg da demo', bcres: 'demo1208/bg.bcres', obj: 'demo1208_bg/bg/bg.obj', escala: 1 / R_PAREDE_DEMO },
];

/** nome do glb → caminho no acervo (relativo a ele) */
export const MODELOS_CENA: Readonly<Record<string, string>> = {
  lancador: 'modelagem/lancador/lancador.glb',
  ...Object.fromEntries(CENARIOS.map((c) => [c.id, `modelagem/cenarios/${c.id}.glb`])),
};

/** Copia para `saida` os glb de cena que já existem no acervo; devolve os nomes copiados (o que falta fica de fora, sem erro). */
export function instalarCena(saida: string): string[] {
  mkdirSync(saida, { recursive: true });
  const feitos: string[] = [];
  for (const [nome, rel] of Object.entries(MODELOS_CENA)) {
    const origem = join(ACERVO, rel);
    if (!existsSync(origem)) continue;
    copyFileSync(origem, join(saida, `${nome}.glb`));
    feitos.push(nome);
  }
  return feitos;
}
