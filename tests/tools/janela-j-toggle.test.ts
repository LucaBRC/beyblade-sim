// claude---(janela-j)
// O toggle visao.janelaJ.nova: desligado por padrão, a URL ganha e guarda, storage ausente ou quebrado não lança; a porta da J de hoje e a
// linha da J nova no Em teste. O repo não tem DOM no vitest: o que é tela se confere no navegador, aqui o que é dado e texto.
import { existsSync, readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import type { Guarda } from '../../src/tools/visao/preset-guardado.ts';
import {
  CHAVE_TOGGLE, URL_JANELA_ANTIGA, URL_JANELA_NOVA, gravarJanelaNova, janelaNovaLigada, trocarJanela, urlDaJanela,
} from '../../src/tools/painel-arcade/nova/toggle.ts';

const guarda = (inicial: Record<string, string> = {}): Guarda & { itens: Record<string, string> } => {
  const itens = { ...inicial };
  return { itens, getItem: (k) => itens[k] ?? null, setItem: (k, v) => { itens[k] = v; } };
};
const quebrada: Guarda = { getItem: () => { throw new Error('sem storage'); }, setItem: () => { throw new Error('sem storage'); } };
const ler = (caminho: string): string => readFileSync(caminho, 'utf8');

describe('toggle visao.janelaJ.nova', () => {
  it('a chave e os endereços', () => {
    expect(CHAVE_TOGGLE).toBe('visao.janelaJ.nova');
    expect(URL_JANELA_ANTIGA).toBe('/src/tools/painel-arcade/');
    expect(URL_JANELA_NOVA).toBe('/src/tools/painel-arcade/nova/');
  });

  it('desligado por padrão: guarda vazia, sem guarda, valor estranho ou storage que lança', () => {
    expect(janelaNovaLigada(guarda(), '')).toBe(false);
    expect(janelaNovaLigada(null, '')).toBe(false);
    expect(janelaNovaLigada(guarda({ [CHAVE_TOGGLE]: 'sim' }), '')).toBe(false);
    expect(janelaNovaLigada(guarda({ [CHAVE_TOGGLE]: '0' }), '')).toBe(false);
    expect(janelaNovaLigada(quebrada, '')).toBe(false);
  });

  it('ligado só com "1" guardado', () => {
    expect(janelaNovaLigada(guarda({ [CHAVE_TOGGLE]: '1' }), '')).toBe(true);
  });

  it('?janelaJ=1 e ?janelaJ=0 ganham do guardado e ficam guardados', () => {
    const g = guarda();
    expect(janelaNovaLigada(g, '?janelaJ=1')).toBe(true);
    expect(g.itens[CHAVE_TOGGLE]).toBe('1');
    expect(janelaNovaLigada(g, '')).toBe(true);
    expect(janelaNovaLigada(g, '?aba=dev&janelaJ=0')).toBe(false);
    expect(g.itens[CHAVE_TOGGLE]).toBe('0');
    expect(janelaNovaLigada(g, '')).toBe(false);
  });

  it('?janelaJ com outro valor é ignorado (vale o guardado)', () => {
    const g = guarda({ [CHAVE_TOGGLE]: '1' });
    expect(janelaNovaLigada(g, '?janelaJ=talvez')).toBe(true);
    expect(g.itens[CHAVE_TOGGLE]).toBe('1');
  });

  it('sem onde guardar, a URL ainda vale naquela aba e nada lança', () => {
    expect(janelaNovaLigada(null, '?janelaJ=1')).toBe(true);
    expect(janelaNovaLigada(quebrada, '?janelaJ=1')).toBe(true);
    expect(() => gravarJanelaNova(quebrada, true)).not.toThrow();
    expect(() => gravarJanelaNova(null, true)).not.toThrow();
  });

  it('urlDaJanela (a tecla J da batalha): a J de hoje desligado, a nova ligado', () => {
    expect(urlDaJanela(guarda())).toBe(URL_JANELA_ANTIGA);
    expect(urlDaJanela(null)).toBe(URL_JANELA_ANTIGA);
    expect(urlDaJanela(guarda({ [CHAVE_TOGGLE]: '1' }))).toBe(URL_JANELA_NOVA);
  });

  it('trocarJanela guarda e leva a janela ao endereço certo', () => {
    const g = guarda(), idas: string[] = [];
    trocarJanela(g, true, (u) => idas.push(u));
    expect(g.itens[CHAVE_TOGGLE]).toBe('1');
    trocarJanela(g, false, (u) => idas.push(u));
    expect(g.itens[CHAVE_TOGGLE]).toBe('0');
    expect(idas).toEqual([URL_JANELA_NOVA, URL_JANELA_ANTIGA]);
    expect(() => trocarJanela(null, true, () => {})).not.toThrow();
  });
});

describe('a porta e o que fica igual com o toggle desligado', () => {
  it('a J de hoje carrega entrada.ts; sem o toggle, a entrada só importa o main.ts de hoje', () => {
    const html = ler('src/tools/painel-arcade/index.html');
    expect(html).toContain('src="./entrada.ts"');
    expect(html).not.toContain('src="./main.ts"');
    expect(html).not.toContain('usar-nova'); // o botão "Experimentar a J nova" saiu: desligado, a tela é a de hoje
    const entrada = ler('src/tools/painel-arcade/entrada.ts');
    expect(entrada).toContain("import('./main.ts')");
    expect(entrada).toContain('URL_JANELA_NOVA + location.search'); // a URL segue junto (?aba= e ?busca= não se perdem)
  });

  it('a J nova também tem porta: desligado volta à de hoje sem montar a tela', () => {
    const porta = ler('src/tools/painel-arcade/nova/main.ts');
    expect(porta).toContain("import('./app.ts')");
    expect(porta).toContain('URL_JANELA_ANTIGA + location.search');
    expect(ler('src/tools/painel-arcade/nova/index.html')).toContain('src="./main.ts"');
  });

  it('o vite.config só ganha a entrada nova', () => {
    expect(existsSync('src/tools/painel-arcade/nova/index.html')).toBe(true);
    expect(ler('vite.config.ts')).toContain("'src/tools/painel-arcade/nova/index.html'");
  });

  it('a tecla J da batalha e o ⚙ da seleção abrem a URL do toggle (abrirJanelaArcade) e o canal não exporta mais a URL fixa', () => {
    // claude---(selecao-teclas) a abertura mora em canal-arcade-tipos.ts (abrirJanelaArcade); a tecla J e o botão ⚙ da seleção a chamam
    const canal = ler('src/tools/visao/canal-arcade.ts'), tipos = ler('src/tools/visao/canal-arcade-tipos.ts');
    expect(canal).toContain('abrirJanelaArcade()');
    expect(tipos).toContain("window.open(urlDaJanela(), 'painel-arcade')");
    expect(canal).not.toContain('URL_JANELA');
    expect(tipos).not.toContain('URL_JANELA');
  });

  it('a J de hoje ganha a linha "J nova" no Em teste (e só ela)', () => {
    const main = ler('src/tools/painel-arcade/main.ts');
    expect(main).toContain("linhaJanelaNova($('em-teste'))");
    const linha = ler('src/tools/painel-arcade/nova/toggle-ui.ts');
    expect(linha).toContain("'J nova (B + C + Dev)'");
    expect(linha).toContain('visao.janelaJ.nova');
    expect(linha).toContain('trocarJanela(');
  });
});
