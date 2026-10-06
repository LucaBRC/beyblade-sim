// claude---(replay-tela)
// Replays que o dono salva da tela no app desktop: um JSON por rodada em <saída>/replays/ (D:\beyblade\app\replays\), fora do pacote.
// Sem Electron aqui: o protocolo passa a pasta; o teste passa uma temporária. O formato é o do Replay (src/tools/replay.ts, versão 2).
const { mkdirSync, renameSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');

const MAX_CORPO = 4 * 1024 * 1024;
const NOME = /^[A-Za-z0-9][A-Za-z0-9._-]{0,150}\.json$/;

/** Grava `{ nome, replay }` em `pasta`. Devolve `{ status, corpo }`; só o nome simples e o formato de replay entram (nada de caminho). */
function salvarReplay(pasta, texto) {
  if (texto.length > MAX_CORPO) return { status: 400, corpo: { ok: false, erro: `corpo maior que ${MAX_CORPO} bytes` } };
  let pedido;
  try { pedido = JSON.parse(texto); } catch { return { status: 400, corpo: { ok: false, erro: 'corpo não é JSON válido' } }; }
  const r = pedido?.replay;
  if (
    typeof pedido?.nome !== 'string' || !NOME.test(pedido.nome) || pedido.nome.includes('..')
  ) return { status: 422, corpo: { ok: false, erro: 'nome de arquivo inválido' } };
  if (
    !r || !Array.isArray(r.beys) || !Array.isArray(r.comandos) || !Array.isArray(r.hashes) || typeof r.ticks !== 'number'
  ) return { status: 422, corpo: { ok: false, erro: 'não tem o formato de replay' } };
  mkdirSync(pasta, { recursive: true });
  const arquivo = join(pasta, pedido.nome), temporario = `${arquivo}.tmp`;
  writeFileSync(temporario, JSON.stringify(r) + '\n', 'utf8'); // grava e renomeia: uma queda no meio não deixa o arquivo pela metade
  renameSync(temporario, arquivo);
  return { status: 200, corpo: { ok: true, arquivo: arquivo.replace(/\\/g, '/') } };
}

module.exports = { MAX_CORPO, salvarReplay };
