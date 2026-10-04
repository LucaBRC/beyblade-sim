// claude---(bb10-variantes) O BB-10 como era até 03-10-2026 às 23h: sem o rebaixo central (a bacia de e92acfb), com o centro plano
// do dump. Pedido do dono (04-10-2026): ver o estádio com e sem a inclinação nova lado a lado (tecla E). Tudo o mais vem do
// bb10.ts (o mesmo objeto, menos a bacia), e o tuning espelha as chaves do bb10 (data/tuning/bb10-sem-bacia.ts): a única
// diferença entre os dois é o rebaixo.
import bb10 from './bb10.ts';

const { bacia: _semBacia, ...resto } = bb10;
export default { ...resto, id: 'bb10-sem-bacia', nome: 'BB-10 sem a bacia (até 03-10)' };
