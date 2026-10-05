// claude---(pos-rodada)
// A mesa em volta do estádio (src/sim/mesa.ts) a partir de data/fisica.ts (madeira e mesa) e da grade do estádio:
// o tampo fica na base do estádio (a menor altura da grade) e o chão do estádio vale até o nó mais longe acima dela.
import type { Material } from '../sim/bey-spec.ts';
import type { Mesa } from '../sim/arena.ts';
import type { ParContato } from '../sim/materiais.ts';
import { resolver } from './carregar.ts';
import type { Dados } from './carregar.ts';
import { compilarPar } from './compilar-materiais.ts';
import { compilarEstadio } from './compilar-estadio.ts';

/** Chaves do tuning: fisica.mesa.largura|profundidade|queda, fisica.madeira.<material>.atrito|restituicao. Sem os dados: null. */
export function compilarMesa(id: string, dados: Dados): Mesa | null {
  const f = dados.fisica;
  if (!f?.madeira || !f.mesa) return null;
  const g = compilarEstadio(id, dados);
  let base = Infinity;
  for (const h of g.alturas) base = Math.min(base, h);
  let r2 = 0;
  for (let i = 0; i < g.alturas.length; i++) {
    if ((g.alturas[i] as number) <= base) continue;
    const x = g.origem + (i % g.n) * g.passo, z = g.origem + Math.floor(i / g.n) * g.passo;
    r2 = Math.max(r2, x * x + z * z);
  }
  const r = (v: Parameters<typeof resolver>[0], chave: string): number => resolver(v, chave, dados.tuning);
  const madeira = f.madeira;
  const contato = Object.fromEntries((['metal', 'plastico', 'borracha'] as const).map((mat) =>
    [mat, compilarPar(madeira[mat], `fisica.madeira.${mat}`, dados.tuning)])) as Record<Material, ParContato>;
  return {
    altura: base,
    meiaLargura: r(f.mesa.largura, 'fisica.mesa.largura') / 2,
    meiaProfundidade: r(f.mesa.profundidade, 'fisica.mesa.profundidade') / 2,
    alturaChao: base - r(f.mesa.queda, 'fisica.mesa.queda'),
    raioEstadio: Math.sqrt(r2) + g.passo,
    contato,
    ...(f.paradoSegue && resolver(f.paradoSegue, 'fisica.paradoSegue', dados.tuning) > 0.5 ? { paradoSegue: true as const } : {}), // claude---(calibrar-pontas)
  };
}
