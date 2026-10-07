// claude---(catalogo)
import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { faixa, fonte } from '../../src/content/autoria.ts';
import type { Dados } from '../../src/content/carregar.ts';
import { chavesResolvidas, listarParametros, unidadeDe } from '../../src/content/parametros.ts';
import { arFormato } from '../../src/content/arrasto-ar.ts'; // claude---(calibracao)
import { CAMINHO_CATALOGO, gerarCatalogo } from '../../src/tools/catalogo/gerar-catalogo.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';

/** Folhas numéricas de data/ (sem os *.gerado.ts): Medida {si}, Faixa {min,max} e número cru; `fonte` não conta. */
function folhas(x: unknown): number {
  if (typeof x === 'number') return 1;
  if (x instanceof Map) return [...x.values()].reduce((s: number, v) => s + folhas(v), 0);
  if (typeof x !== 'object' || x === null) return 0;
  if ('si' in x || ('min' in x && 'max' in x)) return 1;
  return Object.entries(x).reduce((s, [k, v]) => (k === 'fonte' ? s : s + folhas(v)), 0);
}
const contarFolhas = (d: Dados): number =>
  // claude---(arena-lab) os lab-*.ts claude---(controles-manuais)
  folhas([d.tips, d.tracks, d.metalWheels, d.clearWheels, d.faces, d.beys, d.estadios, d.laboratorios, d.fisica, d.regras, d.vfx, d.controles,
    // claude---(lancamento-forca) ligado, forcaJogador // rpmMax já conta como fisica.lancadorRpm (mesmo número); claude---(arcade-feel) todo grupo novo conta
    // sozinho
    d.arcade && {
      ...d.arcade,
      lancador: {
        forcaMin: d.arcade.lancador.forcaMin, forcaMax: d.arcade.lancador.forcaMax, ligado: d.arcade.lancador.ligado,
        forcaJogador: d.arcade.lancador.forcaJogador
      }
    }]);

const semCR = (s: string): string => s.replace(/\r\n/g, '\n');

describe('catálogo de parâmetros', () => {
  it('docs/parametros.md é o que o gerador produz hoje (CRLF não conta)', async () => {
    const dados = await carregarDadosNode();
    expect(dados.erros).toEqual([]);
    const atual = semCR(readFileSync(CAMINHO_CATALOGO, 'utf8'));
    if (atual !== gerarCatalogo(dados)) throw new Error('docs/parametros.md desatualizado: rode `npm run catalogo`');
  });

  it('toda chave de tuning que a compilação resolve está no catálogo, e nenhuma chave se repete', async () => {
    const dados = await carregarDadosNode();
    const ps = listarParametros(dados);
    const chaves = ps.map((p) => p.chave);
    expect(new Set(chaves).size).toBe(chaves.length);
    expect(chavesResolvidas(dados).filter((c) => !chaves.includes(c))).toEqual([]);
  });

  it('o valor efetivo vem do tuning; o arFormato vem do tuning e, sem ele, é a média geométrica; faixa sem uso é marcada', async () => {
    const dados = await carregarDadosNode();
    const por = new Map(listarParametros(dados).map((p) => [p.chave, p]));
    expect(por.get('estadios.bb10.crista.altura')).toMatchObject({ valor: 0.00212, tuning: true, calibravel: true, unidade: 'm' });
    // claude---(calibracao) claude---(calibrar-pontas) a calibração grava o arFormato (Fase E: 4,5; opção B das pontas: 1, o piso da faixa);
    // sem tuning ele seria a média geométrica da faixa 1–8
    expect(por.get('fisica.arFormato')).toMatchObject({ valor: 1, tuning: true });
    expect(arFormato(dados.fisica!, {})).toBe(Math.sqrt(8));
    expect(por.get('fisica.lancadorRpm')).toMatchObject({ bloco: 'arcade', aliases: ['arcade.lancador.rpmMax'] });
    expect(por.get('estadios.bb10.escala')).toMatchObject({ aliases: [], calibravel: false });
    expect(por.get('regras.pontosParaVencer')).toMatchObject({ valor: 3, fonte: null });
    // claude---(testes-invariantes) a faixa sem uso (nenhuma compilação a resolve) só pode ser de uma peça que nenhum bey de fábrica usa (ponta solta, como
    // a PF, a Yen, as pontas do Thingiverse e BS/MB/RB: só a Oficina as monta). A lista dessas peças vem dos dados, não de listas por leva
    const encaixe = { tips: 'tip', tracks: 'track', metalWheels: 'metalWheel', clearWheels: 'clearWheel', faces: 'face' } as const;
    const peçaUsada = (chave: string): boolean => {
      const [pasta, id] = chave.split('.') as [keyof typeof encaixe, string];
      return encaixe[pasta] !== undefined && [...dados.beys.values()].some((b) => b.pecas[encaixe[pasta]] === id);
    };
    expect([...por.values()].filter((p) => p.calibravel && !p.usada && peçaUsada(p.chave)).map((p) => p.chave)).toEqual([]);
    expect([...por.values()].filter((p) => p.calibravel && !p.usada && !peçaUsada(p.chave) && !p.chave.startsWith('tips.')).map((p) => p.chave)).toEqual([]);
  });

  it('completude: cada folha numérica de data/ está no catálogo (campo novo fora dele = falha)', async () => {
    const dados = await carregarDadosNode();
    expect(listarParametros(dados).length).toBe(contarFolhas(dados));
    // mordendo: um campo de mentira numa ponta (só no teste, não em data/) aparece na contagem e não no catálogo
    const rf = dados.tips.get('rf')!;
    const mentira: Dados = { ...dados, tips: new Map(dados.tips).set('rf', { ...rf, campoNovo: faixa(1, 2, fonte('design', 'mentira')) } as typeof rf) };
    expect(contarFolhas(mentira)).toBe(contarFolhas(dados) + 1);
    expect(listarParametros(mentira).length).toBe(contarFolhas(mentira) - 1);
  });

  it('campo sem unidade na tabela lança', () => {
    expect(unidadeDe('massa')).toBe('kg');
    expect(() => unidadeDe('campoNovo')).toThrow(/sem unidade/);
  });
});
