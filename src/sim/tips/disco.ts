// claude---(sim-pontas)
// Ponta plana: disco de raio a no fundo da ponta, perpendicular ao eixo (F, RF, LF).
// Em pé sobre o chão, apoia o disco inteiro: o ponto é o centro e o atrito de giro é o do disco
// cheio, (2/3)·a. Inclinado, o apoio vai para a borda do lado mais baixo e o atrito de giro cai para o
// raioGiro de borda. É a borda fora do eixo que, com o giro, empurra o bey e gera a trajetória em flor.
// claude---(ponta-johnson) A transição é a da punção plana circular inclinada sobre um semi-espaço elástico
// (Johnson 1985, Contact Mechanics, cap. 5): M = k·θ, k = (4/3)·E*·a³ (do content), e o centro de pressão é
// e = M/N = k·s/N, exato até a face descolar em e = a/3 (θt = N/(4·E*·a²)). Depois, o linear com teto em e = a é uma
// APROXIMAÇÃO: a lei do contato parcial da punção circular não foi conferida numa fonte. Plástico duro: e chega a a
// com s ~ 2e-5; borracha (RF): com s ~ 4e-3. N = m·g: determinístico, a média da normal num pião que não sobe nem
// desce; o impulso de cada tick oscila no solver e prenderia a geometria do apoio ao laço de impulsos.
// claude---(disco-chao) O fundo vem do chão de verdade (disco-fundo.ts: face e borda contra o mapa de
// alturas), não do plano tangente no centro. A inclinação que decide o apoio é a "falta de apoio",
// s = (d_máx − d_centro)/a: no plano, d_centro = d_máx − a·sen(θ), então s = sen(θ) como antes; numa crista
// ou num vinco, é o quanto o centro fica acima do ponto tocado. A normal é a do chão no ponto tocado.

import { v, add, sub, scale, dot, len, cross } from '../../core/vec3.ts';
import type { TipModel } from './tipo.ts';
import type { PontaSpec } from '../bey-spec.ts'; // claude---(ponta-johnson)
import { eixo } from '../corpo.ts';
import { GIRO_PURO } from '../contensou.ts';
import { fundoDoDisco } from './disco-fundo.ts';
import { amostrarChao } from '../chao.ts';
import type { AmostraChao } from '../chao.ts';

/** O mesmo GRAVIDADE de mundo.ts (teste em ponta-johnson.test.ts): importá-lo criaria o 1º ciclo mundo/tips. */ // claude---(ponta-johnson)
export const GRAVIDADE_PESO = 9.81;

/** e/a = min(1, k·s/(m·g·a)): fração do caminho do centro ao ponto tocado. s: seno da inclinação ou falta de apoio. */ // claude---(ponta-johnson)
export const fracaoCentroPressao = (ponta: PontaSpec, massa: number, s: number): number =>
  Math.min(1, (ponta.rigidezInclinacao * s) / (massa * GRAVIDADE_PESO * ponta.raio));

/** rascunho das consultas ao chão (altura e normal numa consulta só, sem alocar) */ // claude---(disco-chao)
const AM: AmostraChao = { altura: 0, nx: 0, ny: 1, nz: 0 };

export const disco: TipModel = {
  contato(c, chao, ponta = c.spec.ponta) { // claude---(sistema-4d) a ponta ativa
    const { raio: a, raioGiro } = ponta;
    const u = eixo(c);
    const centro = sub(c.p, scale(u, c.spec.l));
    amostrarChao(chao, centro.x, centro.z, AM); // claude---(disco-chao)
    const n = v(AM.nx, AM.ny, AM.nz);
    const lateral = sub(n, scale(u, dot(n, u)));
    const s = len(lateral); // seno da inclinação do eixo em relação à normal
    const paraBorda = s > 1e-12 ? scale(lateral, -a / s) : scale(lateral, 0);
    // claude---(disco-chao) a borda baixa pela normal do centro é só o primeiro candidato (o exato no plano)
    const p0 = add(centro, paraBorda);
    const f = fundoDoDisco(chao, centro.x, centro.y, centro.z, u.x, u.y, u.z, a, p0.x, p0.y, p0.z);
    const profundidade = f.profundidade;
    if (profundidade <= 0) return null;
    const fundo = v(f.x, f.y, f.z);
    // claude---(ponta-johnson) t = e/a, e = min(a, k·s/(m·g)), s = (d_máx − d_centro)/a (no plano, o seno da inclinação)
    const t = fracaoCentroPressao(ponta, c.spec.massa, (profundidade - f.centro) / a);
    // claude---(disco-chao) normal do chão no ponto tocado, sem a parte na tangente do giro ali (como na
    // roda: senão o giro do disco, ~1000 rad/s × 2,8 mm, entra na velocidade normal e vira um coice falso)
    const raio = sub(fundo, centro);
    const tangente = cross(u, raio);
    const tt = dot(tangente, tangente);
    amostrarChao(chao, fundo.x, fundo.z, AM); // claude---(disco-chao)
    let normal = v(AM.nx, AM.ny, AM.nz);
    if (tt > 1e-24) {
      const semTangente = sub(normal, scale(tangente, dot(normal, tangente) / tt));
      // claude---(disco-chao) guarda: normal do chão (quase) toda na tangente do giro, a projeção fica sem direção
      // (o quadrado do resto some e dava 0/0); aí vale a normal do chão crua. Só em chão degenerado: no BB-10 a
      // parte removida é de poucos graus, |resto|² ≈ 1
      const l2 = dot(semTangente, semTangente);
      if (l2 > 1e-12) normal = scale(semTangente, 1 / Math.sqrt(l2));
    }
    // claude---(contensou) pressão uniforme; na borda, o contato equivalente tem a = raioGiro/(2/3)
    // claude---(ponta-johnson) contínuo em e/a: de a (face cheia, raioGiro (2/3)·a) ao de borda, sem degrau
    const raioContato = a * (1 - t) + (raioGiro / GIRO_PURO.uniforme) * t;
    return {
      ponto: add(centro, scale(raio, t)), // claude---(disco-chao) do centro (em pé) ao ponto tocado (na borda); claude---(ponta-johnson) em e/a
      tocado: fundo, // claude---(crista-normal) onde a normal sai do chão (o fato o mostra; o solver não lê)
      normal,
      profundidade,
      raioGiro: GIRO_PURO.uniforme * raioContato,
      raioContato,
      pressao: 'uniforme',
    };
  },
};
