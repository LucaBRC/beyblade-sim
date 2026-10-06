// claude---(fronteiras)
// As fronteiras entre os blocos, como dado. Mudar uma regra = mudar esta tabela
// (e o LEIA-ME.md da raiz), de propósito e num commit próprio.
import { dependenciasDe, type Dependencia } from './fronteiras-ast.ts'; // claude---(fronteiras-docs)
import { EXCECOES, type Excecao } from './fronteiras-excecoes.ts';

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
  // claude---(arcade-choque) RegrasArcade claude---(a2-ganchos) o contrato das regras arcade mora em regras/
  { bloco: 'content', pasta: 'src/content/',
    pode: ['src/core/', 'src/content/', 'src/sim/bey-spec.ts', 'src/sim/materiais.ts', 'src/sim/arena.ts', 'src/regras/arcade.ts'], pacotes: ['zod'],
    porque: 'transforma dados em BeySpec, materiais, arena e regras arcade; do sim só conhece os contratos' },
  // claude---(a2-ganchos) as regras de jogo (arcade, crista que segura) moram fora do sim e entram pelos ganchos dele (src/sim/ganchos.ts)
  { bloco: 'regras', pasta: 'src/regras/',
    pode: [
      'src/core/', 'src/regras/', 'src/sim/corpo.ts', 'src/sim/impulsos.ts', 'src/sim/arena.ts', 'src/sim/comandos.ts', 'src/sim/ganchos.ts', 'src/sim/mundo.ts'
    ],
    pacotes: [],
    porque: 'regra de jogo: o sim a chama pelos ganchos e não a conhece; ela usa o corpo, o contato (impulsos), a arena, os comandos, os ganchos e o mundo (para registrar); só + − × ÷ e sqrt (determinismo)' },
  { bloco: 'tools', pasta: 'src/tools/', pode: ['src/'], pacotes: ['node:'],
    porque: 'ferramentas usam todos os blocos; nenhum bloco usa as ferramentas' },
  { bloco: 'visao', pasta: 'src/tools/visao/', pode: ['src/'], pacotes: ['three', 'tweakpane', 'three.quarks'], // claude---(painel) claude---(vfx-quarks)
    porque:
      'roda no navegador: three sim, node: não; tweakpane (MIT) é o painel F1 de parâmetros; three.quarks (MIT) é o look "Partículas (quarks)" da tecla V' },
  // claude---(contratos-1b)
  { bloco: 'determinismo', pasta: 'src/tools/determinismo/', pode: ['src/'], pacotes: [],
    porque: 'roda no navegador: sem node:; lê tests/replays/*.json por import.meta.glob (exceção listada em fronteiras-excecoes.ts)' },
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

/** Imports, reexports e import()/require() com caminho literal (o AST ignora strings e comentários). */
export function importsDe(texto: string): string[] {
  return dependenciasDe(texto)
    .filter((d) => (d.forma === 'import' || d.forma === 'import-dinamico') && d.alvo !== null)
    .map((d) => d.alvo as string);
}

/** Diretório estático de um glob (até o primeiro curinga); `/x` é relativo à raiz, como no Vite. */
function alvoDoGlob(de: string, padrao: string): string | null {
  const estatico = padrao.split(/[*?[{(!]/)[0] ?? '';
  const dir = estatico.slice(0, estatico.lastIndexOf('/') + 1);
  if (dir.startsWith('/')) return dir.slice(1);
  return dir.startsWith('.') ? resolverRelativo(de, dir) : null;
}

const casa = (e: Excecao, arquivo: string, d: Dependencia): boolean =>
  e.arquivo === arquivo && e.forma === d.forma && e.alvo === d.alvo;

const VERBO: Record<Dependencia['forma'], string> = {
  'import': 'importa', 'import-dinamico': 'importa (import/require dinâmico)',
  'glob': 'lê por import.meta.glob', 'url': 'aponta com new URL', 'reference': 'referencia (/// <reference>)',
};

/** Checa uma dependência; devolve a mensagem de erro ou null. */
function erroDe(a: Arquivo, regra: Regra, d: Dependencia, excecoes: Excecao[]): string | null {
  if (excecoes.some((e) => casa(e, a.caminho, d))) return null;
  const verbo = VERBO[d.forma];
  if (d.alvo === null) {
    return `${
      a.caminho
    } ${verbo} um caminho que não é literal: o verificador não resolve; use literal ou liste em tests/arquitetura/fronteiras-excecoes.ts com o motivo`;
  }
  const relativo = d.alvo.startsWith('.');
  if (d.forma === 'glob' || relativo) {
    const alvo = d.forma === 'glob' ? alvoDoGlob(a.caminho, d.alvo) : resolverRelativo(a.caminho, d.alvo);
    if (alvo === null || !regra.pode.some((p) => alvo.startsWith(p) || (alvo + '/').startsWith(p))) {
      return `${a.caminho} ${verbo} ${alvo ?? d.alvo}: ${regra.bloco} só pode importar ${regra.pode.join(', ')} (${regra.porque})`;
    }
    return null;
  }
  if (d.forma === 'url') return `${a.caminho} ${verbo} ${d.alvo}: só caminho relativo é resolvido (${regra.bloco})`;
  return pacotePermitido(d.alvo, regra.pacotes) ? null
    : `${a.caminho} ${verbo} o pacote '${d.alvo}': ${regra.bloco} só pode usar ${regra.pacotes.join(', ') || 'nenhum pacote'} (${regra.porque})`;
}

export function violacoes(arquivos: Arquivo[], excecoes: Excecao[] = EXCECOES): string[] {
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
    for (const d of dependenciasDe(a.texto)) {
      const erro = erroDe(a, regra, d, excecoes);
      if (erro) erros.push(erro);
    }
  }
  return erros;
}

/** Exceções que não casam com nenhuma dependência do código (sobra: tire da lista). */
export function excecoesSemUso(arquivos: Arquivo[], excecoes: Excecao[] = EXCECOES): string[] {
  return excecoes
    .filter((e) => !arquivos.some((a) => a.caminho === e.arquivo && dependenciasDe(a.texto).some((d) => casa(e, a.caminho, d))))
    .map((e) => `${e.arquivo} (${e.forma}, ${e.alvo ?? 'não literal'})`);
}
