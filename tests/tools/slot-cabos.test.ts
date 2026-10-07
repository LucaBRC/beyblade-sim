// claude---(slot-teste)
// Os cabos da trava de slot (slot.ts): o que liga o `testar`, o portão e o pacote a ela, o maxWorkers 2 como padrão, o .gitignore e os dois testes que
// passavam calados. Lê os arquivos; o comando `testar` roda de verdade só até a trava (RAM fingida baixa), sem tsc nem vitest, em diretório temporário.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const RAIZ = fileURLToPath(new URL('../../', import.meta.url));
const ler = (f: string): string => readFileSync(join(RAIZ, f), 'utf8').replace(/\r\n/g, '\n');

describe('maxWorkers 2 como padrão', () => {
  it('vite.config.ts e vite.pesados.config.ts usam 2, e nenhuma config do vitest usa 4', () => {
    expect(ler('vite.config.ts')).toMatch(/maxWorkers:\s*2\b/);
    expect(ler('vite.pesados.config.ts')).toMatch(/maxWorkers:\s*2\b/);
    for (const f of readdirSync(RAIZ).filter((n) => /^vite.*\.config\.ts$/.test(n))) expect(ler(f), f).not.toMatch(/maxWorkers:\s*4\b/);
  });
});

describe('quem pega slot', () => {
  it('o npm run testar existe', () => {
    const pkg = JSON.parse(ler('package.json')) as { scripts: Record<string, string> };
    expect(pkg.scripts.testar).toBe('node src/tools/fila/testar.ts');
  });

  it('o portão pega o slot depois do --explicar (que não roda nada) e antes de qualquer tsc ou vitest', () => {
    const t = ler('src/tools/portao/portao.ts');
    const onde = (trecho: string): number => t.indexOf(trecho);
    const [explicar, pega, tsc, vitest] = [onde('if (explicar)'), onde('await pegarOuSair(modo,'), onde("rodar('tsc'"), onde("rodar('vitest'")];
    expect(explicar).toBeGreaterThan(-1);
    expect(pega).toBeGreaterThan(explicar);
    expect(tsc).toBeGreaterThan(pega);
    expect(vitest).toBeGreaterThan(pega);
  });

  it('o app:pacote pega os 2 slots e a medição antes do tsc', () => {
    const t = ler('electron/comandos.mjs');
    const pega = t.indexOf("pegarOuSair('pacote'");
    expect(pega).toBeGreaterThan(-1);
    expect(t.indexOf("'node_modules/typescript/bin/tsc'")).toBeGreaterThan(pega);
  });

  it('o .gitignore ignora os dois cadeados (senão o carimbo do portão no principal sai sujo)', () => {
    const linhas = ler('.gitignore').split('\n');
    expect(linhas).toContain('.slot-teste-1/');
    expect(linhas).toContain('.slot-teste-2/');
  });
});

describe('testes que passavam calados', () => {
  it('ds3-sons e cena-glb não têm mais o return quando o recurso falta', () => {
    expect(ler('tests/tools/ds3-sons.test.ts')).not.toMatch(/if \(!existsSync\(arq\)\) return/);
    expect(ler('tests/pipeline/cena-glb.pesado.test.ts')).not.toMatch(/if \(!existsSync\(instalado\)\) return/);
  });
});

describe('os textos', () => {
  it('os dois LEIA-ME mandam usar testar ou --rapido e proíbem npx vitest e npx tsc', () => {
    for (const f of ['docs/agentes/LEIA-ME.md', 'tests/LEIA-ME.md']) {
      const t = ler(f).replace(/\s+/g, ' ');
      expect(t, f).toContain('npm run testar -- <arquivos>');
      expect(t, f).toContain('npm run portao -- --rapido');
      expect(t, f).toMatch(/npx vitest.*npx tsc/);
    }
  });
});

describe('o comando testar, até a trava', () => {
  const rodar = (args: string[], env: Record<string, string>) => {
    const dir = mkdtempSync(join(tmpdir(), 'slot-cabos-'));
    try {
      return spawnSync(process.execPath, ['src/tools/fila/testar.ts', ...args], {
        cwd: RAIZ, encoding: 'utf8', env: { ...process.env, BEY_FILA: join(dir, '.fila-medicao'), ...env },
      });
    } finally { rmSync(dir, { recursive: true, force: true }); }
  };

  it('sem arquivos: mostra o uso e sai com 2, sem pegar slot', () => {
    const r = rodar([], {});
    expect(r.status).toBe(2);
    expect(r.stderr).toContain('uso: npm run testar');
  });

  it('com RAM baixa: espera, reprova no teto e sai com 3, sem rodar tsc nem vitest', () => {
    const r = rodar(['tests/tools/slot-decisao.test.ts'], { BEY_SLOT_RAM_MB: '500', BEY_SLOT_TETO_MIN: '0.02' });
    expect(r.status).toBe(3);
    expect(r.stdout).toContain('[slot] RAM livre 500 MB, o modo testar pede 3000 MB');
    expect(r.stderr).toMatch(/teto de .* min vencido: RAM livre 500 MB.*nada foi rodado/);
    expect(r.stdout).not.toContain('[testar]');
  }, 30_000);
});
