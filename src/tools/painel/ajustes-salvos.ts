// claude---(salvar-exe)
// Os ajustes salvos no app desktop (electron/ajustes.cjs) valem por cima do tuning empacotado. Puro: recebe o JSON cru
// da rota GET /__painel/salvos e o `Dados`; chave fora do catálogo, sem faixa ou fora da faixa é ignorada com aviso.
import type { Dados } from '../../content/carregar.ts';
import { foraDaFaixaPermitido } from '../../content/carregar.ts'; // claude---(configs-livres)
import { listarParametros } from '../../content/parametros.ts';
import { faixaUi } from './faixa-ui.ts'; // claude---(configs-livres)

// claude---(configs-livres) `fora`: as aplicadas fora da faixa medida (só com o modo livre da batalha, e dentro da faixa editável do F1)
export interface Mesclado { dados: Dados; aplicadas: string[]; avisos: string[]; fora?: string[] }

export function mesclarSalvos(dados: Dados, bruto: unknown): Mesclado {
  const valores = (bruto as { valores?: unknown } | null)?.valores;
  const sem: Mesclado = { dados, aplicadas: [], avisos: [] };
  if (typeof valores !== 'object' || valores === null || Array.isArray(valores)) return sem;
  const catalogo = new Map(listarParametros(dados).map((p) => [p.chave, p]));
  const tuning = { ...dados.tuning };
  for (const [chave, valor] of Object.entries(valores)) {
    const p = catalogo.get(chave);
    if (!p) sem.avisos.push(`ajuste salvo '${chave}' não existe mais no catálogo: ignorado`);
    else if (!p.faixa || !p.calibravel) sem.avisos.push(`ajuste salvo '${chave}' não é calibrável: ignorado`);
    else if (typeof valor !== 'number' || !Number.isFinite(valor)) sem.avisos.push(`ajuste salvo '${chave}' não é número: ignorado`);
    else if (valor < p.faixa.min || valor > p.faixa.max) {
      const ui = faixaUi(p, p.faixa.min, p.faixa.max); // claude---(configs-livres) o dono pode ter salvo fora da faixa medida
      if (foraDaFaixaPermitido() && valor >= ui.min && valor <= ui.max) { tuning[chave] = valor; sem.aplicadas.push(chave); (sem.fora ??= []).push(chave); }
      else sem.avisos.push(`ajuste salvo '${chave}' = ${valor} fora da faixa [${p.faixa.min}, ${p.faixa.max}]: ignorado`);
    } else { tuning[chave] = valor; sem.aplicadas.push(chave); }
  }
  return sem.aplicadas.length === 0 ? sem : { ...sem, dados: { ...dados, tuning } };
}
