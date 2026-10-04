// claude---(salvar-exe)
// Ajustes que o dono salva no app desktop: um JSON FORA do pacote (D:\beyblade\app\dados\ajustes-salvos.json), que
// sobrevive a recompilar o exe. Formato: { "versao": 1, "gravadoEm": "<ISO>", "valores": { "<chave do tuning>": número } }.
// Sem Electron aqui: o main passa o caminho; o teste e o `npm run ajustes:importar` passam outro.
const { existsSync, mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } = require('node:fs');
const { dirname } = require('node:path');

const MAX_CORPO = 4096;
const CHAVE = /^[A-Za-z0-9_.-]{1,120}$/;
const MAX_VALOR = 1e12;
// a chave tem de ser um nome do tuning (o catálogo confere de novo ao aplicar: ajustes-salvos.ts); o número, finito
const chaveValida = (c) => typeof c === 'string' && CHAVE.test(c) && c !== '__proto__';
const valorValido = (v) => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= MAX_VALOR;

/** O que está no arquivo; sem arquivo (ou ilegível) devolve vazio, com `aviso` quando estava quebrado. */
function lerSalvos(arquivo) {
  if (!existsSync(arquivo)) return { valores: {}, gravadoEm: null };
  try {
    const bruto = JSON.parse(readFileSync(arquivo, 'utf8'));
    const valores = Object.create(null);
    for (const [k, v] of Object.entries(bruto?.valores ?? {})) if (chaveValida(k) && valorValido(v)) valores[k] = v;
    return { valores: { ...valores }, gravadoEm: typeof bruto?.gravadoEm === 'string' ? bruto.gravadoEm : null };
  } catch (e) {
    return { valores: {}, gravadoEm: null, aviso: `ajustes-salvos.json ilegível (${e.message}): ignorado` };
  }
}

function escrever(arquivo, valores) {
  mkdirSync(dirname(arquivo), { recursive: true });
  const temporario = `${arquivo}.tmp`; // grava e renomeia: uma queda no meio não deixa o arquivo pela metade
  writeFileSync(temporario, JSON.stringify({ versao: 1, gravadoEm: new Date().toISOString(), valores }, null, 2) + '\n', 'utf8');
  renameSync(temporario, arquivo);
}

/** Grava (ou troca) uma chave. Devolve `{ ok: true, chave, valor, arquivo }` ou `{ ok: false, erro }`. */
function salvarAjuste(arquivo, chave, valor) {
  if (!chaveValida(chave)) return { ok: false, erro: 'chave ausente, longa demais ou com caractere inválido' };
  if (!valorValido(valor)) return { ok: false, erro: `valor de '${chave}' não é um número finito` };
  const atual = lerSalvos(arquivo);
  if (atual.aviso) { try { renameSync(arquivo, `${arquivo}.invalido`); } catch { /* o novo arquivo substitui o quebrado */ } }
  escrever(arquivo, { ...atual.valores, [chave]: valor });
  return { ok: true, chave, valor, arquivo: arquivo.replace(/\\/g, '/') };
}

/** Apaga todas as chaves salvas (volta ao padrão do jogo). */
function limparAjustes(arquivo) {
  const tinha = Object.keys(lerSalvos(arquivo).valores).length;
  if (existsSync(arquivo)) unlinkSync(arquivo);
  return { ok: true, apagadas: tinha, arquivo: arquivo.replace(/\\/g, '/') };
}

module.exports = { MAX_CORPO, chaveValida, valorValido, lerSalvos, salvarAjuste, limparAjustes };
