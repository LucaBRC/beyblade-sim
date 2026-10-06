// claude---(janela-arcade)
// Os textos da janela arcade num lugar só (o dono revisa os números aqui): nome legível e descrição do hover de cada
// botão do catálogo, e a dica dos botões de ação. Chave sem texto aparece com o nome da chave e "sem descrição ainda".
import { CURTAS, TEXTOS_NOVOS } from './textos-novos.ts'; // claude---(painel-j-limpeza)

export interface Texto { readonly nome: string; readonly descricao: string }


export const SEM_DESCRICAO = 'sem descrição ainda';


/** chave do catálogo (a do tuning) → nome e descrição. A ordem daqui é a ordem dos sliders na janela (as dos grupos novos vêm depois, de textos-novos.ts). */
const TEXTOS_BASE: Readonly<Record<string, Texto>> = {
  'arcade.choque.forca': {
    nome: 'Porrada do choque',
    // claude---(janela-arcade) o teto vale para o par inteiro (os pontos de contato dividem), com a medida de 03-10-2026
    descricao: 'Teto da força entre os dois beys numa batida (em newtons), para o par inteiro: os pontos de contato dividem esse teto a cada passo. Mais baixo: a batida fica macia e quase ninguém voa no primeiro choque; abaixo de 40 N as rodas se atravessam, por isso a faixa começa ali. Mais alto: volta a porrada da física real. Medido em 135 duelos, ring out até 1,5 s depois do 1º choque: 50 N → 13%, 75 N → 20%, 100 N → 36%, 125 N → 46% (sem teto, 67%). O atrito da batida acompanha a força, então muda também quanto giro ela tira.',
  },
  'arcade.giro.ar': {
    nome: 'Giro: resistência do ar',
    descricao: 'Quanto o ar freia o giro. 1 = o ar calibrado pelos tempos reais de giro. 0,5 = metade do freio do ar: os beys de stamina e de defesa giram bem mais tempo (é o ar que mais gasta o giro deles). Muda pouco os de ataque com ponta plana ou de borracha, que perdem giro mais pela ponta. Não mexe no movimento.',
  },
  'arcade.giro.ponta': {
    nome: 'Giro: atrito da ponta no chão',
    // claude---(janela-arcade) o número é a fração da perda que fica, como em data/arcade.ts
    descricao: 'Do giro que o atrito da ponta com o estádio tira a cada instante, a fração que se perde de verdade. 1 = a física (perde tudo); 0,6 = só 60% dessa perda fica. Menor = a ponta gasta menos giro: as pontas largas e de borracha (RF, R2F, LF, WD) duram muito mais (Galaxy R2F sozinho para aos 19 s; com 0,2, ainda gira 273 rad/s aos 20 s). Não muda como a ponta anda: a flor, a velocidade de ataque e a subida na borda continuam iguais.',
  },
  'arcade.giro.pancada': {
    nome: 'Giro: perda por pancada',
    descricao: 'Quanto do giro que um bey perde numa batida ele perde de verdade. 1 = tudo (a física). 0,5 = metade do que a batida tiraria volta. Menor = as batidas drenam menos giro: as partidas duram mais e terminam mais por ring out do que por giro zerado. Não muda o empurrão nem quem recua, e não mexe no giro que um bey rouba do outro.',
  },
  // claude---(arcade-feel) os três botões da sensação de giro, com a medida de 03-10-2026
  'arcade.jogo.velocidade': {
    nome: 'Velocidade do jogo',
    descricao: 'Segundos de batalha por segundo na tela. 1 = tempo real; 1,25 = tudo 25% mais rápido, por igual (movimento, giro e batidas). Não muda a física, só o ritmo da tela; o replay roda sempre em 1.',
  },
  'arcade.estabilidade.firmeza': {
    nome: 'Firmeza (bey em pé)',
    descricao: 'Quão rápido o bey endireita depois do lançamento, enquanto gira alto (some com o giro: no fim ele bamboleia como antes). 0 = a física: os 10° do lançamento ficam quase a batalha inteira. 0,5: 6° em 1 s. 1,5: 2° em 1 s. O preço: em pé, o bey não desenha a flor e a batalha para; com 1 ou mais os dois estacionam no centro.',
  },
  'arcade.estabilidade.amortecimento': { // claude---(firmeza-eixo)
    nome: 'Sem cambaleio (eixo firme)',
    descricao: 'Quão rápido o eixo do bey acompanha o giro. Tira o cambaleio rápido da ponta plana (o eixo rodando em volta do giro, ~135 vezes por segundo). 0 = a física: os Pegasus cambaleiam 3–4°. 30: 0,3°. 100: 0,1°. Não muda o giro nem a inclinação média; a energia só cai.',
  },
  // claude---(cambaleio-folga) toggle em teste (04-10-2026)
  'arcade.estabilidade.folga': {
    nome: 'EM TESTE · Folga do "sem cambaleio" (°)',
    descricao: 'Zona morta do eixo firme: abaixo deste ângulo de cambaleio ele não age; acima, corrige só o excesso. 0 = como hoje (apaga todo balanço, os beys ficam "duros"). 1° = tira o cambaleio grande (3–4° dos Pegasus) e deixa o balanço natural. Só vale com "Sem cambaleio" acima de 0.',
  },
  // claude---(atributos-tipo) toggle em teste (04-10-2026)
  'arcade.atributos.formulaTipo': {
    nome: 'EM TESTE · Atributos pelo tipo (0 = hoje, 1 = novo)',
    descricao: 'Liga a fórmula nova de ATK/DEF/STA: a base vem do tipo oficial (ataque 1,30 de ATK, defesa 1,30 de DEF, stamina 1,30 de STA, equilíbrio 1,05 em tudo) e as peças variam ±0,20 em volta dela. 0 = a fórmula de hoje. Vale a partir da próxima rodada; a seleção mostra os números.',
  },
  'arcade.ponta.tracao': {
    nome: 'Tração da ponta',
    descricao: 'Quanto a ponta agarra o chão para andar. 1 = a física. Medido: mais tração não acelerou nenhum bey (em pé, girando rápido, a ponta agarrando mais freia mais) e custa giro (Storm aos 10 s: 282 → 184 rad/s com 2).',
  },
  'fisica.lancadorRpm': {
    nome: 'Rpm do lançador',
    descricao: 'Giro máximo no lançamento (o puxão mais forte). Mais rpm: o bey dura mais e as batidas ficam mais fortes, porque a borda gira mais rápido. Este não é salvo pela janela (vale só até recarregar).',
  },
};

