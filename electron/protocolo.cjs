// claude---(electron)
const { readFile, stat } = require('node:fs/promises');
const { extname, join } = require('node:path');
const { ORIGEM, caminhoLocal } = require('./politica.cjs');
const { MAX_CORPO, lerSalvos, salvarAjuste, limparAjustes } = require('./ajustes.cjs'); // claude---(salvar-exe)
const { tratarCombos } = require('./combos.cjs'); // claude---(oficina-tela)
const { salvarReplay } = require('./replays.cjs'); // claude---(replay-tela)

const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; " +
  "img-src 'self' data: blob:; connect-src 'self' blob:; media-src 'self' blob:; " +
  "object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'";
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css', '.json': 'application/json', '.glb': 'model/gltf-binary',
  '.wav': 'audio/wav', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };

const json = (corpo, status = 200) => Response.json(corpo, { status });

// claude---(salvar-exe) só a própria página (Origin app://beyblade; a navegação já é restrita por politica.cjs) mexe nos ajustes
async function tratarAjustes(pedido, rota, arquivo, registrar) {
  if (!arquivo) return json({ ok: false, erro: 'Salvar está desligado neste app (sem arquivo de ajustes configurado)' }, 501);
  const origem = pedido.headers.get('origin');
  if (origem !== null && origem !== ORIGEM) return json({ ok: false, erro: `origem ${origem} recusada` }, 403);
  if (rota === '/__painel/salvos' && pedido.method === 'GET') return json({ ok: true, ...lerSalvos(arquivo) });
  if (rota === '/__painel/salvos/limpar' && pedido.method === 'POST') {
    const r = limparAjustes(arquivo);
    registrar(`AJUSTES apagados (${r.apagadas} chaves)`);
    return json(r);
  }
  if (rota !== '/__painel/salvar') return json({ ok: false, erro: 'rota desconhecida' }, 404);
  if (pedido.method !== 'POST') return json({ ok: false, erro: 'só POST' }, 405);
  if (!(pedido.headers.get('content-type') ?? '').startsWith('application/json')) return json({ ok: false, erro: 'só application/json' }, 415);
  const bruto = await pedido.text();
  if (bruto.length > MAX_CORPO) return json({ ok: false, erro: `corpo maior que ${MAX_CORPO} bytes` }, 400);
  let corpo;
  try { corpo = JSON.parse(bruto); } catch { return json({ ok: false, erro: 'corpo não é JSON válido' }, 400); }
  if (typeof corpo !== 'object' || corpo === null || Array.isArray(corpo)) return json(
    { ok: false, erro: 'o corpo deve ser {"chave": texto, "valor": número}' }, 400
  );
  try {
    const r = salvarAjuste(arquivo, corpo.chave, corpo.valor);
    if (r.ok) registrar(`AJUSTES salvo ${r.chave}`);
    return json(r, r.ok ? 200 : 422);
  } catch (e) { return json({ ok: false, erro: e.message }, 500); }
}

// claude---(oficina-tela) os combos da Oficina (electron/combos.cjs): a mesma checagem de origem; POST só com JSON
async function tratarOficina(pedido, rota, arquivo, registrar) {
  if (!arquivo) return json({ ok: false, erro: 'combos desligados neste app (sem arquivo de combos configurado)' }, 501);
  const origem = pedido.headers.get('origin');
  if (origem !== null && origem !== ORIGEM) return json({ ok: false, erro: `origem ${origem} recusada` }, 403);
  if (
    pedido.method === 'POST' && !(pedido.headers.get('content-type') ?? '').startsWith('application/json')
  ) return json({ ok: false, erro: 'só application/json' }, 415);
  const r = tratarCombos(rota, pedido.method, pedido.method === 'POST' ? await pedido.text() : '', arquivo);
  if (r.status === 200 && pedido.method === 'POST') registrar(`COMBOS ${rota.split('/').pop()} ${r.corpo.combo?.id ?? r.corpo.apagado ?? ''}`);
  return json(r.corpo, r.status);
}

// claude---(replay-tela) salvar a rodada da tela (F9): um JSON em <saída>/replays/, a mesma checagem de origem
async function tratarReplays(pedido, rota, pasta, registrar) {
  if (!pasta) return json({ ok: false, erro: 'replays desligados neste app (sem pasta configurada)' }, 501);
  const origem = pedido.headers.get('origin');
  if (origem !== null && origem !== ORIGEM) return json({ ok: false, erro: `origem ${origem} recusada` }, 403);
  if (rota !== '/__replays/salvar') return json({ ok: false, erro: 'rota desconhecida' }, 404);
  if (pedido.method !== 'POST') return json({ ok: false, erro: 'só POST' }, 405);
  if (!(pedido.headers.get('content-type') ?? '').startsWith('application/json')) return json({ ok: false, erro: 'só application/json' }, 415);
  try {
    const r = salvarReplay(pasta, await pedido.text());
    if (r.status === 200) registrar(`REPLAY salvo ${r.corpo.arquivo}`);
    return json(r.corpo, r.status);
  } catch (e) { return json({ ok: false, erro: e.message }, 500); }
}

// claude---(oficina-tela) arquivoCombos claude---(replay-tela) pastaReplays
function criarResposta(raiz, registrar, arquivoAjustes = null, arquivoCombos = null, pastaReplays = null) {
  return async (pedido) => {
    let arquivo = caminhoLocal(raiz, pedido.url);
    if (!arquivo) return new Response('Origem ou caminho recusado', { status: 403 });
    // claude---(salvar-exe) Salvar/limpar/ler os ajustes do dono, num JSON fora do pacote (electron/ajustes.cjs)
    const rota = new URL(pedido.url).pathname;
    if (rota.startsWith('/__painel/')) return tratarAjustes(pedido, rota, arquivoAjustes, registrar);
    if (rota.startsWith('/__oficina/')) return tratarOficina(pedido, rota, arquivoCombos, registrar); // claude---(oficina-tela)
    if (rota.startsWith('/__replays/')) return tratarReplays(pedido, rota, pastaReplays, registrar); // claude---(replay-tela)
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
