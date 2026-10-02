// claude---(content-compilar-materiais)
// Tabela de contato por par de materiais: resolve cada faixa de data/fisica.ts (com o tuning).
import type { ChavePar, DescricaoMacia, ParContato, TabelaMateriais } from '../sim/materiais.ts';
import type { Material } from '../sim/bey-spec.ts'; // claude---(f2b-ligar)
import { zetaDaRestituicao } from './zeta-restituicao.ts';
import type { ParMaterial } from './tipos.ts';
import { resolver } from './carregar.ts';
import type { Dados } from './carregar.ts';

// claude---(restituicao-velocidade) usado também pelo contato do estádio (compilar-arena)
/** Resolve um par de dado: atrito, restituição e, se houver, escoamento (chave `<base>.<campo>`). */
export function compilarPar(p: ParMaterial, base: string, tuning: Record<string, number>): ParContato {
  const par = { atrito: resolver(p.atrito, `${base}.atrito`, tuning), restituicao: resolver(p.restituicao, `${base}.restituicao`, tuning) };
  return p.escoamento === undefined ? par : { ...par, escoamento: resolver(p.escoamento, `${base}.escoamento`, tuning) };
}

/** Chave do tuning: fisica.materiais.<par>.atrito | fisica.materiais.<par>.restituicao. */
export function compilarMateriais(dados: Dados): TabelaMateriais {
  const fisica = dados.fisica;
  if (!fisica) throw new Error('data/fisica.ts ausente ou inválido (ver Dados.erros)');
  const chaves = Object.keys(fisica.materiais) as ChavePar[];
  const tabela = Object.fromEntries(chaves.map((par) => {
    const [a, b] = par.split('-') as [Material, Material];
    return [par, comMacio(compilarPar(fisica.materiais[par], `fisica.materiais.${par}`, dados.tuning), a, b, dados)]; // claude---(f2b-ligar)
  }));
  return tabela as TabelaMateriais;
}

// claude---(f2b-ligar) contato macio: só borracha × plástico (ABS) e borracha × metal (zamak); os outros pares, rígidos
/**
 * A descrição elástica do par (E*, raio, massa e velocidade do choque de referência), ou undefined se o par é
 * rígido ou se data/fisica.ts não traz a elasticidade. Chaves do tuning: fisica.elasticidade.<material>.E|nu e
 * fisica.contatoMacio.<campo>. E* = 1/((1 − ν₁²)/E₁ + (1 − ν₂²)/E₂) (Johnson 1985, §4.2).
 */
export function descricaoMacia(a: Material, b: Material, dados: Dados): Omit<DescricaoMacia, 'zeta'> | undefined {
  const outro = a === 'borracha' ? b : b === 'borracha' ? a : null;
  const el = dados.fisica?.elasticidade, cm = dados.fisica?.contatoMacio;
  if (!el || !cm || (outro !== 'plastico' && outro !== 'metal')) return undefined;
  const r = (v: Parameters<typeof resolver>[0], chave: string) => resolver(v, chave, dados.tuning);
  const lado = (m: Material) => {
    const nu = r(el[m].nu, `fisica.elasticidade.${m}.nu`);
    return (1 - nu * nu) / r(el[m].E, `fisica.elasticidade.${m}.E`);
  };
  return {
    moduloEfetivo: 1 / (lado('borracha') + lado(outro)),
    raio: r(cm.raioBorracha, 'fisica.contatoMacio.raioBorracha'),
    massa: r(cm.massaReferencia, 'fisica.contatoMacio.massaReferencia'),
    velocidade: r(cm.vReferencia, 'fisica.contatoMacio.vReferencia'),
  };
}

/** O par com a descrição macia, se o par for macio; o ζ sai da restituição do par já resolvida (com o tuning). */
export function comMacio(par: ParContato, a: Material, b: Material, dados: Dados): ParContato {
  const macio = descricaoMacia(a, b, dados);
  return macio ? { ...par, macio: { ...macio, zeta: zetaDaRestituicao(par.restituicao) } } : par;
}
