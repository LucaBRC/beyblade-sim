// claude---(controles-manuais)
// A CPU dos golpes (a lógica do beyblade-arena, acervo/planos/inspiracao-arena-duracao-jogo.md §3, ai.ts): decide a cada `cadencia` s,
// responde à Investida do rival (bloqueia ou desvia), esquiva quando está perdendo, ataca se o rival está perto e a barra deixa.
// Determinística pela semente da rodada (PRNG do core, nunca Math.random); só decide golpe, nunca muda atributo de bey.
// Os dois sorteios saem a cada decisão, aconteça o que acontecer, para a sequência não depender do estado da rodada.
import { proximo, type Prng } from '../core/prng.ts';
import type { NomeGolpe } from '../sim/comandos.ts';
import { decidirEsperta, nivelDaCpu } from './cpu-esperta.ts'; // claude---(cpu-esperta)
import { golpeLigado, type FaseInvestida, type Foto, type Lado, type ParamsControles } from './controles-tipos.ts';

/** O golpe que a CPU do `lado` quer agora, ou null. `barra`: a energia dele (0 a 1). */
export function decidirCpu(
  lado: Lado, foto: Foto, barra: number, p: ParamsControles, prng: Prng, fases: readonly [FaseInvestida | null, FaseInvestida | null] = [null, null]
): NomeGolpe | null {
  const leitura = proximo(prng), escolha = proximo(prng);
  // claude---(cpu-esperta) nível 0 = o resto deste arquivo, como sempre
  if (nivelDaCpu(p.cpu) > 0) return decidirEsperta(lado, foto, barra, p, fases, leitura, escolha);
  const me = foto.corpos[lado], riv = foto.corpos[lado === 0 ? 1 : 0];
  if (!me.ativo || !riv.ativo || me.golpe !== null || leitura < p.cpu.erroLeitura) return null; // errou a leitura: fica sem ação
  const dx = riv.x - me.x, dz = riv.z - me.z, d = Math.sqrt(dx * dx + dz * dz);
  const pode = (g: NomeGolpe): boolean => golpeLigado(p, g) && barra >= p[g].custo; // claude---(gameplay-v2)
  if (riv.golpe === 'investida' && d < 2 * p.cpu.alcance) { // o contra-golpe
    if (pode('bloqueio') && escolha < p.cpu.pBloqueio) return 'bloqueio';
    return pode('desvio') ? 'desvio' : pode('bloqueio') ? 'bloqueio' : null;
  }
  if (me.giro < riv.giro * p.cpu.perdendo && d < 2 * p.cpu.alcance && pode('desvio')) return 'desvio'; // perdendo: esquiva
  return d < p.cpu.alcance && pode('investida') ? 'investida' : null;
}
