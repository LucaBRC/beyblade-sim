// claude---(oficina-tela)
// Combos que o dono salva na Oficina: um JSON FORA do repositório e do pacote (D:\beyblade\app\dados\combos-salvos.json), o
// mesmo arquivo no app e no `vite serve` (o plugin de src/tools/oficina/ chama `tratarCombos` daqui, injetado pelo vite.config.ts).
// Formato: { "versao": 1, "gravadoEm": "<ISO>", "combos": [{ "id": "combo-<nome normalizado>", "nome", "pecas", "criadoEm" }] }.
// Só ids de peça bem formados entram; se a peça existe, quem confere é o jogo ao montar (combo que não monta é pulado com aviso).
const { existsSync, mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } = require('node:fs');
const { dirname } = require('node:path');

const MAX_CORPO = 4096;
const MAX_COMBOS = 200;
const MAX_NOME = 40;
const ID_PECA = /^[a-z0-9][a-z0-9-]{0,60}$/;
const OBRIGATORIAS = ['face', 'clearWheel', 'metalWheel', 'tip'];

/** 'Pégaso Ç 2!' → 'pegaso-c-2' (sem acento, minúsculas, o resto vira hífen). */
function normalizarNome(nome) {
  return String(nome).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, MAX_NOME);
}
const idDoCombo = (nome) => `combo-${normalizarNome(nome)}`;

function erroDoNome(nome) {
  if (typeof nome !== 'string' || nome.trim() === '') return 'nome vazio';
  if (nome.trim().length > MAX_NOME) return `nome com mais de ${MAX_NOME} letras`;
  if (normalizarNome(nome) === '') return 'o nome precisa de ao menos uma letra ou número';
  return null;
}

/** As peças limpas (só os 5 campos, track opcional), ou null se faltar campo ou vier id malformado. */
function pecasLimpas(p) {
  if (typeof p !== 'object' || p === null || Array.isArray(p)) return null;
  const saida = {};
  for (const k of OBRIGATORIAS) { if (typeof p[k] !== 'string' || !ID_PECA.test(p[k])) return null; saida[k] = p[k]; }
  if (p.track !== undefined) { if (typeof p.track !== 'string' || !ID_PECA.test(p.track)) return null; saida.track = p.track; }
  return saida;
}

/** A lista do arquivo (entradas inválidas puladas); sem arquivo, vazia; arquivo quebrado: vazia com `aviso`. */
function lerCombos(arquivo) {
  if (!existsSync(arquivo)) return { combos: [] };
  try {
    const bruto = JSON.parse(readFileSync(arquivo, 'utf8'));
    const combos = [];
    for (const c of Array.isArray(bruto?.combos) ? bruto.combos : []) {
      const pecas = pecasLimpas(c?.pecas);
      if (!pecas || erroDoNome(c?.nome) || c.id !== idDoCombo(c.nome)) continue;
      combos.push({ id: c.id, nome: c.nome.trim(), pecas, criadoEm: typeof c.criadoEm === 'string' ? c.criadoEm : '' });
    }
    return { combos };
  } catch (e) {
    return { combos: [], aviso: `combos-salvos.json ilegível (${e.message}): ignorado` };
  }
}

function escrever(arquivo, combos) {
  mkdirSync(dirname(arquivo), { recursive: true });
  const temporario = `${arquivo}.tmp`; // grava e renomeia: uma queda no meio não deixa o arquivo pela metade
  writeFileSync(temporario, JSON.stringify({ versao: 1, gravadoEm: new Date().toISOString(), combos }, null, 2) + '\n', 'utf8');
  renameSync(temporario, arquivo);
}

/** Lê para mexer: o arquivo quebrado vira `.invalido` (não se perde) e a lista recomeça vazia. */
function lerParaMexer(arquivo) {
  const atual = lerCombos(arquivo);
  if (atual.aviso) { try { renameSync(arquivo, `${arquivo}.invalido`); } catch { /* o novo arquivo substitui o quebrado */ } }
  return atual.combos;
}

