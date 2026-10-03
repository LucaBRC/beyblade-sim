// claude---(pipeline-estadio)
// Monta o mapa de altura do estádio bb10 a partir de dump-3ds/obj/stadium/bb_1/bb_1.obj.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ACERVO } from './fontes.ts';
import { lerObj } from './malha.ts';
import { codificarUint16, desfocar, rasterizarAlturas } from './estadio.ts';
import type { Malha } from './malha.ts';
import { aneisDaMalha, aplicarPerfil, escolherPerfil } from './perfil-tigela.ts'; // claude---(tigela-spline)
import type { PerfilTigela } from './perfil-tigela.ts';
import type { AlturasGeradas } from '../src/content/formatos-gerados.ts';

export const ORIGEM_BB10 = 'dump-3ds/obj/stadium/bb_1/bb_1.obj';
export const GRADE_BB10 = { n: 451, passo: 1, origem: -225 };
// mesh5 é decalque; mesh7–12 são marcadores
const INCLUIR = ['mesh0', 'mesh1', 'mesh2', 'mesh3', 'mesh4', 'mesh6', 'mesh13'];
const SIGMA_MM = 1.5;
// claude---(tigela-spline) 2 µm (era 10 µm): com 10 µm o gradiente por diferença central carrega ±5e-3 de ruído entre nós,
// e o piso liso ganhava na circunferência um serrilhado maior que o das facetas que ele tira. 96,36 mm / 0,002 = 48 180 < 65 535
export const UNIDADE_MM = 0.002;
// claude---(tigela-spline) a tigela de revolução: disco plano (mesh0) e 5 anéis de 32 vértices (mesh2, mesh4)
const MALHAS_TIGELA = ['mesh2', 'mesh4'];
const MALHA_DISCO = 'mesh0';
const doTipo = (malhas: readonly Malha[], nomes: readonly string[]) => malhas.filter((m) => nomes.includes(m.nome.split('_')[0]!));

/** claude---(tigela-spline) Perfil radial C2 da tigela, ajustado nos vértices dos anéis (pipeline/perfil-tigela.ts). */
export function perfilBb10(todas: readonly Malha[]): PerfilTigela {
  const z0 = aneisDaMalha(doTipo(todas, [MALHA_DISCO]))[0]!.y;
  return escolherPerfil(aneisDaMalha(doTipo(todas, MALHAS_TIGELA)), z0);
}
// claude---(estadio-real) Escala da malha: a do dump, sem fator. O jogo (Beyblade Evolution, 3DS) está em mm reais:
// conferido nas peças do mesmo dump (TR_105 = 10,50 mm, TR_145 = 14,49, TR_T125 = 12,53, erro ≤ 0,06 mm; rodas de 45,8 a
// 48,0 mm; ponta de 16,5 mm), e o bb_1 vem do mesmo jogo. O "34 cm" da Beywiki/Fandom (Beystadium Attack Type) não diz como foi
// medido (parede externa de 357,3 mm? tigela de 330,5 mm, −2,9%? outra?), então não vale um fator: entre um modelo em escala
// real do fabricante e um número de wiki sem método, vale o modelo. Idem a rampa de 21° contra os "~30°" da wiki.
// (Um fator 0,9516, parede → 340 mm, foi testado e descartado: encolhia 5% um estádio que já parecia pequeno.)

export function gerarAlturasBb10(): { dados: AlturasGeradas; bruta: Float64Array; alturas: Float64Array } {
  const todas = lerObj(readFileSync(join(ACERVO, ORIGEM_BB10), 'utf8'));
  const malhas = todas.filter((m) => INCLUIR.includes(m.nome.split('_')[0]!));
  if (malhas.length !== INCLUIR.length) throw new Error(`esperava ${INCLUIR.length} malhas, achei ${malhas.length}`);
  const bruta = rasterizarAlturas(malhas.map((m) => m.triangulos), GRADE_BB10);
  // claude---(tigela-spline) o piso de revolução vira o perfil suave antes do desfoque (o desfoque continua emendando parede e saídas)
  const alturas = desfocar(aplicarPerfil(bruta, GRADE_BB10, perfilBb10(todas)), GRADE_BB10.n, SIGMA_MM / GRADE_BB10.passo);
  const dados: AlturasGeradas = {
    id: 'bb10',
    origem: ORIGEM_BB10,
    n: GRADE_BB10.n,
    passoMm: GRADE_BB10.passo,
    origemMm: GRADE_BB10.origem,
    unidadeMm: UNIDADE_MM,
    sigmaMm: SIGMA_MM,
    malhas: malhas.map((m) => m.nome),
    base64: codificarUint16(alturas, UNIDADE_MM),
  };
  return { dados, bruta, alturas };
}
