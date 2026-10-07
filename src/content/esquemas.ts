// claude---(content-esquemas)
// Esquemas zod dos dados. Cada um é amarrado ao tipo: o tsc acusa divergência.
import { z } from 'zod';
import { TIPOS_FONTE } from './autoria.ts';
import type { Faixa, Fonte, Medida, Valor } from './autoria.ts';
import type { ChavePar } from '../sim/materiais.ts'; // claude---(content-1b)
import { esquemasMacio } from './esquema-macio.ts'; // claude---(f2b-ligar)
import { esquemaRestituicao } from './esquema-restituicao.ts'; // claude---(restituicao-rapier)
import { esquemaPonta } from './esquema-ponta.ts'; // claude---(sistema-4d)
import { esquemaModos } from './esquema-modos.ts'; // claude---(sistema-4d)
// claude---(janela-arcade)
import {
  TIPOS_BEY, type Bey, type ClearWheel, type Estadio, type Face, type Fisica, type MetalWheel, type ParMaterial, type Regras, type Tip, type Track
} from './tipos.ts';

const texto = z.string().min(1);

export const esquemaFonte: z.ZodType<Fonte> = z.strictObject({
  tipo: z.enum(TIPOS_FONTE),
  ref: texto,
  nota: z.string().optional(),
});

export const esquemaMedida: z.ZodType<Medida> = z
  .strictObject({ si: z.number(), fonte: esquemaFonte })
  .refine((m) => m.fonte.tipo !== 'estimativa' && m.fonte.tipo !== 'design', { // claude---(arcade)
    message: 'valor estimado ou de jogo precisa ser faixa(min, max)',
    path: ['fonte', 'tipo'],
  });

export const esquemaFaixa: z.ZodType<Faixa> = z
  .strictObject({ min: z.number(), max: z.number(), fonte: esquemaFonte })
  .refine((f) => f.min <= f.max, { message: 'min deve ser menor ou igual a max', path: ['max'] });

// Escolhe Medida ou Faixa pelas chaves e repassa os erros do esquema escolhido.
// (z.union perderia o caminho do campo e devolveria só "Invalid input".)
export const esquemaValor: z.ZodType<Valor> = z.unknown().transform((x, ctx) => {
  const ehFaixa = typeof x === 'object' && x !== null && ('min' in x || 'max' in x);
  const r = (ehFaixa ? esquemaFaixa : esquemaMedida).safeParse(x);
  if (r.success) return r.data;
  for (const erro of r.error.issues) ctx.addIssue({ ...erro });
  return z.NEVER;
});

const medidaPositiva = (nome: string) =>
  esquemaMedida.refine((m) => m.si > 0, { message: `${nome} deve ser > 0`, path: ['si'] });

const pecaBase = {
  id: texto,
  nome: texto,
  massa: medidaPositiva('massa'),
  geometria: texto,
  modelo: z.string().optional(),
};

export const esquemaTip: z.ZodType<Tip> = esquemaPonta(pecaBase, esquemaValor, medidaPositiva); // claude---(sistema-4d) esquema-ponta.ts
// claude---(modos-motor) `faixaDeAltura`: até onde o track vai quando muda de altura; a de fábrica (`altura`) tem de estar dentro
const faixaDeAltura = z.strictObject({ de: medidaPositiva('de'), ate: medidaPositiva('ate') });
export const esquemaTrack: z.ZodType<Track> = z.strictObject({ ...pecaBase, altura: medidaPositiva('altura'), faixaDeAltura: faixaDeAltura.optional() })
  .refine((t) => !t.faixaDeAltura || (t.faixaDeAltura.de.si <= t.altura.si && t.altura.si <= t.faixaDeAltura.ate.si), {
    message: 'a faixa de altura tem de conter a altura de fábrica', path: ['faixaDeAltura'],
  });
const pecaComMaterial = { ...pecaBase, material: z.enum(['metal', 'plastico', 'borracha']).optional() }; // claude---(material-peca)
// claude---(oficina-soltas) claude---(juntar-6)
export const esquemaMetalWheel: z.ZodType<MetalWheel> = z.strictObject({ ...pecaComMaterial, giro: z.enum(['direita', 'esquerda']).optional() });
export const esquemaClearWheel: z.ZodType<ClearWheel> = z.strictObject(pecaComMaterial);
export const esquemaFace: z.ZodType<Face> = z.strictObject(pecaBase);

export const esquemaBey: z.ZodType<Bey> = z.strictObject({
  id: texto,
  nome: texto,
  sentido: z.enum(['direita', 'esquerda']), tipo: z.enum(TIPOS_BEY), fonteTipo: esquemaFonte, // claude---(janela-arcade)
  // claude---(sistema-4d) sem track: fundo 4D
  pecas: z.strictObject({ face: texto, clearWheel: texto, metalWheel: texto, track: texto.optional(), tip: texto }),
  alturaDaRoda: esquemaValor,
  clearWheelSobARoda: esquemaValor.optional(), // claude---(integra-stl)
  trackSobARoda: esquemaValor.optional(), faceSobARoda: esquemaValor.optional(), // claude---(integra-assets)
  modos: esquemaModos(esquemaValor), // claude---(sistema-4d) esquema-modos.ts
});

