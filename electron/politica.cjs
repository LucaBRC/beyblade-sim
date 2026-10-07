// claude---(electron)
const { readFileSync, statSync } = require('node:fs');
const { resolve, relative, sep, join } = require('node:path');

const ORIGEM = 'app://beyblade';
const PAGINAS = ['/', '/index.html', '/src/tools/visao/', '/src/tools/visao/lab/',
  '/src/tools/visao/modelos/', '/src/tools/painel-arcade/', '/src/tools/determinismo/',
  '/src/tools/painel-arcade/nova/']; // claude---(j-nova-exe) a J nova: sem ela o exe recusava a janela em silêncio (a J e a ⚙ paravam de abrir)

function urlLocal(texto) {
  try {
    const url = new URL(texto);
    if (url.protocol !== 'app:' || url.hostname !== 'beyblade' || url.port || url.username || url.password) return null;
    const caminho = decodeURIComponent(url.pathname);
    if (/[\\\x00:]/.test(caminho) || caminho.includes('//') || caminho.split('/').includes('..')) return null;
    return { url, caminho };
  } catch { return null; }
}

function caminhoLocal(raiz, texto) {
  const local = urlLocal(texto);
  if (!local) return null;
  const caminho = local.caminho.endsWith('/') ? `${local.caminho}index.html` : local.caminho;
  const absoluto = resolve(raiz, `.${caminho}`);
  const rel = relative(resolve(raiz), absoluto);
  return rel === '..' || rel.startsWith(`..${sep}`) || resolve(raiz, rel) !== absoluto ? null : absoluto;
}

function paginaPermitida(texto) {
  const local = urlLocal(texto);
  if (!local) return false;
  // claude---(electron) aceita o diretório conhecido sem barra, além do HTML explícito.
  return PAGINAS.some((p) => p === local.caminho || `${p}index.html` === local.caminho ||
    (p.endsWith('/') && p.slice(0, -1) === local.caminho));
}

function requisicaoPermitida(texto) {
  return urlLocal(texto) !== null || texto.startsWith('data:') || texto.startsWith(`blob:${ORIGEM}/`);
}

function lerObrigatorio(arquivo) {
  try {
    if (statSync(arquivo).size === 0) throw new Error('vazio');
    return readFileSync(arquivo);
  } catch { throw new Error(`Recurso obrigatório ausente ou vazio: ${arquivo}. Copie os modelos e sons para public/ e refaça o build.`); }
}

// claude---(testes-camadas) a lista dos recursos que o pacote exige, a mesma que o PORTAO_EXIGE_ASSETS dos testes pesados usa (tests/pipeline/exige-assets.ts)
const arquivoDoModelo = (id) => `modelos/${id}.glb`;
const MANIFESTO_SONS = 'sfx/manifesto.json';
/** Os recursos (relativos à pasta public/) sem os quais o pacote não sai: um glb por id (cada bey e cada modo com malha própria, `<bey>--<modo>`;
 *  claude---(modos-malhas)) e o manifesto de sons (os wav saem do manifesto). */
const recursosObrigatorios = (ids) => [...ids.map(arquivoDoModelo), MANIFESTO_SONS];

function conferirRecursos(raiz, ids, sonsObrigatorios) {
  for (const id of ids) {
    const arquivo = join(raiz, arquivoDoModelo(id));
    const glb = lerObrigatorio(arquivo);
    if (glb.length < 12 || glb.toString('ascii', 0, 4) !== 'glTF' ||
      glb.readUInt32LE(4) !== 2 || glb.readUInt32LE(8) !== glb.length) throw new Error(`GLB inválido: ${arquivo}`);
  }
  const manifesto = JSON.parse(lerObrigatorio(join(raiz, MANIFESTO_SONS)).toString());
  for (const nome of sonsObrigatorios) {
    if (!manifesto[nome]) throw new Error(`Som obrigatório ausente no manifesto: ${nome}`);
  }
  const sons = Object.values(manifesto);
  if (!ids.length || !sons.length) throw new Error('O pacote precisa conter modelos e sons.');
  for (const som of sons) {
    if (typeof som.url !== 'string' || !som.url.startsWith('/sfx/') || !som.url.endsWith('.wav'))
      throw new Error('URL de som inválida no manifesto');
    const arquivo = caminhoLocal(raiz, `${ORIGEM}${som.url}`);
    if (!arquivo) throw new Error(`URL de som inválida: ${som.url}`);
    const wav = lerObrigatorio(arquivo);
    if (wav.length < 44 || wav.toString('ascii', 0, 4) !== 'RIFF' || wav.toString('ascii', 8, 12) !== 'WAVE')
      throw new Error(`WAV inválido: ${arquivo}`);
  }
  return { modelos: ids.length, sons: sons.length };
}

module.exports = { ORIGEM, PAGINAS, caminhoLocal, paginaPermitida, requisicaoPermitida, conferirRecursos, recursosObrigatorios };
