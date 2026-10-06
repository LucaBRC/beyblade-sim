// claude---(cpu-esperta)
// A CPU que joga o triângulo (nível 1 fácil, 2 média, 3 difícil; nível 0 é a cpu.ts de sempre): Bloqueio quando o rival entra na Investida
// (fase preparando ou investindo, visível no estado dos Controles), Desvio perto da borda ou com o rival vindo rápido, Investida quando o
// rival está recuperando ou lento. O tempo de reação é o intervalo entre decisões (`cadenciaEsperta`); a chance de erro deixa a decisão sem ação.
// Determinística: os dois sorteios saem a cada decisão (como na cpu.ts) do PRNG semeado da rodada. Só + − × ÷ e raiz (regra 7).
import type { NomeGolpe } from '../sim/comandos.ts';
import { golpeLigado, type FaseInvestida, type Foto, type Lado, type ParamsControles } from './controles-tipos.ts';

type Cpu = ParamsControles['cpu'];
/** 0 = a CPU de sempre; senão 1, 2 ou 3 */
export const nivelDaCpu = (c: Cpu): number => Math.min(3, Math.max(0, Math.round(c.nivel)));

/** O intervalo entre decisões (s): o tempo de reação do nível. */
export function cadenciaEsperta(c: Cpu): number {
  const n = nivelDaCpu(c);
  return n === 1 ? c.reacaoFacil : n === 2 ? c.reacaoMedio : c.reacaoDificil;
}

/** O golpe do `lado` neste tick, ou null. `leitura` e `escolha`: os sorteios (0 a 1) do tick. `fases`: a fase da Investida de cada lado. */
export function decidirEsperta(
  lado: Lado, foto: Foto, barra: number, p: ParamsControles, fases: readonly [FaseInvestida | null, FaseInvestida | null], leitura: number, escolha: number
): NomeGolpe | null {
  const c = p.cpu, n = nivelDaCpu(c);
  const me = foto.corpos[lado], riv = foto.corpos[lado === 0 ? 1 : 0], faseRiv = fases[lado === 0 ? 1 : 0];
  const erro = n === 1 ? c.erroFacil : n === 2 ? c.erroMedio : c.erroDificil;
  if (!me.ativo || !riv.ativo || me.golpe !== null || fases[lado] !== null || leitura < erro) return null;
  const dx = riv.x - me.x, dz = riv.z - me.z, d = Math.sqrt(dx * dx + dz * dz);
  const vel = Math.sqrt(riv.vx * riv.vx + riv.vz * riv.vz);
  const pode = (g: NomeGolpe): boolean => golpeLigado(p, g) && barra >= p[g].custo;
  const perto = d < 2 * c.alcance;
  if ((faseRiv === 'preparando' || faseRiv === 'investindo') && perto) { // o rival entrou na Investida: o contra-golpe do triângulo
    const bloqueia = n === 3 || escolha < c.pBloqueio; // o difícil sempre bloqueia; os outros às vezes desviam
    if (bloqueia && pode('bloqueio')) return 'bloqueio';
    return pode('desvio') ? 'desvio' : pode('bloqueio') ? 'bloqueio' : null;
  }
  const naBorda = Math.sqrt(me.x * me.x + me.z * me.z) > p.desvio.bordaFracao * foto.raioFora;
  // claude---(consertos-pequenos) a barra é o gargalo (a Investida custa 1,0, a barra enche 0,3/s): o Desvio por rival rápido só gasta o que sobra acima de
  // `guarda` Investidas (0, ½, 1)
  const guarda = n === 3 ? 1 : n === 2 ? 0.5 : 0;
  // perto da borda ou rival rápido
  if (n >= 2 && (naBorda || (vel > c.velRapida && perto && barra - p.desvio.custo >= guarda * p.investida.custo)) && pode('desvio')) return 'desvio';
  // claude---(consertos-pequenos) o "lento" cresce com o nível (×1, ×3, ×3): a 0,15 m/s fixos o rival quase nunca contava como lento e o médio/difícil quase
  // não investiam
  const lento = c.velLenta * (n >= 2 ? 3 : 1);
  if (d < c.alcance && (faseRiv === 'recuperando' || vel < lento) && pode('investida')) return 'investida'; // rival exposto ou lento
  if (n === 1 && d < c.alcance && pode('investida')) return 'investida'; // o fácil ataca sem ler o rival
  return null;
}
