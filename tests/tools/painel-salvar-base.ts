// claude---(faxina)
// O que os dois arquivos de teste do Salvar dividem: catálogo, fixture e a pasta temporária de cada teste.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach } from 'vitest';
import { listarParametros } from '../../src/content/parametros.ts';
import type { Parametro } from '../../src/content/parametros.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';

const dados = await carregarDadosNode();
export const catalogo: Parametro[] = listarParametros(dados);
export const faixaDe = (chave: string): { min: number; max: number } => catalogo.find((p) => p.chave === chave)!.faixa!;
export const ALTURA = 'estadios.bb10.crista.altura';
export const OUTRA = 'fisica.arFormato';
export const ARQ = 'fixture.ts';
export const NL = /\r?\n/;
export const meio = (chave: string): number => { const f = faixaDe(chave); return (f.min + f.max) / 2; };
export const FIXTURE = [
  '// fixture do teste: não é o tuning real',
  'export default {',
  `  '${ALTURA}': 0.0021, // fonte: nota qualquer (2,1 mm)`,
  `  '${OUTRA}': 2.5, // outra chave, não pode mudar`,
  '};',
  '',
].join('\n');


/** Registra o beforeEach/afterEach da pasta temporária; `raiz` muda a cada teste. */
export function usarPasta() {
  const pasta = {
    raiz: '',
    arquivo: (nome = ARQ): string => readFileSync(join(pasta.raiz, 'data', 'tuning', nome), 'utf8'),
    escrever: (texto: string, nome = ARQ): void => writeFileSync(join(pasta.raiz, 'data', 'tuning', nome), texto, 'utf8'),
  };
  beforeEach(() => {
    pasta.raiz = mkdtempSync(join(tmpdir(), 'painel-'));
    mkdirSync(join(pasta.raiz, 'data', 'tuning'), { recursive: true });
    pasta.escrever(FIXTURE);
  });
  afterEach(() => rmSync(pasta.raiz, { recursive: true, force: true }));
  return pasta;
}
