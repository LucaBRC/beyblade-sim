// claude---(pacote-no-portao) L2 (pesada): o contrato do pacote no portão, de ponta a ponta. Roda o vitest de verdade sobre a fixture
// (pacote-recursos/pacote.fixture.ts), numa CÓPIA TEMPORÁRIA do pacote (nunca o public/ real): com PORTAO_EXIGE_ASSETS=1, apagar o glb de um bey (ou o
// manifesto, ou um bey novo sem glb, o caso do Counter Tempo 130RS) fica vermelho e lista o que falta; um glb que existe mas é inválido também, e um
// nome de som fora do manifesto; sem a variável, pula, com o motivo no nome.
import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GLB_DE_MODO, montarPacoteFalso } from './pacote-recursos/pacote-falso.ts';
import { SONS_OBRIGATORIOS } from './pacote-recursos/sons.ts';

const RAIZ = fileURLToPath(new URL('../../', import.meta.url));

interface Resultado { codigo: number | null; passou: number; falhou: number; pulou: number; mensagens: string; titulos: string }
interface Json {
  numPassedTests: number; numFailedTests: number; numPendingTests: number;
  testResults: { assertionResults: { title: string; failureMessages: string[] }[] }[];
}

/** Monta o pacote falso, deixa `estragar` mexer nele e roda a fixture num vitest filho (sem as VITEST_* do que roda este teste), com ou sem a variável. */
function rodar(exige: boolean, estragar: (pacote: string) => void = () => undefined): Resultado {
  const pacote = montarPacoteFalso(), pasta = mkdtempSync(join(tmpdir(), 'pacote-contrato-'));
  const saida = join(pasta, 'resultado.json');
  try {
    estragar(pacote);
    const herdadas = Object.entries(process.env).filter(([k]) => !k.startsWith('VITEST') && k !== 'PORTAO_EXIGE_ASSETS');
    const env: NodeJS.ProcessEnv = { ...Object.fromEntries(herdadas), PACOTE_RAIZ: pacote, ...(exige ? { PORTAO_EXIGE_ASSETS: '1' } : {}) };
    const args = [
      join(RAIZ, 'node_modules/vitest/vitest.mjs'), 'run', '-c', 'tests/pipeline/pacote-recursos/pacote.config.ts', '--maxWorkers=1',
      '--reporter=json', `--outputFile.json=${saida}`,
    ];
    const r = spawnSync(process.execPath, args, { cwd: RAIZ, env, encoding: 'utf8' });
    const j = JSON.parse(readFileSync(saida, 'utf8')) as Json;
    const todos = j.testResults.flatMap((t) => t.assertionResults);
    return {
      codigo: r.status, passou: j.numPassedTests, falhou: j.numFailedTests, pulou: j.numPendingTests,
      mensagens: todos.flatMap((a) => a.failureMessages).join('\n'), titulos: todos.map((a) => a.title).join('\n'),
    };
  } finally { rmSync(pacote, { recursive: true, force: true }); rmSync(pasta, { recursive: true, force: true }); }
}

const apagar = (rel: string) => (pacote: string) => unlinkSync(join(pacote, rel));

describe('o pacote no portão, de ponta a ponta (vitest filho sobre uma cópia temporária do pacote)', () => {
  it('pacote completo: verde, com ou sem a variável', () => {
    expect(rodar(true)).toMatchObject({ codigo: 0, passou: 1, falhou: 0, pulou: 0 });
    expect(rodar(false)).toMatchObject({ codigo: 0, passou: 1, falhou: 0, pulou: 0 });
  });

  it('com a variável e o glb de um bey apagado: vermelho, e a falha lista só esse glb', () => {
    const r = rodar(true, apagar('public/modelos/bey-b.glb'));
    expect(r.codigo).not.toBe(0);
    expect(r).toMatchObject({ passou: 0, falhou: 1, pulou: 0 });
    expect(r.mensagens).toContain('PORTAO_EXIGE_ASSETS=1: faltam 1 recurso(s)');
    expect(r.mensagens).toContain('bey-b.glb');
    expect(r.mensagens).not.toContain('bey-a.glb');
  });

  it('com a variável, um bey novo em data/beys sem glb (o caso do Counter Tempo 130RS) reprova', () => {
    const r = rodar(true, (pacote) => writeFileSync(join(pacote, 'data/beys/bey-c.ts'), '// bey novo, sem glb\n'));
    expect(r.codigo).not.toBe(0);
    expect(r).toMatchObject({ falhou: 1 });
    expect(r.mensagens).toContain('bey-c.glb');
  });

  // claude---(modos-malhas) o achado do exe: public/modelos sem os glb de modo e o pacote saiu, com o modo caindo no de fábrica
  it('com a variável, o glb de um modo com malha própria apagado reprova, e a falha lista só ele', () => {
    const r = rodar(true, apagar(`public/modelos/${GLB_DE_MODO}.glb`));
    expect(r.codigo).not.toBe(0);
    expect(r).toMatchObject({ passou: 0, falhou: 1, pulou: 0 });
    expect(r.mensagens).toContain('PORTAO_EXIGE_ASSETS=1: faltam 1 recurso(s)');
    expect(r.mensagens).toContain(`${GLB_DE_MODO}.glb`);
  });

  it('com a variável, o manifesto de sons apagado reprova', () => {
    const r = rodar(true, apagar('public/sfx/manifesto.json'));
    expect(r.codigo).not.toBe(0);
    expect(r.mensagens).toContain('manifesto.json');
  });

  it('com a variável, um glb que existe mas tem o cabeçalho inválido também reprova (a mesma conferência do app:pacote)', () => {
    const r = rodar(true, (pacote) => writeFileSync(join(pacote, 'public/modelos/bey-a.glb'), 'não é um glb, mas tem mais de doze bytes'));
    expect(r.codigo).not.toBe(0);
    expect(r).toMatchObject({ falhou: 1 });
    expect(r.mensagens).toMatch(/GLB inválido/);
  });

  it('com a variável, um som que o jogo toca e que não está no manifesto reprova (o nome, não o arquivo: o wav do manifesto continua lá)', () => {
    const nome = SONS_OBRIGATORIOS.at(-1)!;
    const r = rodar(true, (pacote) => {
      const arq = join(pacote, 'public/sfx/manifesto.json');
      const manifesto = JSON.parse(readFileSync(arq, 'utf8')) as Record<string, unknown>;
      delete manifesto[nome];
      writeFileSync(arq, JSON.stringify(manifesto));
    });
    expect(r.codigo).not.toBe(0);
    expect(r).toMatchObject({ falhou: 1 });
    expect(r.mensagens).toContain(`Som obrigatório ausente no manifesto: ${nome}`);
  });

  it('sem a variável (agente na worktree): o glb apagado pula, com o motivo no nome, e o vitest sai verde', () => {
    const r = rodar(false, apagar('public/modelos/bey-b.glb'));
    expect(r).toMatchObject({ codigo: 0, passou: 0, falhou: 0, pulou: 1 });
    expect(r.titulos).toContain('pula sem PORTAO_EXIGE_ASSETS=1: faltam 1 recurso(s) do pacote');
  });
});
