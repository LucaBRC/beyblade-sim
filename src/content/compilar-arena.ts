// claude---(content-compilar-arena)
// A Arena do sim (src/sim/arena.ts): o raio de fora vem do dado; as saídas são medidas no mapa de altura.
import type { Arena, Saida } from '../sim/arena.ts';
import type { Dados } from './carregar.ts';
import { resolver } from './carregar.ts';
import type { Material } from '../sim/bey-spec.ts';
import type { ParContato } from '../sim/materiais.ts';
import { compilarEstadio } from './compilar-estadio.ts';

/** Raio do anel onde se medem as saídas, mm (BB-10; vale para a grade sem a escala). */
const RAIO_ANEL_MM = 172;
/** Amostras do anel: 0,5° cada. */
const AMOSTRAS_ANEL = 720;
/** Saída = onde a altura do anel fica abaixo desta fração da altura da parede (o máximo do anel). */
const FRACAO_DA_PAREDE = 0.5;

/**
 * Saídas = setores contíguos (com a volta em 2π) do anel de r = 172 mm onde a altura fica abaixo da
 * metade da parede. `angulo` é o centro e `largura` a extensão, em rad; ângulo de +x para +z, em [0, 2π).
 * O anel acompanha a escala do estádio, como o resto da grade. `raioFora` e o material vêm do dado
 * (`raioFora` em medida real, sem a escala).
 */
export function compilarArena(id: string, dados: Dados): Arena {
  const grade = compilarEstadio(id, dados);
  const estadio = dados.estadios.get(id)!; // compilarEstadio já garantiu
  const raio = (RAIO_ANEL_MM / 1000) * estadio.escala.si;
  const { n, passo, origem, alturas } = grade;

  const altura = (x: number, z: number): number => {
    const u = (x - origem) / passo, w = (z - origem) / passo;
    if (!(u >= 0 && w >= 0 && u <= n - 1 && w <= n - 1)) {
      throw new Error(`estádio '${id}': o anel de medição (r = ${(raio * 1000).toFixed(0)} mm) sai da grade`);
    }
    const ix = Math.min(n - 2, Math.floor(u)), iz = Math.min(n - 2, Math.floor(w));
    const fx = u - ix, fz = w - iz;
    const a = (i: number, j: number) => alturas[(iz + j) * n + ix + i] as number;
    return (a(0, 0) * (1 - fx) + a(1, 0) * fx) * (1 - fz) + (a(0, 1) * (1 - fx) + a(1, 1) * fx) * fz;
  };

  const passoAngulo = (2 * Math.PI) / AMOSTRAS_ANEL;
  const anel = Array.from({ length: AMOSTRAS_ANEL }, (_, k) => altura(raio * Math.cos(k * passoAngulo), raio * Math.sin(k * passoAngulo)));
  const limite = Math.max(...anel) * FRACAO_DA_PAREDE;
  const baixa = anel.map((h) => h < limite);

  // começa a varrer num ponto alto, para nenhum setor ser cortado na costura do índice 0
  const inicio = baixa.indexOf(false);
  const saidas: Saida[] = [];
  if (inicio >= 0) {
    for (let i = 0; i < AMOSTRAS_ANEL; ) {
      if (!baixa[(inicio + i) % AMOSTRAS_ANEL]) { i++; continue; }
      let m = 0;
      while (i + m < AMOSTRAS_ANEL && baixa[(inicio + i + m) % AMOSTRAS_ANEL]) m++;
      const centro = ((inicio + i + (m - 1) / 2) % AMOSTRAS_ANEL) * passoAngulo;
      saidas.push({ angulo: centro, largura: m * passoAngulo });
      i += m;
    }
  }
  saidas.sort((a, b) => a.angulo - b.angulo);
  // claude---(arena-contato) chave do tuning: estadios.<id>.contato.<material>.atrito|restituicao
  const contato = Object.fromEntries((['metal', 'plastico', 'borracha'] as const).map((mat) => {
    const par = estadio.contato[mat];
    const chave = `estadios.${id}.contato.${mat}`;
    return [mat, { atrito: resolver(par.atrito, `${chave}.atrito`, dados.tuning), restituicao: resolver(par.restituicao, `${chave}.restituicao`, dados.tuning) }];
  })) as Record<Material, ParContato>;
  return { raioFora: estadio.raioFora.si, saidas, contato };
}
