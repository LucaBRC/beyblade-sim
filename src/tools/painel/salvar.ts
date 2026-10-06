// claude---(painel)
// O Salvar do painel, sem HTTP: valida o pedido contra o catálogo e reescreve a linha da chave em data/tuning/.
// A faixa vem do catálogo (não muda na sessão); QUAL arquivo tem a chave vem do texto em disco, lido a cada pedido
// (o `import()` do Node guardaria o módulo velho em cache).
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Parametro } from '../../content/parametros.ts';
import { reescreverTuning } from './tuning-texto.ts';

export type RespostaSalvar =
  | { ok: true; chave: string; valor: number; arquivo: string }
  | { ok: false; erro: string; /** o arquivo que a chave ganharia (não é criado) */ sugerido?: string };

const recusa = (erro: string, sugerido?: string): RespostaSalvar => (sugerido === undefined ? { ok: false, erro } : { ok: false, erro, sugerido });

/** Os arquivos de tuning em ordem alfabética (a ordem em que `validarModulos` os junta: o último ganha). */
function arquivosDeTuning(raiz: string): string[] {
  // claude---(a1-colunas) _*.ts é pedaço, não dado (PARCIAL_DE_DADO)
  return readdirSync(join(raiz, 'data', 'tuning')).filter((f) => f.endsWith('.ts') && !f.startsWith('_')).sort();
}

export function salvarTuning(raiz: string, catalogo: readonly Parametro[], chave: unknown, valor: unknown): RespostaSalvar {
  if (typeof chave !== 'string' || chave === '') return recusa('chave ausente ou não é texto');
  const p = catalogo.find((x) => x.chave === chave);
  if (!p) return recusa(`chave '${chave}' não existe no catálogo`);
  if (!p.faixa || !p.calibravel) return recusa(`'${chave}' é medida única ou número cru: só leitura, não recebe tuning`);
  if (typeof valor !== 'number' || !Number.isFinite(valor)) return recusa(`valor de '${chave}' não é um número finito`);
  if (valor < p.faixa.min || valor > p.faixa.max) return recusa(
    `valor ${valor} fora da faixa de '${chave}' [${p.faixa.min}, ${p.faixa.max}] (SI); data/tuning só aceita a faixa medida (use Salvar no perfil)`
  );

  // o arquivo que ganha é o último (em ordem) que tem a chave; o erro de um arquivo que a tem mas não deixa trocar para a busca
  let alvo: { arquivo: string; texto: string } | null = null;
  for (const arquivo of arquivosDeTuning(raiz)) {
    const texto = readFileSync(join(raiz, 'data', 'tuning', arquivo), 'utf8');
    const r = reescreverTuning(texto, chave, valor);
    if (r.ok) alvo = { arquivo, texto: r.texto };
    else if (!r.ausente) return recusa(`data/tuning/${arquivo}: ${r.erro}`);
  }
  if (!alvo) {
    const sugerido = `data/tuning/${p.bloco}.ts`;
    return recusa(`'${chave}' ainda não tem arquivo de tuning; seria ${sugerido} (não criado: crie o arquivo e a chave à mão)`, sugerido);
  }
  writeFileSync(join(raiz, 'data', 'tuning', alvo.arquivo), alvo.texto, 'utf8');
  return { ok: true, chave, valor, arquivo: `data/tuning/${alvo.arquivo}` };
}
