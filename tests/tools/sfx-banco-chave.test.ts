// claude---(sfx-bonitos)
// A chave do banco de sons CC0 (`arcade.som.banco`, desligada): padrão 0 em data/ e no catálogo (faixa, descrição), na J (grupo, duas opções, texto
// próprio), no canal (vale em todo preset), no tuning (uma por linha, para o Salvar da J achar) e SEM efeito no hash (só som: o sim nunca a lê).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { bancoSomEscolhido, CHAVE_BANCO_SOM } from '../../src/content/banco-som.ts';
import { listarParametros } from '../../src/content/parametros.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { EM_TESTE, GRUPOS_TESTE, ligadoEm } from '../../src/tools/painel-arcade/em-teste.ts';
import { textoDe } from '../../src/tools/painel-arcade/textos.ts';
import { reescreverTuning } from '../../src/tools/painel/tuning-texto.ts';
import { avancar, criarContexto, novaRodada } from '../../src/tools/visao/batalha.ts';
import { vaiAoF1 } from '../../src/tools/visao/canal-arcade-tipos.ts';

const dados = await carregarDadosNode();
const catalogo = listarParametros(dados);

describe('banco CC0: a chave arcade.som.banco', () => {
  it('padrão 0 (os sons de hoje) em data/ e no catálogo; faixa 0 a 1; 1 liga; sem o grupo em data/, 0', () => {
    expect(bancoSomEscolhido(dados)).toBe(0);
    expect(bancoSomEscolhido({ ...dados, tuning: { ...dados.tuning, [CHAVE_BANCO_SOM]: 1 } })).toBe(1);
    expect(bancoSomEscolhido({ ...dados, arcade: null })).toBe(0);
    const p = catalogo.find((x) => x.chave === CHAVE_BANCO_SOM);
    expect(p).toMatchObject({ bloco: 'arcade', valor: 0, usada: true, faixa: { min: 0, max: 1 } });
    expect(p!.fonte!.ref.length).toBeGreaterThan(10); // a descrição do catálogo (docs/parametros.md)
  });

  it('o Salvar da J acha a chave no arquivo de tuning (uma por linha)', () => {
    const texto = readFileSync(fileURLToPath(new URL('../../data/tuning/arcade.ts', import.meta.url)), 'utf8');
    expect(reescreverTuning(texto, CHAVE_BANCO_SOM, 1)).toMatchObject({ ok: true });
  });

  it('a J: o grupo existe, a linha tem as duas opções (hoje = padrão, banco CC0) com nome e frase, e o texto do F1 e do Ajuste fino é próprio', () => {
    const item = EM_TESTE.find((i) => i.chave === CHAVE_BANCO_SOM)!;
    expect(item).toMatchObject({ id: 'banco-som', grupo: 'som', ligar: 1 });
    expect(GRUPOS_TESTE.some((g) => g.id === item.grupo)).toBe(true);
    expect(item.opcoes!.map((o) => o.valor)).toEqual([0, 1]);
    for (const o of item.opcoes!) expect([o.nome.length, o.frase.length].every((n) => n > 3)).toBe(true);
    expect(item.opcoes![0]!.nome).toContain('padrão');
    expect([ligadoEm(item, 0), ligadoEm(item, 1)]).toEqual([false, true]);
    expect(textoDe(CHAVE_BANCO_SOM).nome).not.toBe(CHAVE_BANCO_SOM);
    expect(textoDe(CHAVE_BANCO_SOM).descricao!.length).toBeGreaterThan(40);
    expect(vaiAoF1(CHAVE_BANCO_SOM)).toBe(true); // vale em todo preset, como as outras de tela e som
  });
});

describe('banco CC0: o hash não muda', () => {
  it('a rodada com o banco ligado dá os mesmos hashes (3000 ticks) e os mesmos comandos de lançamento: o sim nunca lê a chave', () => {
    const ligado = { ...dados, tuning: { ...dados.tuning, [CHAVE_BANCO_SOM]: 1 } };
    const a = novaRodada(criarContexto(dados), 'storm-pegasus-105rf', 'meteo-l-drago-lw105lf', 11);
    const b = novaRodada(criarContexto(ligado), 'storm-pegasus-105rf', 'meteo-l-drago-lw105lf', 11);
    expect(b.mundo.fila).toEqual(a.mundo.fila);
    const ca = criarContexto(dados), cb = criarContexto(ligado);
    for (let i = 0; i < 3000; i++) { avancar(a, ca); avancar(b, cb); }
    expect(a.gravacao!.hashes.length).toBe(3);
    expect(b.gravacao!.hashes).toEqual(a.gravacao!.hashes);
  });
});
