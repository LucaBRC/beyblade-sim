// claude---(atributos-v4) passo 0a: as linhas do grupo "Atributos e dano" do Em teste e o que o modelo de atributos anula na J, fora do em-teste.ts
// (que estava perto das 200 linhas). Mudança só de lugar: a J fica igual (EM_TESTE na mesma ordem; anuladaPeloV3 com a mesma resposta).
import type { ItemTeste } from './em-teste.ts';

export const ITENS_ATRIBUTOS: readonly ItemTeste[] = [
  // claude---(triangulo-tipos) claude---(triangulo-tipos-2) claude---(opcoes-j) as 3 regras numa linha, com o conjunto medido
  // (docs/agentes/nuvem/triangulo-tipos-2-resultado.md, "Valores recomendados": 2 das 3 setas na meta)
  { id: 'triangulo', grupo: 'atributos', nome: 'Triângulo dos tipos', chave: 'arcade.triangulo.ligado', ligar: 1,
    conjunto: {
      'arcade.triangulo.ganho': 3, 'arcade.triangulo.vReferencia': 0.5, 'arcade.triangulo.pressao': 0.4, 'arcade.triangulo.janela': 1.5,
      'arcade.triangulo.desgaste': 0.3,
    },
    numeros: ['arcade.triangulo.ganho', 'arcade.triangulo.pressao', 'arcade.triangulo.desgaste'],
    frase: 'Ataque vence stamina, stamina vence defesa, defesa vence ataque. Liga as 3 regras com os valores medidos: '
      + 'o choque de quem vem correndo tira mais giro, choques seguidos em pouco tempo tiram cada vez mais, e empurrar devagar sem acertar gasta giro de quem tem DEF alta.' },
  // claude---(atributos-v3) claude---(opcoes-j) a frase sem a fórmula por tipo e o modelo dos status
  // claude---(atributos-v4) a linha vira um seletor 0 / 1 / 2 (o v4 em teste: desligado por padrão, o jogo segue no v3)
  { id: 'atributos-v3', grupo: 'atributos', nome: 'Atributos v3 (notas de 0 a 10)', chave: 'arcade.atributos.modelo', ligar: 1,
    numeros: ['arcade.atributos.notaK'],
    opcoes: [
      { valor: 0, nome: 'Desligado', frase: 'os atributos de antes' }, { valor: 1, nome: 'v3', frase: 'as notas de 0 a 10' },
      { valor: 2, nome: 'v4 (em teste)', frase: 'o v3 com as regras novas do v4; o triângulo, o equilíbrio e o coice base do v3 deixam de valer' },
    ],
    frase: 'Cada peça tem uma nota de 0 a 10 e o ajuste por bey também é em nota. Dano moderado, perda de giro parada normalizada e SPD neutro. Vale no lugar do piso e do teto dos atributos.' },
  // claude---(janela-j) o pedido do dono para o ring-out: o coice base do choque como número (1 = desligado), com a velocidade mínima e o rearme ao lado
  { id: 'coice-base', grupo: 'atributos', nome: 'Coice base do choque', chave: 'arcade.atributos.coiceBase', ligar: 2, soNumero: true, desligadoEm: 1,
    numeros: ['arcade.atributos.coiceVmin', 'arcade.atributos.coiceRearme'],
    frase: 'Todo choque entre beys empurra mais: o 1º instante do choque é multiplicado por este número. Mais alto = mais ring-out. '
      + '1 = desligado, como hoje; a faixa medida vai de 1 a 5 e o slider deixa passar disso. Só vale com o Atributos v3 ligado.' },
  // claude---(balanceamento-v3) claude---(opcoes-j) recuo, inclinação e elástico numa linha, com o conjunto medido (e20massa: nenhum bey passa de 72%)
  { id: 'equilibrio-massa', grupo: 'atributos', nome: 'Equilíbrio entre beys', chave: 'arcade.equilibrio.elastico', ligar: 20,
    conjunto: { 'arcade.equilibrio.tetoElastico': 0.1, 'arcade.equilibrio.recuo': 2, 'arcade.equilibrio.inclinacao': 2 },
    numeros: ['arcade.equilibrio.recuo', 'arcade.equilibrio.inclinacao', 'arcade.equilibrio.tetoElastico'],
    frase: 'O duelo fica mais parelho entre beys de massa diferente: o choque joga o leve menos longe e o inclina menos, e quem passa de 10% de vantagem '
      + 'de giro sobre o outro perde giro mais depressa. Liga as 3 regras com os valores medidos (nenhum bey passa de 72%).' },
];

/** claude---(painel-j-limpeza) o que o Atributos v3 passa por cima (src/content/atributos-arcade.ts e arcade-status.ts): com ele ligado, a janela avisa */
const ANULADAS_PELO_V3: ReadonlySet<string> = new Set(['arcade.atributos.pisoAtributo', 'arcade.atributos.tetoAtributo']); // claude---(opcoes-j)

/**
 * claude---(atributos-v4) o que o v4 passa por cima (compilar-v4.ts: um dono por objeto): o do v3, o coice base e os grupos inteiros do triângulo e do
 * equilíbrio (as linhas com `conjunto` caem pela chave delas, que está no grupo). O `arcade.choque.forca`: com o v4 o teto é o fRef do T1
 */
const ANULADAS_PELO_V4: ReadonlySet<string> = new Set([
  ...ANULADAS_PELO_V3, 'arcade.atributos.coiceBase', 'arcade.atributos.coiceRearme', 'arcade.atributos.coiceVmin', 'arcade.choque.forca',
]);
const GRUPOS_ANULADOS_PELO_V4: readonly string[] = ['arcade.triangulo.', 'arcade.equilibrio.'];

/** claude---(atributos-v4) quem anula a chave com os valores de agora: 'v4' (modelo ≥ 1,5), 'v3' (modelo ≥ 0,5) ou null */
export function anuladaPor(chave: string, valores: Readonly<Record<string, number>>): 'v3' | 'v4' | null {
  const modelo = valores['arcade.atributos.modelo'] ?? 0;
  if (modelo >= 1.5 && (ANULADAS_PELO_V4.has(chave) || GRUPOS_ANULADOS_PELO_V4.some((g) => chave.startsWith(g)))) return 'v4';
  return modelo >= 0.5 && ANULADAS_PELO_V3.has(chave) ? 'v3' : null;
}
/** a chave não vale com o modelo de agora (o nome ficou do v3; vale também para o v4) */
export const anuladaPeloV3 = (chave: string, valores: Readonly<Record<string, number>>): boolean => anuladaPor(chave, valores) !== null;
/** claude---(atributos-v4) o aviso da linha anulada */
export const avisoAnulada = (chave: string, valores: Readonly<Record<string, number>>): string => (
  anuladaPor(chave, valores) === 'v4' ? 'não vale com Atributos v4 ligado' : 'não vale com Atributos v3 ligado'
);
