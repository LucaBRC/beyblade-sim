// claude---(selecao-teclas) a seleção (as duas telas) sem as teclas 1–9 / Shift+1–9: a dica só traz Tab, Enter e Esc (a C acrescenta / e V), e o
// botão ⚙ do topo abre a janela J pelo mesmo caminho da tecla J (sem DOM no Vitest: um `document` mínimo faz o `el` funcionar).
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { abrirJanelaArcade } from '../../src/tools/visao/canal-arcade-tipos.ts';
import { CHAVE_TOGGLE, URL_JANELA_ANTIGA, URL_JANELA_NOVA, urlDaJanela } from '../../src/tools/painel-arcade/nova/toggle.ts'; // claude---(janela-j)
import { botaoConfiguracoes, DICA_TECLAS, DICA_TECLAS_C } from '../../src/tools/visao/selecao/topo.ts';

const teclas = (html: string): string[] => [...html.matchAll(/<kbd>([^<]*)<\/kbd>/g)].map((m) => m[1]!);
const fonte = (nome: string): string => readFileSync(new URL(`../../src/tools/visao/selecao/${nome}`, import.meta.url), 'utf8');

class Falso { // só o que `el` e `botaoConfiguracoes` tocam
  className = ''; textContent = ''; title = ''; type = ''; tabIndex = 0; blurs = 0;
  ouvintes = new Map<string, (e?: { preventDefault(): void }) => void>();
  addEventListener(t: string, f: (e?: { preventDefault(): void }) => void): void { this.ouvintes.set(t, f); }
  blur(): void { this.blurs++; }
}

describe('seleção: teclas e botão de configurações', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('a dica da tela de antes tem só Tab, Enter e Esc; a da C acrescenta / e V; nenhuma cita 1–9 nem Shift', () => {
    expect(teclas(DICA_TECLAS)).toEqual(['Tab', 'Enter', 'Esc']);
    expect(teclas(DICA_TECLAS_C)).toEqual(['Tab', 'Enter', '/', 'V', 'Esc']);
    for (const d of [DICA_TECLAS, DICA_TECLAS_C]) expect(d).not.toMatch(/1–9|1-9|Shift/);
  });

  it('nenhuma das duas telas trata Digit1 a Digit9, e as duas usam a dica e o botão do topo', () => {
    for (const nome of ['tela.ts', 'tela-c.ts']) {
      const s = fonte(nome);
      expect(s, nome).not.toMatch(/Digit/);
      expect(s, nome).not.toContain('1–9');
      expect(s, nome).toContain('botaoConfiguracoes()');
    }
    expect(fonte('grade.ts')).not.toContain('class="k"'); // o número 1–9 do cartão da tela antiga também saiu
    expect(fonte('tela.ts')).toContain('${DICA_TECLAS}');
    expect(fonte('tela-c.ts')).toContain('${DICA_TECLAS_C}');
  });

  it('o botão ⚙ existe, tem o title "Configurações (J)", e o clique chama a abertura da J e tira o foco', () => {
    vi.stubGlobal('document', { createElement: () => new Falso() });
    const abrir = vi.fn();
    const b = botaoConfiguracoes(abrir) as unknown as Falso;
    expect(b.textContent).toBe('⚙');
    expect(b.title).toBe('Configurações (J)');
    expect(b.type).toBe('button');
    expect(b.className).toBe('cfg');
    b.ouvintes.get('click')!();
    expect(abrir).toHaveBeenCalledTimes(1);
    expect(b.blurs).toBe(1);
    const preventDefault = vi.fn(); // o mousedown não rouba o foco
    b.ouvintes.get('mousedown')!({ preventDefault });
    expect(preventDefault).toHaveBeenCalledTimes(1);
  });

  it('por padrão o botão abre a mesma janela que a tecla J: window.open(urlDaJanela(), "painel-arcade"), sem URL repetida', () => {
    const abrir = vi.fn();
    vi.stubGlobal('window', { open: abrir });
    vi.stubGlobal('document', { createElement: () => new Falso() });
    (botaoConfiguracoes() as unknown as Falso).ouvintes.get('click')!();
    expect(abrir).toHaveBeenCalledWith(urlDaJanela(), 'painel-arcade');
    abrir.mockClear();
    abrirJanelaArcade();
    expect(abrir).toHaveBeenCalledWith(urlDaJanela(), 'painel-arcade');
    expect(urlDaJanela()).toBe(URL_JANELA_ANTIGA); // sem o toggle (sem storage no Vitest) é a J de hoje
    expect(fonte('topo.ts')).not.toContain('painel-arcade');
    expect(readFileSync(new URL('../../src/tools/visao/canal-arcade.ts', import.meta.url), 'utf8')).toContain('abrirJanelaArcade()');
  });

  it('o botão e a tecla J abrem a J certa conforme o toggle visao.janelaJ.nova: ligado, a nova; desligado, a de hoje', () => { // claude---(janela-j)
    for (const [guardado, esperada] of [['1', URL_JANELA_NOVA], ['0', URL_JANELA_ANTIGA], [null, URL_JANELA_ANTIGA]] as const) {
      const abrir = vi.fn();
      const localStorage = { getItem: (k: string) => (k === CHAVE_TOGGLE ? guardado : null), setItem: () => undefined };
      vi.stubGlobal('window', { open: abrir, localStorage });
      vi.stubGlobal('document', { createElement: () => new Falso() });
      (botaoConfiguracoes() as unknown as Falso).ouvintes.get('click')!();
      expect(abrir).toHaveBeenCalledWith(esperada, 'painel-arcade');
      abrir.mockClear();
      abrirJanelaArcade(); // o mesmo caminho da tecla J
      expect(abrir).toHaveBeenCalledWith(esperada, 'painel-arcade');
    }
  });
});
