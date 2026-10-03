// claude---(arena-lab)
// O estádio de laboratório como o autor escreve em data/estadios/lab-*.ts: tudo paramétrico, com fonte.
// Ângulos em rad (faixaGraus), comprimentos em m. Compila em compilar-lab.ts.
import type { Material } from '../sim/bey-spec.ts';
import type { Valor } from './autoria.ts';
import type { ParMaterial } from './tipos.ts';

/** Perfil radial do piso até o pé da parede. A concordância é a meia largura da curva entre disco e rampa. */
export type PerfilDado =
  | { readonly tipo: 'plano' }
  | { readonly tipo: 'tigela'; readonly inclinacao: Valor; readonly concordancia: Valor }
  | { readonly tipo: 'disco'; readonly raioDisco: Valor; readonly inclinacao: Valor; readonly concordancia: Valor };

/** Entalhe angular de uma crista: a crista some em `largura` em torno de `angulo` e volta em `borda`. */
export interface EntalheDado {
  readonly angulo: Valor;
  readonly largura: Valor;
  readonly borda: Valor;
}

export interface CristaDado {
  readonly raio: Valor;
  readonly altura: Valor;
  /** cosseno: largura da base. degrau: largura do topo plano */
  readonly largura: Valor;
  readonly perfil: { readonly tipo: 'cosseno' } | { readonly tipo: 'degrau'; readonly subida: Valor; readonly descida: Valor };
  readonly entalhes?: readonly EntalheDado[];
}

/** `numero` setores iguais de `largura`, o primeiro centrado em `fase`, os outros a 2π/numero. */
export interface SetoresDado {
  readonly numero: number;
  readonly largura: Valor;
  readonly fase: Valor;
}

export interface ParedeDado {
  /** altura do topo acima do pé (alta o bastante = sem saída por cima) */
  readonly altura: Valor;
  /** inclinação da face de dentro, da horizontal (90° = vertical) */
  readonly inclinacao: Valor;
  /** espessura do topo: a face de fora (o raio de fora da arena) fica a esta distância do alto da face */
  readonly espessura: Valor;
  /** saídas: onde a parede não existe */
  readonly aberturas?: SetoresDado;
  /** blocos mais altos que a parede, de pé sobre ela */
  readonly blocos?: SetoresDado & { readonly altura: Valor };
  readonly contato: Readonly<Record<Material, ParMaterial>>;
}

export interface EstadioLab {
  readonly id: string;
  readonly nome: string;
  /** raio do piso: o pé da parede */
  readonly raioPiso: Valor;
  readonly perfil: PerfilDado;
  readonly cristas?: readonly CristaDado[];
  /** null: sem parede; sai quem passar de raioPiso + margemFora */
  readonly parede: ParedeDado | null;
  /** sem parede: distância além do piso em que o centro do bey conta como fora */
  readonly margemFora?: Valor;
  /** atrito e quique do contorno do bey contra o piso, pelo material do bey */
  readonly contato: Readonly<Record<Material, ParMaterial>>;
}
