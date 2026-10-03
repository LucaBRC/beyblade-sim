// claude---(f2b-ligar)
// O contato macio está desligado por padrão (data/fisica.ts, contatoMacio.ligado = false). Os testes e as medidas do
// caminho macio o ligam explicitamente na própria cena, para o código não apodrecer.
import type { Dados } from '../../../content/carregar.ts';

export function comMacioLigado(dados: Dados): Dados {
  const f = dados.fisica;
  if (!f?.contatoMacio || !f.elasticidade) throw new Error('data/fisica.ts sem elasticidade ou contatoMacio');
  return { ...dados, fisica: { ...f, contatoMacio: { ...f.contatoMacio, ligado: true } } };
}
