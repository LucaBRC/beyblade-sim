// claude---(fundacao)
// Prova que o Node roda TypeScript direto (type stripping), sem build: node tests/fundacao-node.ts
import { saudacao } from './fundacao-apoio.ts';

console.log(saudacao('node + ts'));
