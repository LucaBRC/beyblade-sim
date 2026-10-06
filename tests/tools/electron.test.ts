// claude---(electron)
import { createRequire } from 'node:module';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync } from 'node:fs'; // claude---(j-nova-exe) readFileSync
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { describe, it, expect } from 'vitest';

const { caminhoLocal, paginaPermitida, requisicaoPermitida, conferirRecursos } =
  createRequire(import.meta.url)('../../electron/politica.cjs');

describe('app desktop: origem e arquivos locais', () => {
  it('resolve a janela arcade e preserva a origem das páginas', () => {
    // claude---(electron-linux) raiz montada com resolve: absoluta em Windows e em Linux ('D:/...' não é no Linux).
    const raiz = resolve('/app/dist');
    expect(caminhoLocal(raiz, 'app://beyblade/src/tools/painel-arcade/'))
      .toBe(join(raiz, 'src/tools/painel-arcade/index.html'));
    expect(paginaPermitida('app://beyblade/src/tools/visao/?semente=42')).toBe(true);
    expect(paginaPermitida('app://beyblade/src/tools/determinismo/')).toBe(true);
  });
  it('recusa rede, outras origens, credenciais e escape de diretório', () => {
    for (const url of ['https://example.org/', 'file:///D:/segredo', 'app://outro/',
      'app://usuario@beyblade/', 'app://beyblade:80/', 'app://beyblade/%2e%2e%5csegredo',
      'app://beyblade/%2fD:%2fsegredo', 'app://beyblade/%00', 'app://beyblade/arquivo:fluxo']) {
      expect(caminhoLocal('D:/app/dist', url), url).toBeNull();
      expect(paginaPermitida(url), url).toBe(false);
    }
    expect(paginaPermitida('app://beyblade/modelos/bey.glb')).toBe(false);
    expect(requisicaoPermitida('wss://example.org/')).toBe(false);
    expect(requisicaoPermitida('app://beyblade/assets/main.js')).toBe(true);
    expect(requisicaoPermitida('blob:app://beyblade/123')).toBe(true);
    expect(requisicaoPermitida('blob:https://example.org/123')).toBe(false);
  });
});

// claude---(j-nova-exe) toda tela do build (rollupOptions.input do vite.config.ts) precisa poder abrir no exe: a J nova ficou fora da
// lista de páginas e o window.open/a navegação eram recusados sem erro (06-10-2026)
describe('app desktop: toda tela do build abre no exe', () => {
  it('cada input html do vite.config.ts é página permitida', () => {
    const texto = readFileSync(resolve(import.meta.dirname, '../../vite.config.ts'), 'utf8');
    const telas = [...texto.matchAll(/'([^']+index\.html)'/g)].map((m) => m[1]!);
    expect(telas.length).toBeGreaterThan(5);
    for (const t of telas) {
      const caminho = t === 'index.html' ? '/' : `/${t.slice(0, -'index.html'.length)}`;
      expect(paginaPermitida(`app://beyblade${caminho}`), caminho).toBe(true);
    }
  });
});

