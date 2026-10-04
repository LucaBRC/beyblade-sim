// claude---(tigela-lisa) O BB-10 de hoje (bacia, Tornado Ridge, paredes, saídas, contato) com a tigela trocada pelo perfil radial
// C2 (z'' linear por partes, plano até 90 mm) no mapa gerado dele (bb10-liso.alturas.gerado.ts, por pipeline/gerar-liso.ts). Pedido
// do dono (04-10-2026): testar o BB-10 sem os "dentes" da malha do dump, como opção (tecla E); o padrão continua o BB-10. O tuning
// espelha as chaves do bb10 (data/tuning/bb10-liso.ts), como o bb10-sem-bacia: a única diferença é o chão da tigela.
import bb10 from './bb10.ts';

export default { ...bb10, id: 'bb10-liso', nome: 'BB-10 tigela lisa', alturas: 'bb10-liso' };
