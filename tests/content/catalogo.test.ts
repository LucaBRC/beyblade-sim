// claude---(catalogo)
import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { chavesResolvidas, listarParametros, unidadeDe } from '../../src/content/parametros.ts';
import { CAMINHO_CATALOGO, gerarCatalogo } from '../../src/tools/catalogo/gerar-catalogo.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';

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

  it('o valor efetivo vem do tuning; o arFormato sem tuning é a média geométrica; faixa sem uso é marcada', async () => {
    const dados = await carregarDadosNode();
    const por = new Map(listarParametros(dados).map((p) => [p.chave, p]));
    expect(por.get('estadios.bb10.crista.altura')).toMatchObject({ valor: 0.00212, tuning: true, calibravel: true, unidade: 'm' });
    expect(por.get('fisica.arFormato')!.valor).toBe(Math.sqrt(8));
    expect(por.get('fisica.lancadorRpm')).toMatchObject({ bloco: 'arcade', aliases: ['arcade.lancador.rpmMax'] });
    expect(por.get('estadios.bb10.escala')).toMatchObject({ aliases: ['arcade.estadio.escala'], calibravel: false });
    expect(por.get('regras.pontosParaVencer')).toMatchObject({ valor: 3, fonte: null });
    expect([...por.values()].filter((p) => p.calibravel && !p.usada).map((p) => p.chave)).toEqual([]);
  });

  it('campo sem unidade na tabela lança', () => {
    expect(unidadeDe('massa')).toBe('kg');
    expect(() => unidadeDe('campoNovo')).toThrow(/sem unidade/);
  });
});
