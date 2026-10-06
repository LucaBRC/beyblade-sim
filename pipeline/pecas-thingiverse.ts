// claude---(leva-thingiverse)
// As peças do Thingiverse (acervo/malhas-imprimiveis/) que o jogo não tinha. As malhas vêm em orientação de impressão (z para
// cima, às vezes de cabeça para baixo, às vezes deslocadas na placa): `orientar-thingiverse.ts` grava cada uma já orientada
// (mm, Y para cima, fundo em y = 0, eixo em x = z = 0) em acervo/modelagem/fisica/thingiverse/<id>--<material>.stl, e
// `fontes-thingiverse.ts` lê esses arquivos crus, como as fontes `modelagem`.
//
// modo: 'reto' = o fundo da peça é o z menor (roda, clear wheel e track com o assento de ponta de r 5,9 mm em z menor):
//         (x, y, z) -> (x, z, -y), proper (det +1);
//       'inv' = o fundo é o z MAIOR (a ponta de contato, o track de cabeça para baixo): (x, y, z) -> (x, -z, y), proper (det +1).
// Trocar só y por z espelharia a malha (a BSF e a LRF têm quiralidade): nunca.
export interface PecaThingiverse {
  readonly id: string;
  /** relativo a acervo/malhas-imprimiveis/; mais de um arquivo = peça de várias malhas no mesmo quadro (LRF: corpo + borracha) */
  readonly origem: readonly string[];
  readonly modo: 'reto' | 'inv';
  /** sufixo do nome do STL de física (--plastico, --metal, --pc, --plastico-e-borracha) */
  readonly material: string;
  /** peça de várias malhas: o nome (sem o id) do STL de cada uma, na ordem de `origem` (o material de cada região de contato) */
  readonly partes?: readonly string[];
}

const T = (n: string): string => `thingiverse-${n}`;
const PARTES = T('7138790-beyblade-metal-fight-metal-fusion-parts');
const RODAS = T('7156620-beyblade-plastic-and-metal-fusion-wheels');
const CLEAR = T('7155622-beyblade-clear-wheels');

export const PECAS_THINGIVERSE: readonly PecaThingiverse[] = [
  { id: 'tr-160', origem: [`${PARTES}/160.stl`], modo: 'inv', material: 'plastico' },
  { id: 'tr-sr200', origem: [`${PARTES}/SR200.stl`], modo: 'reto', material: 'plastico' },
  { id: 'bo-bsf', origem: [`${PARTES}/BSF.stl`], modo: 'inv', material: 'plastico' },
  { id: 'bo-bwd', origem: [`${PARTES}/BWD.stl`], modo: 'inv', material: 'plastico' },
  { id: 'bo-gf', origem: [`${PARTES}/GF_Hasbro.stl`], modo: 'inv', material: 'plastico' },
  { id: 'bo-sb', origem: [`${PARTES}/SB.stl`], modo: 'inv', material: 'plastico' },
  { id: 'bo-wsf', origem: [`${PARTES}/WSF.stl`], modo: 'inv', material: 'plastico' },
  {
    id: 'bo-lrf', origem: [`${PARTES}/R2F__LRF_Tip_Hasbro.stl`, `${PARTES}/LRF_Rubber.stl`], modo: 'inv', material: 'plastico-e-borracha',
    partes: ['corpo--plastico', 'borracha--borracha']
  },
  { id: 'bo-cf-thingiverse', origem: [`${PARTES}/CF.stl`], modo: 'inv', material: 'plastico' },
  { id: 'bo-pf-thingiverse', origem: [`${PARTES}/PF.stl`], modo: 'inv', material: 'plastico' },
  { id: 'mw-clay', origem: [`${RODAS}/clay.stl`], modo: 'reto', material: 'plastico' },
  { id: 'mw-cyber', origem: [`${RODAS}/cyber.stl`], modo: 'reto', material: 'metal' },
  { id: 'mw-khaosx', origem: [`${RODAS}/khaosx.stl`], modo: 'reto', material: 'metal' },
  { id: 'mw-mad', origem: [`${RODAS}/mad.stl`], modo: 'reto', material: 'plastico' },
  { id: 'cw-gemios', origem: [`${CLEAR}/gemios.stl`], modo: 'reto', material: 'pc' },
  { id: 'cw-pisces', origem: [`${CLEAR}/pieces.stl`], modo: 'reto', material: 'pc' },
];

export const PASTA_FISICA = 'modelagem/fisica/thingiverse';
export const arquivoFisica = (p: PecaThingiverse): string => `${PASTA_FISICA}/${p.id}--${p.material}.stl`;