const restituicaoDePar = esquemaRestituicao(esquemaValor); // claude---(restituicao-rapier) teto de 0,9 em todo lugar com restituição
// claude---(content-1b) claude---(restituicao-velocidade) claude---(restituicao-rapier)
const esquemaParMaterial: z.ZodType<ParMaterial> = z.strictObject({ atrito: esquemaValor, restituicao: restituicaoDePar, escoamento: esquemaValor.optional() });

export const esquemaEstadio: z.ZodType<Estadio> = z.strictObject({
  id: texto,
  nome: texto,
  alturas: texto,
  escala: medidaPositiva('escala'),
  escalaAltura: medidaPositiva('escalaAltura').optional(), // claude---(estadios-ajuste)
  margemFora: esquemaFaixa, // claude---(estadio-real)
  // claude---(crista-ressalto)
  crista: z.strictObject({ raio: medidaPositiva('raio'), altura: esquemaFaixa, flancoDentro: esquemaFaixa, flancoFora: esquemaFaixa }).optional(),
  bacia: z.strictObject({ raioDisco: medidaPositiva('raioDisco'), raio: esquemaFaixa, profundidade: esquemaFaixa }).optional(), // claude---(bacia-bb10)
  soleira: esquemaFaixa.optional(), // claude---(soleira-ajuste) só com `soleira` no mapa gerado (src/content/soleira.ts)
  // claude---(arena-contato)
  contato: z.strictObject({ metal: esquemaParMaterial, plastico: esquemaParMaterial, borracha: esquemaParMaterial }),
});

// claude---(content-1b)
const CHAVES_PAR: readonly ChavePar[] = [
  'metal-metal', 'metal-plastico', 'metal-borracha', 'plastico-plastico', 'plastico-borracha', 'borracha-borracha',
];

export const esquemaFisica: z.ZodType<Fisica> = z.strictObject({
  // claude---(f6-baixos) claude---(ar-geometrico) claude---(wd-crista) claude---(calibrar-pontas) claude---(f3-normal)
  arFormato: esquemaValor, contatoBolaExato: esquemaValor.optional(), choqueSemQuiqueEspeculativo: esquemaValor.optional(),
  pontaCsComposta: esquemaValor.optional(), // claude---(ray-striker)
  choqueFechamentoGeometrico: esquemaValor.optional(), correcaoChaoMaxima: esquemaValor.optional(), normalGradienteExato: esquemaValor.optional(),
  arSoNoEixo: esquemaValor.optional(), choqueNormalLimitada: esquemaValor.optional(), choqueTangenteMax: esquemaValor.optional(),
  choqueNormalPorForca: esquemaValor.optional(), choqueQuiqueGeometrico: esquemaValor.optional(), choqueVelocidadeForte: esquemaValor.optional(),
  cristaSegura: esquemaValor.optional(), cristaSeguraVelocidade: esquemaValor.optional(), paradoSegue: esquemaValor.optional(),
  restituicao: restituicaoDePar, // claude---(restituicao-rapier) ponta × estádio
  lancadorRpm: esquemaValor, // claude---(ponta-johnson) sem anguloTransicaoFlat (aposentado)
  // claude---(content-1b)
  materiais: z.strictObject(Object.fromEntries(CHAVES_PAR.map((c) => [c, esquemaParMaterial])) as Record<ChavePar, z.ZodType<ParMaterial>>),
  ...esquemasMacio(esquemaValor), // claude---(f2b-ligar) elasticidade e contatoMacio, opcionais
  madeira: z.strictObject({ metal: esquemaParMaterial, plastico: esquemaParMaterial, borracha: esquemaParMaterial }).optional(), // claude---(pos-rodada)
  mesa: z.strictObject({ largura: esquemaValor, profundidade: esquemaValor, queda: esquemaValor }).optional(),
});

// claude---(content-1b) pontos inteiros >= 0 (para vencer, >= 1)
export const esquemaRegras: z.ZodType<Regras> = z.strictObject({
  pontosRingOut: z.number().int().nonnegative(),
  pontosSleepOut: z.number().int().nonnegative(),
  pontosParaVencer: z.number().int().positive(),
});

export const esquemaTuning = z.record(z.string(), z.number());

// claude---(vfx) limiares dos níveis de impacto do VFX (data/vfx/impactos.ts). A fonte é uma só, no arquivo.
const limiaresVfx = z.strictObject({
  leve: z.number().positive(), medio: z.number().positive(), forte: z.number().positive(), fortissimo: z.number().positive(),
}).refine(
  (l) => l.leve < l.medio && l.medio < l.forte && l.forte < l.fortissimo, { message: 'os limiares precisam crescer: leve < medio < forte < fortissimo' }
);
export const esquemaVfxImpactos = z.strictObject({
  fonte: esquemaFonte,
  /** impulso normal do choque bey × bey, N·s */
  impulsoBeyBey: limiaresVfx,
  /** força de contato roda × estádio, N */
  forcaEstadio: limiaresVfx,
  /** deslizamento mínimo da ponta para levantar poeira, m/s */
  deslizamentoMinimoMs: z.number().positive(),
});
export type VfxImpactos = z.infer<typeof esquemaVfxImpactos>;

export { esquemaGeometria, esquemaContorno, esquemaAlturas } from './esquemas-gerados.ts'; // claude---(a1-colunas)
