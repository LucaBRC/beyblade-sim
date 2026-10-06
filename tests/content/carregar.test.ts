// claude---(content-teste-carregar)
import { describe, it, expect } from 'vitest';
import { faixa, fonte, mm } from '../../src/content/autoria.ts';
import { resolver, validarModulos } from '../../src/content/carregar.ts';
import { modulosMinimos } from './fixtures.ts';

const LF = '/data/parts/tips/lf.ts';
type Mod = { default: Record<string, unknown> };
const comTip = (campos: Record<string, unknown>) => {
  const m = modulosMinimos();
  m[LF] = { default: { ...(m[LF] as Mod).default, ...campos } };
  return validarModulos(m);
};

/** Erros de um arquivo (a queda da peça também derruba o bey, com erro próprio). */
const errosDe = (d: { erros: string[] }, arquivo: string) => d.erros.filter((e) => e.startsWith(arquivo + ' → '));

describe('validarModulos', () => {
  it('conjunto mínimo válido carrega sem erros', () => {
    const d = validarModulos(modulosMinimos());
    expect(d.erros).toEqual([]);
    expect([d.tips.size, d.tracks.size, d.metalWheels.size, d.clearWheels.size, d.faces.size]).toEqual([1, 1, 1, 1, 1]);
    expect([d.beys.size, d.geometrias.size, d.estadios.size, d.alturas.size]).toEqual([1, 5, 1, 1]);
    expect(d.fisica).toBeTruthy();
    expect(d.tuning).toEqual({});
  });

  it('normaliza caminhos com ./, / e barras invertidas', () => {
    const d = validarModulos({
      './data/fisica.ts': modulosMinimos()['/data/fisica.ts'],
      'data\\tuning\\a.ts': { default: { x: 1 } },
      '/data/tuning/b.ts': { default: { y: 2 } },
    });
    expect(d.erros).toEqual([]);
    expect(d.fisica).toBeTruthy();
    expect(d.tuning).toEqual({ x: 1, y: 2 });
  });

  it('Medida sem fonte: erro no campo atrito.fonte e peça fora do mapa', () => {
    const d = comTip({ atrito: { si: 0.3 } });
    expect(errosDe(d, 'data/parts/tips/lf.ts')).toEqual([
      'data/parts/tips/lf.ts → atrito.fonte: Invalid input: expected object, received undefined',
    ]);
    expect(d.tips.size).toBe(0);
    expect(d.tracks.size).toBe(1);
    expect(d.beys.size).toBe(0);
    expect(d.erros).toHaveLength(2); // + o bey que usava a ponta
  });

  it('fonte estimativa em Medida é recusada', () => {
    const d = comTip({ raio: { si: 0.003, fonte: fonte('estimativa', 'chute') } });
    expect(errosDe(d, 'data/parts/tips/lf.ts')).toEqual(['data/parts/tips/lf.ts → raio.fonte.tipo: valor estimado ou de jogo precisa ser faixa(min, max)']);
  });

  // claude---(arcade) valor de jogo também só como faixa: a calibração escolhe dentro dela
  it('fonte design em Medida é recusada', () => {
    const d = comTip({ raio: { si: 0.003, fonte: fonte('design', 'arcade') } });
    expect(errosDe(d, 'data/parts/tips/lf.ts')).toEqual(['data/parts/tips/lf.ts → raio.fonte.tipo: valor estimado ou de jogo precisa ser faixa(min, max)']);
  });

  it('faixa com min > max é recusada', () => {
    const d = comTip({ atrito: faixa(0.5, 0.1, fonte('literatura', 'x')) });
    const erros = errosDe(d, 'data/parts/tips/lf.ts');
    expect(erros).toHaveLength(1);
    expect(erros[0]).toContain('data/parts/tips/lf.ts → atrito.max: ');
  });

  it('campo desconhecido é recusado e o erro cita o campo', () => {
    expect(errosDe(comTip({ atrtio: 1 }), 'data/parts/tips/lf.ts')).toEqual(['data/parts/tips/lf.ts → atrtio: campo desconhecido']);
    const d = comTip({ raio: { si: 0.003, fonte: fonte('medicao', 'x'), extra: 1 } });
    expect(errosDe(d, 'data/parts/tips/lf.ts')).toEqual(['data/parts/tips/lf.ts → raio.extra: campo desconhecido']);
  });

  it('ref vazio e massa não positiva são recusados', () => {
    const d = comTip({ massa: { si: 0, fonte: fonte('fandom', '') } });
    expect(d.erros.some((e) => e.includes('massa.fonte.ref: '))).toBe(true);
    expect(d.erros.some((e) => e.includes('massa.si: '))).toBe(true);
  });

  it('id diferente do nome do arquivo', () => {
    const d = comTip({ id: 'outro' });
    const erros = errosDe(d, 'data/parts/tips/lf.ts');
    expect(erros).toHaveLength(1);
    expect(erros[0]).toMatch(/^data\/parts\/tips\/lf\.ts → id: /);
    expect(d.tips.size).toBe(0);
  });

  it('arquivo fora do lugar', () => {
    const m = modulosMinimos();
    m['/data/lixo.ts'] = { default: {} };
    m['/data/geometria/sem-sufixo.ts'] = { default: {} };
    const d = validarModulos(m);
    expect(d.erros).toHaveLength(2);
    expect(d.erros.every((e) => e.includes('arquivo fora do lugar'))).toBe(true);
    expect(d.erros[0]).toMatch(/^data\/(lixo|geometria\/sem-sufixo)\.ts → /);
  });

  // claude---(a1-colunas) um dado grande demais para 200 linhas tem pedaços `_<assunto>.ts` em data/**: o carregador os ignora
  it('pedaço de dado (_nome.ts) não é "fora do lugar", mas o arquivo comum fora do lugar continua sendo', () => {
    const m = modulosMinimos();
    m['/data/_arcade-parte.ts'] = { default: { qualquer: 1 } };
    m['/data/estadios/_pedaco.ts'] = { naoDefault: 1 };
    m['/data/sem-sublinhado.ts'] = { default: {} };
    const d = validarModulos(m);
    expect(d.erros).toHaveLength(1);
    expect(d.erros[0]).toMatch(/^data\/sem-sublinhado\.ts → caminho: arquivo fora do lugar/);
  });

  it('módulo sem default', () => {
    const m = modulosMinimos();
    m[LF] = { naoDefault: 1 };
    expect(errosDe(validarModulos(m), 'data/parts/tips/lf.ts')).toEqual(['data/parts/tips/lf.ts → default: módulo sem export default']);
  });

  it('bey com peça inexistente sai do mapa e o erro aponta pecas.tip', () => {
    const m = modulosMinimos();
    const b = (m['/data/beys/b1.ts'] as { default: { pecas: object } }).default;
    m['/data/beys/b1.ts'] = { default: { ...b, pecas: { ...b.pecas, tip: 'nao-existe' } } };
    const d = validarModulos(m);
    expect(d.beys.size).toBe(0);
    expect(d.erros).toHaveLength(1);
    expect(d.erros[0]).toMatch(/^data\/beys\/b1\.ts → pecas\.tip: /);
  });

  it('peça com geometria inexistente sai do mapa; o bey cai junto', () => {
    const m = modulosMinimos();
    delete m['/data/geometria/g-mw.gerado.ts'];
    const d = validarModulos(m);
    expect(d.metalWheels.size).toBe(0);
    expect(d.beys.size).toBe(0);
    expect(d.erros.some((e) => e.startsWith('data/parts/metal-wheels/mw1.ts → geometria: '))).toBe(true);
    expect(d.erros.some((e) => e.startsWith('data/beys/b1.ts → pecas.metalWheel: '))).toBe(true);
  });

  it('estádio com alturas inexistentes sai do mapa', () => {
    const m = modulosMinimos();
    delete m['/data/estadios/e1.alturas.gerado.ts'];
    const d = validarModulos(m);
    expect(d.estadios.size).toBe(0);
    expect(d.erros).toHaveLength(1);
    expect(d.erros[0]).toMatch(/^data\/estadios\/e1\.ts → alturas: /);
  });

  it('geometria e alturas com campo errado são recusadas', () => {
    const m = modulosMinimos();
    const geo = (m['/data/geometria/g-tip.gerado.ts'] as Mod).default;
    m['/data/geometria/g-tip.gerado.ts'] = { default: { ...geo, volume: 'x' } };
    const alt = (m['/data/estadios/e1.alturas.gerado.ts'] as Mod).default;
    m['/data/estadios/e1.alturas.gerado.ts'] = { default: { ...alt, base64: 'AAAA' } };
    const d = validarModulos(m);
    expect(d.erros.some((e) => e.startsWith('data/geometria/g-tip.gerado.ts → volume: '))).toBe(true);
    expect(d.erros.some((e) => e.startsWith('data/estadios/e1.alturas.gerado.ts → base64: '))).toBe(true);
  });

  it('contorno gerado: válido entra em `contornos`; raios de tamanho errado e borracha de outro tamanho são recusados', () => {
    const faixa = { y0: 0, y1: 0.001, raios: Array.from({ length: 8 }, () => 0.01) };
    const contorno = { id: 'c1', origem: 'x.obj', n: 8, faixas: [faixa, { ...faixa, y0: 0.001, y1: 0.002 }] };
    const ok = validarModulos({ ...modulosMinimos(), '/data/contornos/c1.gerado.ts': { default: { ...contorno, borracha: contorno.faixas } } });
    expect(ok.erros).toEqual([]);
    expect(ok.contornos.get('c1')?.faixas).toHaveLength(2);
    const curto = { ...contorno, faixas: [{ ...faixa, raios: [0.01, 0.01] }, contorno.faixas[1]] };
    const d = validarModulos({ ...modulosMinimos(), '/data/contornos/c1.gerado.ts': { default: curto } });
    expect(d.contornos.size).toBe(0);
    expect(d.erros).toHaveLength(1);
    expect(d.erros[0]).toMatch(/^data\/contornos\/c1\.gerado\.ts → faixas\.0\.raios: raios deve ter n = 8/);
    const outra = { ...contorno, borracha: [faixa] };
    const d2 = validarModulos({ ...modulosMinimos(), '/data/contornos/c1.gerado.ts': { default: outra } });
    expect(d2.erros[0]).toMatch(/^data\/contornos\/c1\.gerado\.ts → borracha: .*mesmo número de faixas/);
  });
});

describe('resolver', () => {
  const f = fonte('medicao', 'x');
  it('Medida devolve si', () => {
    expect(resolver(mm(3, f), 'k', {})).toBeCloseTo(0.003, 12);
  });
  it('Faixa sem tuning devolve o ponto médio', () => {
    expect(resolver(faixa(0.2, 0.6, f), 'k', { outra: 9 })).toBeCloseTo(0.4, 12);
  });
  it('Faixa com tuning válido devolve o tuning', () => {
    expect(resolver(faixa(0.2, 0.6, f), 'k', { k: 0.5 })).toBe(0.5);
  });
  it('tuning fora da faixa lança', () => {
    expect(() => resolver(faixa(0.2, 0.6, f), 'k', { k: 0.7 })).toThrow("tuning 'k' = 0.7 fora da faixa [0.2, 0.6]");
  });
});