/** Salva (ou atualiza as peças de) um combo pelo nome. O mesmo nome normalizado = o mesmo combo. */
function salvarCombo(arquivo, nome, pecas) {
  const erro = erroDoNome(nome);
  if (erro) return { ok: false, erro };
  const limpas = pecasLimpas(pecas);
  if (!limpas) return { ok: false, erro: 'peças inválidas: face, clearWheel, metalWheel e tip (e track opcional) com ids de peça' };
  const combos = lerParaMexer(arquivo), id = idDoCombo(nome);
  const antigo = combos.find((c) => c.id === id);
  if (!antigo && combos.length >= MAX_COMBOS) return { ok: false, erro: `já há ${MAX_COMBOS} combos salvos: apague algum` };
  const combo = { id, nome: nome.trim(), pecas: limpas, criadoEm: antigo?.criadoEm || new Date().toISOString() };
  escrever(arquivo, antigo ? combos.map((c) => (c.id === id ? combo : c)) : [...combos, combo]);
  return { ok: true, combo, arquivo: arquivo.replace(/\\/g, '/') };
}

/** Troca o nome (e com ele o id). Recusa se o id novo já for de outro combo. */
function renomearCombo(arquivo, id, nome) {
  const erro = erroDoNome(nome);
  if (erro) return { ok: false, erro };
  const combos = lerParaMexer(arquivo), c = combos.find((x) => x.id === id), novoId = idDoCombo(nome);
  if (!c) return { ok: false, erro: `combo '${id}' não existe` };
  if (novoId !== id && combos.some((x) => x.id === novoId)) return { ok: false, erro: `já existe um combo com o nome '${nome.trim()}'` };
  const novo = { ...c, id: novoId, nome: nome.trim() };
  escrever(arquivo, combos.map((x) => (x.id === id ? novo : x)));
  return { ok: true, combo: novo, arquivo: arquivo.replace(/\\/g, '/') };
}

function apagarCombo(arquivo, id) {
  const combos = lerParaMexer(arquivo);
  if (!combos.some((c) => c.id === id)) return { ok: false, erro: `combo '${id}' não existe` };
  const resto = combos.filter((c) => c.id !== id);
  if (resto.length === 0 && existsSync(arquivo)) unlinkSync(arquivo); else escrever(arquivo, resto);
  return { ok: true, apagado: id, arquivo: arquivo.replace(/\\/g, '/') };
}

/**
 * As rotas /__oficina/* sem HTTP (o app e o vite cuidam de origem e content-type; aqui, método, corpo e validação):
 * GET combos · POST combos/salvar {nome, pecas} · POST combos/renomear {id, nome} · POST combos/apagar {id}.
 * Devolve { status, corpo }.
 */
function tratarCombos(rota, metodo, bruto, arquivo) {
  if (rota === '/__oficina/combos') return metodo === 'GET' ? {
    status: 200, corpo: { ok: true, ...lerCombos(arquivo) }
  } : { status: 405, corpo: { ok: false, erro: 'só GET' } };
  const acao = { '/__oficina/combos/salvar': 'salvar', '/__oficina/combos/renomear': 'renomear', '/__oficina/combos/apagar': 'apagar' }[rota];
  if (!acao) return { status: 404, corpo: { ok: false, erro: 'rota desconhecida' } };
  if (metodo !== 'POST') return { status: 405, corpo: { ok: false, erro: 'só POST' } };
  if (typeof bruto !== 'string' || bruto.length > MAX_CORPO) return { status: 400, corpo: { ok: false, erro: `corpo maior que ${MAX_CORPO} bytes` } };
  let c;
  try { c = JSON.parse(bruto); } catch { return { status: 400, corpo: { ok: false, erro: 'corpo não é JSON válido' } }; }
  if (typeof c !== 'object' || c === null || Array.isArray(c)) return { status: 400, corpo: { ok: false, erro: 'o corpo deve ser um objeto JSON' } };
  try {
    const r = acao === 'salvar' ? salvarCombo(
      arquivo, c.nome, c.pecas
    ) : acao === 'renomear' ? renomearCombo(arquivo, c.id, c.nome) : apagarCombo(arquivo, c.id);
    return { status: r.ok ? 200 : 422, corpo: r };
  } catch (e) { return { status: 500, corpo: { ok: false, erro: e.message } }; }
}

module.exports = { MAX_CORPO, normalizarNome, idDoCombo, lerCombos, salvarCombo, renomearCombo, apagarCombo, tratarCombos };
