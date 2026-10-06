// claude---(ganho-giro)
// Choque em giros opostos (L-Drago Destroy F:S gira à esquerda, Galaxy Pegasus à direita) no chão plano, sem dano extra:
// devolve, a cada tick com contato bey × bey, a variação da energia cinética total (translação + rotação) dos dois.
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { enfileirar, passo } from '../../src/sim/mundo.ts';
import { criarMundoDeJogo } from '../../src/regras/mundo.ts'; // claude---(a2-ganchos)
import { inversaInercia } from '../../src/sim/corpo.ts';
import { dot } from '../../src/core/vec3.ts';
import type { RegrasArcade } from '../../src/regras/arcade.ts';
import type { Dados } from '../../src/content/carregar.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { compilarMateriais } from '../../src/content/compilar-materiais.ts';
import type { Corpo } from '../../src/sim/corpo.ts';

const energia = (c: Corpo): number => 0.5 * c.spec.massa * dot(c.v, c.v) + 0.5 * dot(c.L, inversaInercia(c, c.L));

/** J: a maior subida de energia num tick com contato bey × bey, e quantos ticks de contato houve */
export function subidaNoChoque(dados: Dados, regras: Partial<RegrasArcade>, velocidade = 1): { maior: number; ticks: number } {
  const specs = ['l-drago-destroy-f-s', 'galaxy-pegasus-w105r2f'].map((id) => compilarBey(id, dados));
  const m = criarMundoDeJogo({ chao: criarChaoPlano(), beys: specs, semente: 1, materiais: compilarMateriais(dados), arcade: regras });
  const base = { z: 0, inclinacao: 0, omega: 500, alturaQueda: 0, fase: 0 };
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { ...base, x: -0.04, direcao: 0, velocidade } });
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 1, params: { ...base, x: 0.025, direcao: 0, velocidade: 0 } });
  let maior = -Infinity, ticks = 0, antes = m.corpos.reduce((s, c) => s + energia(c), 0);
  for (let t = 0; t < 2000; t++) {
    passo(m);
    const agora = m.corpos.reduce((s, c) => s + energia(c), 0);
    if (m.emContato.size > 0) { ticks++; maior = Math.max(maior, agora - antes); }
    antes = agora;
  }
  return { maior, ticks };
}
