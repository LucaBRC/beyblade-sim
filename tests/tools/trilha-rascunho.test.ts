// claude---(trilha-listar)
// `trilha fim` move o _rascunho/ para rascunhos/<trilha>/ antes de remover a worktree: o destino (sem sobrescrever), a conferência da cópia e a
// regra de quando o fim é barrado. Tudo em diretórios temporários; nenhuma worktree real é tocada.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { contar, destinoRascunho, guardarIgnorados, moverRascunho, prepararFim, sufixoDeData } from '../../src/tools/trilha/rascunho.ts';

describe('destinoRascunho: rascunhos/<trilha>/_rascunho, e com sufixo de data e hora se já existir', () => {
  const agora = new Date(2026, 9, 7, 9, 5, 3); // 07-10-2026 09:05:03 (hora local)
  it('livre: sem sufixo', () => {
    expect(destinoRascunho('D:/r', 'j-dom', agora, () => false)).toBe(join('D:/r', 'j-dom', '_rascunho'));
  });
  it('ocupado: _rascunho-AAAAMMDD-HHMMSS', () => {
    const ocupados = new Set([join('D:/r', 'j-dom', '_rascunho')]);
    expect(destinoRascunho('D:/r', 'j-dom', agora, (p) => ocupados.has(p))).toBe(join('D:/r', 'j-dom', '_rascunho-20261007-090503'));
  });
  it('ocupado também com o sufixo (mesmo segundo): numera, nunca sobrescreve', () => {
    const base = join('D:/r', 'j-dom', '_rascunho');
    const ocupados = new Set([base, `${base}-20261007-090503`, `${base}-20261007-090503-2`]);
    expect(destinoRascunho('D:/r', 'j-dom', agora, (p) => ocupados.has(p))).toBe(`${base}-20261007-090503-3`);
  });
  it('o item é parâmetro: o .fidelidade/ vai para rascunhos/<trilha>/.fidelidade, e com sufixo se já existe', () => {
    expect(destinoRascunho('D:/r', 'j-dom', agora, () => false, '.fidelidade')).toBe(join('D:/r', 'j-dom', '.fidelidade'));
    const base = join('D:/r', 'j-dom', '.fidelidade');
    expect(destinoRascunho('D:/r', 'j-dom', agora, (p) => p === base, '.fidelidade')).toBe(`${base}-20261007-090503`);
  });
  it('sufixoDeData completa com zeros', () => expect(sufixoDeData(new Date(2026, 0, 2, 3, 4, 5))).toBe('20260102-030405'));
});