describe('app desktop: protocolo de produção', () => {
  // claude---(electron) regressão: URL de pasta com e sem barra deve servir HTML, inclusive com query.
  it('serve index.html de diretórios com MIME HTML e preserva arquivos sem extensão', async () => {
    const { criarResposta } = createRequire(import.meta.url)('../../electron/protocolo.cjs');
    const raiz = mkdtempSync(join(tmpdir(), 'beyblade-diretorio-'));
    try {
      mkdirSync(join(raiz, 'src/tools/determinismo'), { recursive: true });
      writeFileSync(join(raiz, 'src/tools/determinismo/index.html'), '<h1>determinismo</h1>');
      writeFileSync(join(raiz, 'sem-extensao'), 'arquivo');
      const responder = criarResposta(raiz, () => {});
      for (const caminho of ['/src/tools/determinismo/', '/src/tools/determinismo',
        '/src/tools/determinismo?teste=1', '/src/tools/determinismo/index.html']) {
        const resposta = await responder({ url: `app://beyblade${caminho}`, method: 'GET' });
        expect(resposta.status, caminho).toBe(200);
        expect(resposta.headers.get('content-type')).toBe('text/html; charset=utf-8');
        expect(await resposta.text()).toBe('<h1>determinismo</h1>');
      }
      expect(paginaPermitida('app://beyblade/src/tools/determinismo')).toBe(true);
      const arquivo = await responder({ url: 'app://beyblade/sem-extensao', method: 'GET' });
      expect(await arquivo.text()).toBe('arquivo');
    } finally { rmSync(raiz, { recursive: true, force: true }); }
  });
  it('serve JavaScript com CSP para texturas locais e recusa gravação e arquivo ausente', async () => {
    const { criarResposta } = createRequire(import.meta.url)('../../electron/protocolo.cjs');
    const raiz = mkdtempSync(join(tmpdir(), 'beyblade-protocolo-'));
    try {
      writeFileSync(join(raiz, 'main.js'), 'const teste = 1;');
      const responder = criarResposta(raiz, () => {});
      const resposta = await responder({ url: 'app://beyblade/main.js', method: 'GET' });
      expect(resposta.status).toBe(200);
      expect(resposta.headers.get('content-type')).toContain('text/javascript');
      expect(resposta.headers.get('content-security-policy')).toContain("connect-src 'self' blob:");
      expect(await resposta.text()).toBe('const teste = 1;');
      const salvar = await responder({ url: 'app://beyblade/__painel/salvar', method: 'POST' });
      expect(salvar.status).toBe(501);
      expect(await salvar.json()).toMatchObject({ ok: false, erro: expect.stringContaining('desligado') });
      expect((await responder({ url: 'app://beyblade/ausente', method: 'GET' })).status).toBe(404);
      expect((await responder({ url: 'https://example.org/', method: 'GET' })).status).toBe(403);
    } finally { rmSync(raiz, { recursive: true, force: true }); }
  });
});

describe('app desktop: recursos obrigatórios', () => {
  it('falha claramente para modelo e som faltantes, inclusive no dist', () => {
    const raiz = mkdtempSync(join(tmpdir(), 'beyblade-electron-'));
    try {
      mkdirSync(join(raiz, 'sfx'), { recursive: true });
      writeFileSync(join(raiz, 'sfx/manifesto.json'), JSON.stringify({
        impacto: { url: '/sfx/impacto.wav', pitch: 1, loop: false },
      }));
      expect(() => conferirRecursos(raiz, ['pegasus'], ['impacto']))
        .toThrow(/modelos[\\/]pegasus.glb/);
      mkdirSync(join(raiz, 'modelos'));
      const glb = Buffer.alloc(12);
      glb.write('glTF'); glb.writeUInt32LE(2, 4); glb.writeUInt32LE(12, 8);
      writeFileSync(join(raiz, 'modelos/pegasus.glb'), glb);
      expect(() => conferirRecursos(raiz, ['pegasus'], ['impacto'])).toThrow(/impacto.wav/);
      const wav = Buffer.alloc(44); wav.write('RIFF'); wav.write('WAVE', 8);
      writeFileSync(join(raiz, 'sfx/impacto.wav'), wav);
      expect(conferirRecursos(raiz, ['pegasus'], ['impacto'])).toEqual({ modelos: 1, sons: 1 });
      expect(() => conferirRecursos(raiz, ['pegasus'], ['outro'])).toThrow(/outro/);
      writeFileSync(join(raiz, 'modelos/pegasus.glb'), 'corrompido');
      expect(() => conferirRecursos(raiz, ['pegasus'], ['impacto'])).toThrow(/GLB inválido/);
    } finally { rmSync(raiz, { recursive: true, force: true }); }
  });
});
