// claude---(catalogo)
// npm run catalogo: escreve docs/parametros.md, a lista de cada número de data/ (gerada, nunca à mão).
// O teste tests/content/catalogo.test.ts gera em memória e compara com o arquivo: a doc não envelhece.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BLOCOS, listarParametros } from '../../content/parametros.ts';
import type { Bloco, Parametro } from '../../content/parametros.ts';
import type { Dados } from '../../content/carregar.ts';
import { carregarDadosNode } from '../node/carregar-dados.ts';

const RAIZ = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..', '..');
export const CAMINHO_CATALOGO = join(RAIZ, 'docs', 'parametros.md');

const TITULOS: Record<Bloco, [string, string]> = {
  beys: ['Beys e peças', 'Massas, alturas e pontas (`data/beys/`, `data/parts/`). A inércia e o centro de massa saem das malhas medidas.'],
  materiais: ['Materiais', 'Atrito, restituição e escoamento por par de materiais (`data/fisica.ts`): bey × bey e roda × estádio.'],
  estadio: ['Estádio', 'Escala, margem de saída, Tornado Ridge e contato do contorno com a tigela (`data/estadios/`).'],
  fisica: ['Física', 'Coeficientes globais (`data/fisica.ts`).'],
  regras: ['Regras', 'Pontuação da partida (`data/regras.ts`).'],
  vfx: ['VFX', 'Limiares dos níveis de impacto (`data/vfx/impactos.ts`); uma fonte só para o grupo.'],
  arcade: ['Arcade', 'Botões de jogo reunidos em `data/arcade.ts` (o sim não sabe que o arquivo existe).'],
};

/** Número com 6 algarismos significativos, igual em qualquer máquina. */
export const fmt = (x: number): string => String(Number(x.toPrecision(6)));
const celula = (s: string): string => s.replace(/\|/g, '\\|').replace(/\s+/g, ' ');
const crit = (p: Parametro): string => (p.faixa ? (p.tuning ? 'sim, com tuning' : p.usada ? 'sim' : 'sim, sem uso (chave morta)') : 'não');

/** Valor e faixa na unidade em que o dono pensa (rpm, mm, g, °); `—` onde o SI já é o humano. */
const HUMANAS: Record<string, [string, number]> = { 'rad/s': ['rpm', 60 / (2 * Math.PI)], m: ['mm', 1000], kg: ['g', 1000], rad: ['°', 180 / Math.PI] };
export function humano(p: Parametro): string {
  const h = HUMANAS[p.unidade];
  if (!h) return '—';
  const faixa = p.faixa ? ` [${fmt(p.faixa.min * h[1])}–${fmt(p.faixa.max * h[1])}]` : '';
  return `${fmt(p.valor * h[1])} ${h[0]}${faixa}`;
}

function linha(p: Parametro): string {
  const chave = [`\`${p.chave}\``, ...p.aliases.map((a) => `= \`${a}\``)].join('<br>');
  const faixa = p.faixa ? `[${fmt(p.faixa.min)}, ${fmt(p.faixa.max)}]` : '—';
  const fonte = p.fonte ? celula(
    `${p.fonte.tipo}: ${p.fonte.ref}`
  ) : p.bloco === 'regras' ? '**sem fonte no dado** (só no comentário de `data/regras.ts`: spec §5, regras do WBO)' : '**sem fonte**';
  return `| ${chave} | ${fmt(p.valor)} | ${p.unidade === '1' ? '–' : p.unidade} | ${humano(p)} | ${faixa} | ${fonte} | \`${p.arquivo}\` | ${crit(p)} |`;
}

const CABECA = '| Chave | Valor (SI) | Unidade | Em unidade humana | Faixa (SI) | Fonte | Origem | Calibrável |\n|---|---|---|---|---|---|---|---|';
const tabela = (ps: Parametro[]): string => `${CABECA}\n${ps.map(linha).join('\n')}\n`;
const ehDesign = (p: Parametro): boolean => p.fonte?.tipo === 'design' || p.aliases.some((a) => a.startsWith('arcade.'));

export function gerarCatalogo(dados: Dados): string {
  const ps = listarParametros(dados);
  const partes = [
    '<!-- claude---(catalogo) -->\n# Catálogo de parâmetros\n',
    '> **Gerado por `npm run catalogo`. Não editar.** Para mudar um número, mude o arquivo de origem em `data/` e rode o comando; o teste `tests/content/catalogo.test.ts` falha se este arquivo ficar para trás.\n',
    'Valor = o efetivo (tuning de `data/tuning/`, se houver; senão o ponto médio da faixa; `fisica.arFormato` usa a média geométrica). Tudo em SI; `–` = adimensional; a coluna "Em unidade humana" repete valor e faixa em rpm, mm, g ou ° (sem arredondar além de 6 algarismos). **Chave** = a do tuning (`resolver`). **Calibrável**: faixa recebe tuning; Medida e número cru, não. Os `*.gerado.ts` (geometria, contornos, alturas) saem do `pipeline/` e não entram número a número.\n',
    `Total: **${ps.length}** parâmetros (${BLOCOS.map((b) => `${b} ${ps.filter((p) => p.bloco === b).length}`).join(', ')}).\n`,
  ];
  for (const b of BLOCOS) {
    const doBloco = ps.filter((p) => p.bloco === b);
    if (doBloco.length > 0) partes.push(`## ${TITULOS[b][0]}\n\n${TITULOS[b][1]}\n\n${tabela(doBloco)}`);
  }
  const jogo = ps.filter(ehDesign);
  partes.push(
    `## Botões de jogo (fonte \`design\` ou em \`data/arcade.ts\`)\n\nEscolhas de jogo, não medidas. Moram nos arquivos de origem; esta seção só os junta (${
      jogo.length
    }).\n\n${
      tabela(jogo)
    }`
  );
  const semFonte = ps.filter((p) => p.fonte === null), semFaixa = ps.filter((p) => p.faixa === null && p.fonte !== null && p.fonte.tipo === 'design');
  const lista = (l: Parametro[]): string => (l.length ? l.map((p) => `\`${p.chave}\``).join(', ') : 'nenhum');
  partes.push(
    `## Lacunas\n\n- **Sem fonte** (${
      semFonte.length
    }): ${
      lista(semFonte)
    }.\n- **Escolha de jogo sem faixa** (${
      semFaixa.length
    }): ${lista(semFaixa)}.\n- Medidas únicas (fonte real, sem faixa) não são lacuna: o valor é o medido.\n- Geradas pelo pipeline, fora desta lista: ${
      dados.geometrias.size
    } geometrias, ${dados.contornos.size} contornos, ${dados.alturas.size} mapa(s) de altura.\n`
  );
  return partes.join('\n');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === join(process.argv[1])) {
  const dados = await carregarDadosNode();
  if (dados.erros.length > 0) throw new Error(`data/ com erro: ${dados.erros.join('; ')}`);
  const texto = gerarCatalogo(dados);
  writeFileSync(CAMINHO_CATALOGO, texto, 'utf8');
  console.log(`docs/parametros.md: ${texto.split('\n').length} linhas`);
}
