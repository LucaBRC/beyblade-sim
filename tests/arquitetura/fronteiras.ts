// claude---(fronteiras)
// As fronteiras entre os blocos, como dado. Mudar uma regra = mudar esta tabela
// (e o LEIA-ME.md da raiz), de propósito e num commit próprio.
import ts from 'typescript';

export interface Regra {
  bloco: string;
  /** Prefixo do caminho (relativo à raiz, com '/'). O prefixo mais longo ganha. */
  pasta: string;
  /** Prefixos de arquivo do repositório que o bloco pode importar. */
  pode: string[];
  /** Pacotes externos permitidos ('node:' cobre todos os módulos do Node). */
  pacotes: string[];
  porque: string;
}

export const REGRAS: Regra[] = [
  { bloco: 'core', pasta: 'src/core/', pode: ['src/core/'], pacotes: [],
    porque: 'matemática pura, sem dependência nenhuma' },
  { bloco: 'sim', pasta: 'src/sim/', pode: ['src/core/', 'src/sim/'], pacotes: [],
    porque: 'a física roda no Node e no navegador e só conhece o BeySpec' },
  { bloco: 'content', pasta: 'src/content/', pode: ['src/core/', 'src/content/', 'src/sim/bey-spec.ts', 'src/sim/materiais.ts', 'src/sim/arena.ts', 'src/sim/arcade.ts'], pacotes: ['zod'], // claude---(arcade-choque) RegrasArcade
    porque: 'transforma dados em BeySpec, materiais, arena e regras arcade; do sim só conhece os contratos' },
  { bloco: 'tools', pasta: 'src/tools/', pode: ['src/'], pacotes: ['node:'],
    porque: 'ferramentas usam todos os blocos; nenhum bloco usa as ferramentas' },
  { bloco: 'visao', pasta: 'src/tools/visao/', pode: ['src/'], pacotes: ['three', 'tweakpane', 'three.quarks'], // claude---(painel) claude---(vfx-quarks)
    porque: 'roda no navegador: three sim, node: não; tweakpane (MIT) é o painel F1 de parâmetros; three.quarks (MIT) é o look "Partículas (quarks)" da tecla V' },
  // claude---(contratos-1b)
  { bloco: 'determinismo', pasta: 'src/tools/determinismo/', pode: ['src/'], pacotes: [],
    porque: 'roda no navegador: sem node:; lê tests/replays/*.json por import.meta.glob (não é import)' },
  { bloco: 'game', pasta: 'src/game/', pode: ['src/core/', 'src/game/', 'src/sim/comandos.ts', 'src/sim/bey-spec.ts'], pacotes: [],
    porque: 'pontua os fatos do sim; não mexe na física nem lê dados direto' },
  { bloco: 'pipeline', pasta: 'pipeline/', pode: ['pipeline/', 'src/core/', 'src/content/formatos-gerados.ts'], pacotes: ['node:'],
    porque: 'acervo → data/*.gerado.ts; do content só conhece o formato gerado' },
  { bloco: 'data', pasta: 'data/', pode: ['data/', 'src/content/autoria.ts', 'src/content/formatos-gerados.ts'], pacotes: [],
    porque: 'dado puro: só a linguagem de autoria e o formato gerado' },
];

/** Arquivos `.ts` maiores que isto devem ser divididos (os `*.gerado.ts` ficam de fora). */
export const MAX_LINHAS = 200;

export interface Arquivo {
  caminho: string; // relativo à raiz, com '/'
  texto: string;
}

export function regraDe(caminho: string): Regra | undefined {
  let melhor: Regra | undefined;
  for (const r of REGRAS) {
    if (caminho.startsWith(r.pasta) && (!melhor || r.pasta.length > melhor.pasta.length)) melhor = r;
  }
  return melhor;
}

/** Junta um import relativo ao caminho do arquivo; `null` se sair da raiz. */
function resolverRelativo(de: string, spec: string): string | null {
  const partes = de.split('/').slice(0, -1);
  for (const p of spec.split('/')) {
    if (p === '.' || p === '') continue;
    if (p === '..') {
      if (partes.length === 0) return null;
      partes.pop();
    } else partes.push(p);
  }
  return partes.join('/');
}

function pacotePermitido(spec: string, pacotes: string[]): boolean {
  return pacotes.some((p) => (p.endsWith(':') ? spec.startsWith(p) : spec === p || spec.startsWith(p + '/')));
}

/** Imports e reexports reais do arquivo (o tokenizador do TS ignora strings e comentários). */
export function importsDe(texto: string): string[] {
  return ts.preProcessFile(texto, true, true).importedFiles.map((f) => f.fileName);
}

export function violacoes(arquivos: Arquivo[]): string[] {
  const erros: string[] = [];
  for (const a of arquivos) {
    const regra = regraDe(a.caminho);
    if (!regra) {
      erros.push(`${a.caminho}: fora de todo bloco (declare a pasta em tests/arquitetura/fronteiras.ts)`);
      continue;
    }
    if (!a.caminho.endsWith('.gerado.ts')) {
      const linhas = a.texto.split('\n').length;
      if (linhas > MAX_LINHAS) erros.push(`${a.caminho}: ${linhas} linhas (máximo ${MAX_LINHAS}); divida por responsabilidade`);
    }
    for (const spec of importsDe(a.texto)) {
      if (spec.startsWith('.')) {
        const alvo = resolverRelativo(a.caminho, spec);
        if (alvo === null || !regra.pode.some((p) => alvo.startsWith(p))) {
          erros.push(`${a.caminho} importa ${alvo ?? spec}: ${regra.bloco} só pode importar ${regra.pode.join(', ')} (${regra.porque})`);
        }
      } else if (!pacotePermitido(spec, regra.pacotes)) {
        erros.push(`${a.caminho} importa o pacote '${spec}': ${regra.bloco} só pode usar ${regra.pacotes.join(', ') || 'nenhum pacote'} (${regra.porque})`);
      }
    }
  }
  return erros;
}
