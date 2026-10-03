// claude---(electron)
const { readFile, stat } = require('node:fs/promises');
const { extname, join } = require('node:path');
const { caminhoLocal } = require('./politica.cjs');

const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; " +
  "img-src 'self' data: blob:; connect-src 'self' blob:; media-src 'self' blob:; " +
  "object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'";
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css', '.json': 'application/json', '.glb': 'model/gltf-binary',
  '.wav': 'audio/wav', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };

function criarResposta(raiz, registrar) {
  return async (pedido) => {
    let arquivo = caminhoLocal(raiz, pedido.url);
    if (!arquivo) return new Response('Origem ou caminho recusado', { status: 403 });
    if (new URL(pedido.url).pathname === '/__painel/salvar') {
      return Response.json({ ok: false,
        erro: 'Salvar está desligado no app desktop. Ajustes valem nesta sessão; para gravar data/tuning/, use npm run dev.' },
      { status: 501 });
    }
    if (pedido.method !== 'GET') return new Response('Só GET', { status: 405 });
    try {
      // claude---(electron) URL sem extensão também pode apontar para uma pasta.
      // caminhoLocal já resolve a barra final; stat funciona igualmente dentro do asar.
      if ((await stat(arquivo)).isDirectory()) arquivo = join(arquivo, 'index.html');
      const corpo = await readFile(arquivo);
      registrar(`RECURSO ${new URL(pedido.url).pathname} ${corpo.length} bytes`);
      return new Response(corpo, { headers: {
        'content-type': TIPOS[extname(arquivo)] ?? 'application/octet-stream',
        'content-security-policy': CSP, 'x-content-type-options': 'nosniff',
      } });
    } catch {
      registrar(`FALTA ${new URL(pedido.url).pathname}`);
      return new Response(`Arquivo local não encontrado: ${new URL(pedido.url).pathname}`, { status: 404 });
    }
  };
}

module.exports = { criarResposta };
