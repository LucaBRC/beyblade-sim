// claude---(slot-teste)
// O processo de amostra de ram-min.ts: node ram-amostra.ts <arquivo> <pid do pai> <intervalo em ms>. Escreve em <arquivo> o menor valor de RAM livre (MB)
// visto até agora, a cada intervalo, e sai quando o pai deixa de existir (o portão pode morrer sem matá-lo).
import { writeFileSync } from 'node:fs';
import { freemem } from 'node:os';
import { vivo } from './fila.ts';
import { menorRam } from './ram-min.ts';

const [arquivo, pai, intervalo] = process.argv.slice(2);
if (!arquivo || !pai || !intervalo) throw new Error('uso: node ram-amostra.ts <arquivo> <pid do pai> <intervalo em ms>');

let menor: number | null = null;
const amostrar = (): void => {
  menor = menorRam([...(menor === null ? [] : [menor]), freemem() / (1024 * 1024)]);
  writeFileSync(arquivo, String(menor));
};
amostrar();
setInterval(() => {
  if (!vivo(Number(pai))) process.exit(0);
  amostrar();
}, Number(intervalo));
