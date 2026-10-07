// claude---(desempenho-boot)
// O catálogo de parâmetros (`listarParametros`) compila TODOS os beys e estádios para saber o valor efetivo de cada chave: ~3 s no navegador.
// O Painel (F1), o CanalAjustes (F2) e o CanalArcade (J) o pediam, cada um o seu, no mesmo boot (medido: 3 chamadas, ~10 s de 11 s parado).
// Aqui o catálogo sai UMA vez por objeto `Dados` (outro objeto, como o de depois de aplicar o painel, calcula de novo) e é só leitura.
import type { Dados } from '../../content/carregar.ts';
import { listarParametros } from '../../content/parametros.ts';
import type { Parametro } from '../../content/parametros.ts';

const POR_DADOS = new WeakMap<Dados, readonly Parametro[]>();

export function catalogoDe(dados: Dados): readonly Parametro[] {
  let c = POR_DADOS.get(dados);
  if (!c) { c = listarParametros(dados); POR_DADOS.set(dados, c); }
  return c;
}
