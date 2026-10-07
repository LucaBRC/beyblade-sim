// claude---(testes-camadas) L2 (pesada): o contrato PORTAO_EXIGE_ASSETS de ponta a ponta. Roda o vitest de verdade sobre a fixture
// (exige-assets/contrato.fixture.ts): com a variável e o glb de um bey que falta, fica vermelho e lista o que falta; o que o pacote não exige
// (glb de peça) pula, com o motivo impresso; sem a variável, tudo pula.
import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = fileURLToPath(new URL('../../', import.meta.url));

interface Resultado { codigo: number | null; passou: number; falhou: number; pulou: number; mensagens: string; impresso: string }
interface Json {
  numPassedTests: number; numFailedTests: number; numPendingTests: number;
  testResults: { assertionResults: { failureMessages: string[] }[] }[];
}

/** Roda a fixture num vitest filho, com ou sem a variável (sem as VITEST_* do vitest que está rodando este teste). */
function rodarFixture(exige: boolean): Resultado {
  const pasta = mkdtempSync(join(tmpdir(), 'exige-assets-'));
  const saida = join(pasta, 'resultado.json');
  try {
    const herdadas = Object.entries(process.env).filter(([k]) => !k.startsWith('VITEST') && k !== 'PORTAO_EXIGE_ASSETS');
    const env: NodeJS.ProcessEnv = { ...Object.fromEntries(herdadas), ...(exige ? { PORTAO_EXIGE_ASSETS: '1' } : {}) };
    const args = [
      join(RAIZ, 'node_modules/vitest/vitest.mjs'), 'run', '-c', 'tests/pipeline/exige-assets/contrato.config.ts', '--maxWorkers=1',
      '--reporter=default', '--reporter=json', `--outputFile.json=${saida}`, // o default imprime o console dos testes (o motivo do pulo); o json só o resultado
    ];
    const r = spawnSync(process.execPath, args, { cwd: RAIZ, env, encoding: 'utf8' });
    const j = JSON.parse(readFileSync(saida, 'utf8')) as Json;
    const mensagens = j.testResults.flatMap((t) => t.assertionResults.flatMap((a) => a.failureMessages)).join('\n');
    return { codigo: r.status, passou: j.numPassedTests, falhou: j.numFailedTests, pulou: j.numPendingTests, mensagens, impresso: `${r.stdout}${r.stderr}` };
  } finally { rmSync(pasta, { recursive: true, force: true }); }
}

describe('PORTAO_EXIGE_ASSETS, de ponta a ponta (vitest filho sobre a fixture)', () => {
  it('com a variável e o glb de um bey que falta: vermelho, e a falha lista o glb e o acervo que faltam, não o glb de peça', () => {
    const r = rodarFixture(true);
    expect(r.codigo).not.toBe(0);
    expect(r).toMatchObject({ passou: 2, falhou: 2, pulou: 1 });
    expect(r.mensagens).toContain('PORTAO_EXIGE_ASSETS=1: faltam 1 recurso(s)');
    expect(r.mensagens).toContain('bey-falso.glb');
    expect(r.mensagens).toContain('acervo-que-nao-existe');
    expect(r.mensagens).not.toContain('peca-falsa.glb');
  });

  it('com a variável, o glb de peça que falta (fora do pacote) pula e o motivo é impresso', () => {
    const r = rodarFixture(true);
    expect(r.impresso).toContain('fora do que o pacote exige');
    expect(r.impresso).toContain('peca-falsa.glb');
  });

  it('sem a variável (agentes na worktree): verde, e os três testes sem recurso pulam', () => {
    const r = rodarFixture(false);
    expect(r.codigo).toBe(0);
    expect(r).toMatchObject({ passou: 2, falhou: 0, pulou: 3 });
    expect(r.impresso).not.toContain('fora do que o pacote exige');
  });
});
