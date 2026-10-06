// claude---(content-compilar-arena)
// A Arena do sim (src/sim/arena.ts): o raio de fora e as saídas são medidos no mapa de altura.
import type { Arena, CristaSegura, Saida } from '../sim/arena.ts'; // claude---(calibrar-pontas) CristaSegura
import { resolver } from './carregar.ts';
import type { Dados } from './carregar.ts';
import { compilarPar, comMacio } from './compilar-materiais.ts'; // claude---(f2b-ligar) comMacio
import type { Material } from '../sim/bey-spec.ts';
import type { ParContato } from '../sim/materiais.ts';
import { compilarEstadio } from './compilar-estadio.ts';
import { senCos } from '../core/trig/index.ts'; // claude---(troca-trig) trig própria
import { FRACAO_DA_PAREDE, alturaNaGrade, medirParede } from './medir-parede.ts'; // claude---(estadio-real)

/** Amostras do anel: 0,5° cada. */
const AMOSTRAS_ANEL = 720;

/**
 * Saídas = setores contíguos (com a volta em 2π) do anel de medição onde a altura fica abaixo da
 * metade da parede. O anel é o meio da parede medida no mapa (`medirParede`), então acompanha a escala
 * do estádio sem raio fixo. `angulo` é o centro e `largura` a extensão, em rad; ângulo de +x para +z,
 * em [0, 2π). `raioFora` = face de fora da parede medida + a margem do dado (`margemFora`, com a escala).
 */
// claude---(hash-mesa-fila)
/** `opcoes.cristaSegura`: só a batalha pede (regra de jogo); bancada, calibração, fidelidade e replays compilam sem, mesmo com o tuning ligado. */
export function compilarArena(id: string, dados: Dados, opcoes: { readonly cristaSegura?: boolean } = {}): Arena {
  const grade = compilarEstadio(id, dados);
  const estadio = dados.estadios.get(id)!; // compilarEstadio já garantiu
  const parede = medirParede(grade); // claude---(estadio-real)
  const raio = parede.anel;
  const altura = (x: number, z: number): number => alturaNaGrade(grade, x, z);

  const passoAngulo = (2 * Math.PI) / AMOSTRAS_ANEL;
  const anel = Array.from({ length: AMOSTRAS_ANEL }, (_, k) => {
    const sc = senCos(k * passoAngulo); // claude---(troca-trig)
    return altura(raio * sc.cos, raio * sc.sen);
  });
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
    // claude---(f2b-ligar) o estádio é plástico (ABS): a borracha do contorno contra ele é par macio
    return [mat, comMacio(compilarPar(estadio.contato[mat], `estadios.${id}.contato.${mat}`, dados.tuning), mat, 'plastico', dados)];
  })) as Record<Material, ParContato>;
  // claude---(estadio-real) margem em mm reais, que cresce com a escala como o resto da grade
  const margem = resolver(estadio.margemFora, `estadios.${id}.margemFora`, dados.tuning) * estadio.escala.si;
  // claude---(calibrar-pontas) claude---(hash-mesa-fila)
  return { raioFora: parede.externo + margem, saidas, contato, ...cristaSegura(id, dados, opcoes.cristaSegura === true) };
}

// claude---(calibrar-pontas) a crista que segura (src/regras/crista-segura.ts): as chaves resolvem sempre (o catálogo vê o uso);
// o campo só entra com o toggle ligado e num estádio com crista. Faixa que freia = a subida de dentro da crista
function cristaSegura(id: string, dados: Dados, pedida: boolean): { cristaSegura?: CristaSegura } {
  const f = dados.fisica, c = dados.estadios.get(id)!.crista;
  if (!f?.cristaSegura || !f.cristaSeguraVelocidade) return {};
  const ligado = resolver(f.cristaSegura, 'fisica.cristaSegura', dados.tuning) > 0.5;
  const vPassa = resolver(f.cristaSeguraVelocidade, 'fisica.cristaSeguraVelocidade', dados.tuning);
  if (!pedida || !ligado || !c) return {}; // claude---(hash-mesa-fila) as chaves resolvem sempre; o campo só entra pedido pela batalha
  const k = dados.estadios.get(id)!.escala.si;
  return { cristaSegura: { raio: c.raio.si * k, largura: resolver(c.flancoDentro, `estadios.${id}.crista.flancoDentro`, dados.tuning) * k, vPassa } };
}
