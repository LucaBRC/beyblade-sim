// claude---(fronteiras-docs)
// Dependências que o verificador não consegue (ou não deve) resolver como import comum:
// caminho que não é literal (template com ${}, variável) ou glob/URL literal que sai do que o bloco pode importar.
// Cada exceção tem arquivo, forma, alvo (o texto literal, ou null se não é literal) e o motivo.
// Exceção que não casa com nada no código falha o teste: ao tirar o código, tire a linha daqui.
import type { FormaDeDependencia } from './fronteiras-ast.ts';

export interface Excecao {
  arquivo: string;
  forma: FormaDeDependencia;
  alvo: string | null;
  motivo: string;
}

export const EXCECOES: Excecao[] = [
  { arquivo: 'src/content/dados-navegador.ts', forma: 'glob', alvo: '/data/**/*.ts',
    motivo: 'o content valida data/ mas não importa módulo dele: no navegador o Vite entrega todos por glob (no Node, tools/node/carregar-dados.ts)' },
  { arquivo: 'src/tools/ajustes/main.ts', forma: 'glob', alvo: '/data/tuning/*.ts',
    motivo: 'a janela de ajustes (F2) lê os arquivos de data/tuning/ para mostrar de onde cada valor vem; só lê, nada de data/ entra na lógica' },
  { arquivo: 'src/tools/determinismo/main.ts', forma: 'glob', alvo: '/tests/replays/*.json',
    motivo: 'a página de determinismo roda os replays gravados em tests/replays/ no navegador (JSON, não código)' },
  { arquivo: 'src/tools/node/carregar-dados.ts', forma: 'import-dinamico', alvo: null,
    motivo: 'carrega cada módulo de data/ por caminho em disco (pathToFileURL + join), é o carregador de dados do Node' },
  { arquivo: 'src/tools/calibrar/calibrar.ts', forma: 'import-dinamico', alvo: null,
    motivo: 'relê data/tuning/calibracao.ts por caminho em disco para saber quais chaves o calibrador já gravou' },
];