/** claude---(painel-j-limpeza) o texto completo é o do hover; os grupos novos (textos-novos.ts) entram depois dos primeiros */
export const TEXTOS: Readonly<Record<string, Texto>> = { ...TEXTOS_BASE, ...TEXTOS_NOVOS };

/** claude---(painel-j-limpeza) a linha curta que a janela mostra sob o nome (uma ou duas frases); sem ela, a descrição inteira */
export const curtaDe = (chave: string): string => CURTAS[chave] ?? textoDe(chave).descricao;

/** O texto da chave; sem texto, o próprio nome da chave e "sem descrição ainda". */
export function textoDe(chave: string): Texto {
  return TEXTOS[chave] ?? { nome: chave, descricao: SEM_DESCRICAO };
}

/** Dica (hover) de cada botão de ação. */
export const DICAS_BOTOES = {
  relancar: 'mesmos beys, semente nova',
  repetir: 'a mesma partida de novo, para comparar valores',
  salvar: 'grava tudo o que você mexeu aqui (golpes e CPU inclusive) e vira o padrão do jogo; no app fica em D:/beyblade/app/dados, no dev em data/tuning/. Com o Realista custom ativo, grava só nele (não muda o padrão do jogo)', // claude---(realista-custom)
  // claude---(configs-livres)
  salvarPerfil: 'guarda os valores de agora no perfil ativo (o preset da tecla B); no app fica em D:/beyblade/app/dados, no navegador no localStorage. Ao voltar a este preset, eles voltam. Não muda o padrão do jogo',
  padraoPerfil: 'apaga o que foi salvo no perfil ativo e volta aos valores de fábrica dele (pede confirmação); não muda o padrão do jogo',
  restaurarCustom: 'apaga o que você salvou no Realista custom e volta aos valores do Realista (pede confirmação)', // claude---(realista-custom)
  'realista-custom': 'o Realista com o que você salvar: começa idêntico a ele; mexa nos sliders e aperte Salvar para guardar só aqui (o Arcade, o Realista e o padrão do jogo não mudam). Restaurar padrão apaga o salvo', // claude---(realista-custom) // claude---(salvar-j)
  // claude---(preset-realista) o seletor de 3 presets (tecla B na batalha alterna Arcade ↔ Realista)
  arcade: 'o modo Arcade de hoje: os sliders desta janela, com dano, atração, HP e atributos',
  realista: 'o arcade de antes do modo Arcade (commit f80447b): choque 75 N, giro 0,6, sem firmeza, sem dano, atração nem HP. Os sliders partem destes valores e valem por cima deles (data/presets-arcade.ts); os grupos que ele não tem ficam travados',
  pura: 'desliga a camada arcade (a física calibrada, como nos testes)',
} as const;