describe('mover o rascunho (em diretório temporário)', () => {
  let raiz: string;
  beforeEach(() => { raiz = realpathSync(mkdtempSync(join(tmpdir(), 'trilha-rascunho-'))); });
  afterEach(() => { rmSync(raiz, { recursive: true, force: true }); });

  const criar = (pasta: string, arquivos: Record<string, string>): void => {
    for (const [rel, txt] of Object.entries(arquivos)) {
      mkdirSync(join(pasta, rel, '..'), { recursive: true });
      writeFileSync(join(pasta, rel), txt);
    }
  };

  it('contar: arquivos e bytes, em todas as profundidades', () => {
    criar(raiz, { 'a.txt': 'abc', 'x/b.txt': 'de', 'x/y/c.txt': '' });
    expect(contar(raiz)).toEqual({ arquivos: 3, bytes: 5, links: 0 });
  });

  it('copia, confere arquivos e bytes e só então apaga a origem', () => {
    const origem = join(raiz, 'wt', 'a', '_rascunho');
    criar(origem, { 'nota.md': 'olá', 'sub/dado.json': '{"a":1}' });
    const destino = join(raiz, 'rascunhos', 'a', '_rascunho');
    expect(moverRascunho(origem, destino)).toEqual({ arquivos: 2, bytes: Buffer.byteLength('olá') + 7, links: 0 });
    expect(existsSync(origem)).toBe(false);
    expect(readFileSync(join(destino, 'sub', 'dado.json'), 'utf8')).toBe('{"a":1}');
  });

  it('cópia que diverge (um arquivo a menos): lança e a origem fica intacta', () => {
    const origem = join(raiz, 'wt', 'a', '_rascunho');
    criar(origem, { 'um.md': '1', 'dois.md': '22' });
    const copiaFalha = (de: string, para: string): void => { cpSync(de, para, { recursive: true }); rmSync(join(para, 'dois.md')); };
    expect(() => moverRascunho(origem, join(raiz, 'rascunhos', 'a', '_rascunho'), copiaFalha)).toThrow(/diverge/);
    expect(existsSync(join(origem, 'um.md'))).toBe(true);
    expect(existsSync(join(origem, 'dois.md'))).toBe(true);
  });

  it('não move rascunho com link simbólico dentro (o rm poderia seguir o link): lança e não copia nada', () => {
    const origem = join(raiz, 'wt', 'a', '_rascunho');
    const alvo = join(raiz, 'alvo');
    criar(alvo, { 'precioso.txt': 'x' });
    criar(origem, { 'a.md': '1' });
    symlinkSync(alvo, join(origem, 'atalho'), 'junction');
    const destino = join(raiz, 'rascunhos', 'a', '_rascunho');
    expect(() => moverRascunho(origem, destino)).toThrow(/link/);
    expect(existsSync(destino)).toBe(false);
    expect(readFileSync(join(alvo, 'precioso.txt'), 'utf8')).toBe('x');
  });

  describe('prepararFim: o que decide se o fim pode seguir', () => {
    const agora = new Date(2026, 9, 7, 12, 0, 0);
    it('com arquivo sujo fora do _rascunho/: lança, diz quantos, e o rascunho fica onde está', () => {
      const pasta = join(raiz, 'wt', 'a');
      criar(join(pasta, '_rascunho'), { 'n.md': '1' });
      expect(() => prepararFim(pasta, join(raiz, 'rascunhos'), 'a', 2, agora)).toThrow(/2 arquivo\(s\) sujo\(s\)/);
      expect(existsSync(join(pasta, '_rascunho', 'n.md'))).toBe(true);
      expect(existsSync(join(raiz, 'rascunhos'))).toBe(false);
    });
    it('sem _rascunho/: não há o que mover (null)', () => {
      mkdirSync(join(raiz, 'wt', 'a'), { recursive: true });
      expect(prepararFim(join(raiz, 'wt', 'a'), join(raiz, 'rascunhos'), 'a', 0, agora)).toBeNull();
    });
    it('limpa e com _rascunho/: move e devolve o destino', () => {
      const pasta = join(raiz, 'wt', 'a');
      criar(join(pasta, '_rascunho'), { 'n.md': '1' });
      const destino = prepararFim(pasta, join(raiz, 'rascunhos'), 'a', 0, agora);
      expect(destino).toBe(join(raiz, 'rascunhos', 'a', '_rascunho'));
      expect(readFileSync(join(destino!, 'n.md'), 'utf8')).toBe('1');
      expect(existsSync(join(pasta, '_rascunho'))).toBe(false);
    });
    it('segundo fim da mesma trilha: o rascunho novo vai para o sufixo, o velho não é tocado', () => {
      const pasta = join(raiz, 'wt', 'a');
      criar(join(raiz, 'rascunhos', 'a', '_rascunho'), { 'velho.md': 'antigo' });
      criar(join(pasta, '_rascunho'), { 'novo.md': 'novo' });
      const destino = prepararFim(pasta, join(raiz, 'rascunhos'), 'a', 0, agora);
      expect(destino).toBe(join(raiz, 'rascunhos', 'a', '_rascunho-20261007-120000'));
      expect(readFileSync(join(raiz, 'rascunhos', 'a', '_rascunho', 'velho.md'), 'utf8')).toBe('antigo');
      expect(readFileSync(join(destino!, 'novo.md'), 'utf8')).toBe('novo');
    });
  });
  describe('guardarIgnorados: o .fidelidade/ (ignorado pelo git, não se regenera) é movido, não apagado', () => {
    const agora = new Date(2026, 9, 7, 12, 0, 0);
    it('move o .fidelidade/ para rascunhos/<trilha>/.fidelidade e apaga a origem', () => {
      const pasta = join(raiz, 'wt', 'a');
      criar(join(pasta, '.fidelidade'), { 'medida.json': '{"fid":1}', 'sub/outra.json': '[]' });
      const movidos = guardarIgnorados(pasta, join(raiz, 'rascunhos'), 'a', agora);
      expect(movidos).toEqual([join(raiz, 'rascunhos', 'a', '.fidelidade')]);
      expect(readFileSync(join(movidos[0]!, 'medida.json'), 'utf8')).toBe('{"fid":1}');
      expect(existsSync(join(pasta, '.fidelidade'))).toBe(false);
    });
    it('sem .fidelidade/: nada a mover', () => {
      mkdirSync(join(raiz, 'wt', 'a'), { recursive: true });
      expect(guardarIgnorados(join(raiz, 'wt', 'a'), join(raiz, 'rascunhos'), 'a', agora)).toEqual([]);
      expect(existsSync(join(raiz, 'rascunhos'))).toBe(false);
    });
    it('já existe um .fidelidade/ guardado dessa trilha: o novo vai para o sufixo e o velho não é tocado', () => {
      criar(join(raiz, 'rascunhos', 'a', '.fidelidade'), { 'velha.json': 'antiga' });
      criar(join(raiz, 'wt', 'a', '.fidelidade'), { 'nova.json': 'nova' });
      const [destino] = guardarIgnorados(join(raiz, 'wt', 'a'), join(raiz, 'rascunhos'), 'a', agora);
      expect(destino).toBe(join(raiz, 'rascunhos', 'a', '.fidelidade-20261007-120000'));
      expect(readFileSync(join(raiz, 'rascunhos', 'a', '.fidelidade', 'velha.json'), 'utf8')).toBe('antiga');
      expect(readFileSync(join(destino!, 'nova.json'), 'utf8')).toBe('nova');
    });
  });
});
