// claude---(preset-realista)
// Um preset da batalha (data/presets-arcade.ts) como ArcadeDaBatalha: os valores do preset por cima do tuning, os grupos
// que ele desliga tirados de data/arcade.ts, e o compilarArcade de sempre (a mesma conta; nenhuma regra duplicada aqui).
// Só a batalha chama (src/tools/visao/canal-arcade.ts); a bancada, a calibração e os replays não.
import type { Dados } from './carregar.ts';
import { compilarArcade } from './compilar-arcade.ts';
import type { ArcadeDaBatalha } from './compilar-arcade.ts';
import type { Arcade } from './arcade.ts';

/** O arcade da batalha no preset `id`; null se o preset ou data/arcade.ts não existem. Valor fora da faixa lança (resolver).
 * `sobre` (claude---(painel-j)): chave → valor em SI por cima dos valores do preset (os sliders da janela J no Realista); vazio = o preset puro. */
export function arcadeDoPreset(dados: Dados, id: string, sobre: Readonly<Record<string, number>> = {}): ArcadeDaBatalha | null {
  const p = dados.presetsArcade.get(id);
  if (!p || !dados.arcade) return null;
  const arcade: Record<string, unknown> = { ...dados.arcade };
  for (const grupo of p.sem) delete arcade[grupo];
  // claude---(lancamento-forca) o Realista é o jogo de antes: sem a força do lançamento
  const { lancador: _forca, ...resto } = compilarArcade({ ...dados, arcade: arcade as unknown as Arcade, tuning: { ...dados.tuning, ...p.tuning, ...sobre } });
  return resto;
}
