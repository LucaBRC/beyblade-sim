// claude---(portao-parecer)
// Regra do dono: commit que mexe em teste precisa de parecer de crítico que o aprove (linha de OK da tabela de rodadas citando o hash, 8 caracteres) num
// rascunhos/relatorios/critica-*.md. O portão (L1) confere os commits desde a marca do último portão verde (.portao/verde.json) e reprova citando os que
// faltam; sem marca, reprova (falha fechado). Parte pura com dados fingidos; a de git num repositório temporário. As burlas do Crivo (rodada 1) têm
// os testes de regressão em portao-parecer-burlas.test.ts.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { commitsQueTocamTestes, conferirPareceres, gravarMarca, lerMarca, lerPareceres, semParecer } from '../../src/tools/portao/parecer.ts';
import { citaHash, hashesCitados, linhasDeOk, tocaTeste } from '../../src/tools/portao/parecer-regra.ts';
import { limpar, linhaOk, repo, tmp } from './portao-parecer/repo.ts';

const A = { hash: 'aaaaaaaa11112222333344445555666677778888', assunto: 'muda teste A' };
const B = { hash: 'bbbbbbbb11112222333344445555666677778888', assunto: 'muda teste B' };

describe('a regra (pura)', () => {
  it('a linha de OK da tabela que cita os 8 primeiros caracteres aprova; o outro commit falta', () => {
    expect(semParecer([A, B], ['| 1 | `aaaaaaaa` | OK, sem pedido |'])).toEqual([B]);
  });
  it('hash inteiro e maiúsculas também valem; 7 caracteres não', () => {
    expect(semParecer([A], [`| 2 | ${A.hash.toUpperCase()} | OK |`])).toEqual([]);
    expect(semParecer([A], ['| 2 | aaaaaaa | OK |'])).toEqual([A]);
  });
  it('só conta a linha de tabela, com OK como palavra e sem REPROVA; o hash precisa de borda', () => {
    const linhas = ['OK no aaaaaaaa', '| 1 | aaaaaaaa | REPROVA, não OK |', '| 1 | aaaaaaaa | OKAY |', '| 1 | aaaaaaaa | OK |'];
    expect(linhasDeOk(linhas)).toEqual(['| 1 | aaaaaaaa | OK |']);
    expect(citaHash('| 1 | 12aaaaaaaa | OK |', A.hash)).toBe(false);
    expect(citaHash('| 1 | `aaaaaaaa` | OK |', A.hash)).toBe(true);
    expect(hashesCitados(['| 1 | `aaaaaaaa` sobre BBBBBBBB1 | OK |'])).toEqual(['aaaaaaaa', 'bbbbbbbb1']);
  });
  it('mexer em teste: tests/, as configs do vitest, o package.json, o portão e o testar; o resto não', () => {
    for (const a of ['tests/x.test.ts', 'vite.config.ts', 'vite.pesados.config.ts', 'vitest.workspace.config.mjs', 'package.json',
      'src/tools/portao/camadas.ts', 'src/tools/fila/testar.ts']) expect(tocaTeste(a), a).toBe(true);
    for (const a of ['src/sim/mundo.ts', 'pipeline/vite.config.ts', 'src/tools/fila/slot.ts', 'docs/tests/x.md']) expect(tocaTeste(a), a).toBe(false);
  });
  it('sem parecer nenhum, faltam todos; sem commit, nada falta', () => {
    expect(semParecer([A, B], [])).toEqual([A, B]);
    expect(semParecer([], ['| 1 | qualquer | OK |'])).toEqual([]);
  });
});

afterEach(limpar);

describe('commits que mexem em teste (git de verdade, repositório temporário)', () => {
  it('desde a marca: só os que mexem em teste, e o merge limpo conta pelos commits da trilha', () => {
    const r = repo();
    const marca = r.commit('src/a.ts', 'base');
    r.commit('src/b.ts', 'só código');
    const t1 = r.commit('tests/a.test.ts', 'teste no master');
    r.git('checkout', '-q', '-b', 'trilha/x');
    const t2 = r.commit('tests/b.test.ts', 'teste na trilha');
    r.git('checkout', '-q', 'master');
    r.commit('src/c.ts', 'código no master');
    // o master também muda tests/ depois da separação: o tests/ do merge difere dos dois pais, e sem --no-merges o merge entraria na lista
    const t3 = r.commit('tests/c.test.ts', 'outro teste no master');
    r.git('merge', '-q', '--no-ff', '-m', 'merge: x', 'trilha/x');
    const achados = commitsQueTocamTestes(r.dir, marca).map((c) => c.hash).sort();
    expect(achados).toEqual([t1, t2, t3].sort());
  });

  it('conferirPareceres reprova citando o commit sem parecer, e passa com a linha de OK; a marca e a data saem no detalhe', () => {
    const r = repo();
    const marca = r.commit('src/a.ts', 'base');
    const t = r.commit('tests/a.test.ts', 'muda o teste');
    gravarMarca(r.dir, marca.slice(0, 8));
    expect(lerMarca(r.dir)?.commit).toBe(marca);
    const pareceres = tmp('pareceres-');
    const sem = conferirPareceres(r.dir, pareceres);
    expect(sem.ok).toBe(false);
    expect(sem.faltam.map((c) => c.hash)).toEqual([t]);
    expect(sem.detalhe).toContain(t.slice(0, 8));
    expect(sem.detalhe).toContain(`desde a marca ${marca.slice(0, 8)} de ${lerMarca(r.dir)!.quando}`);
    writeFileSync(join(pareceres, 'critica-x.md'), linhaOk(t));
    writeFileSync(join(pareceres, 'outro.md'), 'não é parecer');
    expect(lerPareceres(pareceres)).toHaveLength(1);
    expect(conferirPareceres(r.dir, pareceres)).toMatchObject({ ok: true, faltam: [] });
  });

  it('pasta de pareceres que não existe: nenhum parecer (reprova o commit de teste)', () => {
    const r = repo();
    const marca = r.commit('src/a.ts', 'base');
    r.commit('tests/a.test.ts', 'muda o teste');
    gravarMarca(r.dir, marca);
    expect(conferirPareceres(r.dir, join(r.dir, 'nao-existe')).ok).toBe(false);
  });

  it('gravar uma marca que não é ancestral do HEAD é erro', () => {
    const r = repo();
    r.commit('src/a.ts', 'base');
    r.git('checkout', '-q', '-b', 'outra');
    const fora = r.commit('src/b.ts', 'fora do master');
    r.git('checkout', '-q', 'master');
    expect(() => gravarMarca(r.dir, fora)).toThrow();
  });
});
