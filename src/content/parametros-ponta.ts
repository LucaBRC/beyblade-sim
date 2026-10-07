// claude---(sistema-4d) as folhas numéricas das pontas no catálogo (saiu de parametros.ts): o contato, a troca pelo
// giro (recursiva), as variantes e o corte do contorno do fundo 4D. As chaves são as que compilar-ponta.ts resolve.
import type { Valor } from './autoria.ts';
import type { Bey, ContatoDaPonta, Tip } from './tipos.ts';

/** `add(chave, valor, campo, unidade?)`: o `add` de parametros.ts com bloco e arquivo já fixados. */
export type AdicionarFolha = (chave: string, v: Valor, campo: string, unidade?: string) => void;

/** As folhas de um contato com prefixo `base` (tips.<id>, tips.<id>.variantes.<nome>, ….troca.ponta). */
export function folhasDoContato(base: string, t: ContatoDaPonta, add: AdicionarFolha): void {
  add(`${base}.raio`, t.raio, 'raio');
  add(`${base}.atrito`, t.atrito, 'atrito');
  add(`${base}.raioGiro`, t.raioGiro, 'raioGiro');
  if (t.estabilidadeLivre) add(`${base}.estabilidadeLivre`, t.estabilidadeLivre, 'estabilidadeLivre'); // claude---(tirar-ponta-solta)
  if (t.composta) { // claude---(ray-striker)
    const k = t.composta;
    add(`${base}.composta.atritoApice`, k.atritoApice, 'atritoApice');
    add(`${base}.composta.raioGiroApice`, k.raioGiroApice, 'raioGiroApice');
    add(`${base}.composta.anel.raio`, k.anel.raio, 'anelRaio');
    add(`${base}.composta.anel.folga`, k.anel.folga, 'anelFolga');
    add(`${base}.composta.anel.atrito`, k.anel.atrito, 'anelAtrito');
    add(`${base}.composta.anel.raioGiro`, k.anel.raioGiro, 'anelRaioGiro');
    add(`${base}.composta.anel.correcaoMaxima`, k.anel.correcaoMaxima, 'anelCorrecaoMaxima');
  }
  if (t.troca) {
    add(`${base}.troca.abaixoDe`, t.troca.abaixoDe, 'abaixoDe', 'rad/s');
    folhasDoContato(`${base}.troca.ponta`, t.troca.ponta, add);
  }
}

/** As folhas dos modos de um bey (o frame livre, o giro do frame e da clear wheel, a altura do track; a chave é a que compilar-bey.ts resolve). */
export function folhasDosModos(beyId: string, b: Bey, add: AdicionarFolha): void {
  if (b.clearWheelSobARoda) add(`${beyId}.clearWheelSobARoda`, b.clearWheelSobARoda, 'clearWheelSobARoda'); // claude---(integra-stl) roda 4D em duas peças
  if (b.trackSobARoda) add(`${beyId}.trackSobARoda`, b.trackSobARoda, 'trackSobARoda'); // claude---(integra-assets)
  if (b.faceSobARoda) add(`${beyId}.faceSobARoda`, b.faceSobARoda, 'faceSobARoda'); // claude---(integra-assets)
  for (const m of b.modos ?? []) {
    if (m.frameLivre) add(`${beyId}.modos.${m.id}.frameLivre`, m.frameLivre, 'frameLivre', '1');
    if (m.giroDaRoda) add(`${beyId}.modos.${m.id}.giroDaRoda`, m.giroDaRoda, 'giroDaRoda', 'rad'); // claude---(integra-stl)
    if (m.giroDaClear) add(`${beyId}.modos.${m.id}.giroDaClear`, m.giroDaClear, 'giroDaClear', 'rad'); // claude---(modos-motor)
    if (m.alturaDoTrack) add(`${beyId}.modos.${m.id}.alturaDoTrack`, m.alturaDoTrack, 'alturaDoTrack', 'm'); // claude---(modos-motor)
  }
}

/** As folhas da peça ponta (sem a massa, que o laço das peças lista). */
export function folhasDaPonta(id: string, t: Tip, add: AdicionarFolha): void {
  folhasDoContato(`tips.${id}`, t, add);
  if (t.fundo4d) add(`tips.${id}.fundo4d.contornoAcimaDe`, t.fundo4d.contornoAcimaDe, 'contornoAcimaDe', 'm');
  for (const [nome, v] of Object.entries(t.variantes ?? {})) folhasDoContato(`tips.${id}.variantes.${nome}`, v, add);
}
