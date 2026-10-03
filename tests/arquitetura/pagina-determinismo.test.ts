// claude---(determinismo)
// A página de determinismo do navegador (src/tools/determinismo/main.ts) não pode envelhecer em relação ao
// teste dos replays do Node: os dois montam o mundo pela mesma função (rodarReplay de src/tools/replay.ts)
// e carregam os dados pelo mesmo validador. Se a página montar o mundo por conta própria, uma opção nova
// do mundo (manifold, warm start, materiais, arena) fica de fora só no navegador e o replay diverge lá.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { importsDe } from './fronteiras.ts';

const PAGINA = 'src/tools/determinismo/main.ts';
const TESTE_NODE = 'tests/replays/replays.test.ts';

/** O que impede a página de rodar os replays exatamente como o teste do Node. */
function problemasDaPagina(texto: string): string[] {
  const problemas: string[] = [];
  const imports = importsDe(texto);
  if (!imports.includes('../replay.ts') || !/\brodarReplay\s*\(/.test(texto)) problemas.push('não roda o replay por rodarReplay de ../replay.ts');
  if (!imports.includes('../../content/dados-navegador.ts')) problemas.push('não carrega os dados por content/dados-navegador.ts');
  for (const i of imports) {
    if (/\/sim\//.test(i) || /\/content\/compilar-/.test(i)) problemas.push(`monta o mundo por conta própria (import ${i})`);
  }
  if (/\b(criarMundo|passo|hashMundo)\s*\(/.test(texto)) problemas.push('chama o mundo direto em vez de rodarReplay');
  return problemas;
}

describe('página de determinismo do navegador', () => {
  it('roda os replays pela mesma função do teste do Node', () => {
    expect(problemasDaPagina(readFileSync(PAGINA, 'utf8'))).toEqual([]);
  });

  it('o teste do Node usa a mesma função', () => {
    const texto = readFileSync(TESTE_NODE, 'utf8');
    expect(importsDe(texto)).toContain('../../src/tools/replay.ts');
    expect(texto).toMatch(/\brodarReplay\s*\(/);
  });

  it('acusa uma página que monta o mundo sozinha', () => {
    const velha = [
      "import { carregarDadosNavegador } from '../../content/dados-navegador.ts';",
      "import { criarMundo, passo } from '../../sim/mundo.ts';",
      "import { compilarBey } from '../../content/compilar-bey.ts';",
      'const m = criarMundo({ beys: [] }); passo(m);',
    ].join('\n');
    const problemas = problemasDaPagina(velha);
    expect(problemas).toContain('não roda o replay por rodarReplay de ../replay.ts');
    expect(problemas).toContain('monta o mundo por conta própria (import ../../sim/mundo.ts)');
    expect(problemas).toContain('monta o mundo por conta própria (import ../../content/compilar-bey.ts)');
    expect(problemas).toContain('chama o mundo direto em vez de rodarReplay');
  });
});
