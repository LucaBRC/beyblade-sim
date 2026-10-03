// claude---(janela-arcade)
// Os textos da janela arcade num lugar só (o dono revisa os números aqui): nome legível e descrição do hover de cada
// botão do catálogo, e a dica dos botões de ação. Chave sem texto aparece com o nome da chave e "sem descrição ainda".

export interface Texto { readonly nome: string; readonly descricao: string }

export const SEM_DESCRICAO = 'sem descrição ainda';

/** chave do catálogo (a do tuning) → nome e descrição. A ordem daqui é a ordem dos sliders na janela. */
export const TEXTOS: Readonly<Record<string, Texto>> = {
  'arcade.choque.forca': {
    nome: 'Porrada do choque',
    descricao: 'Força máxima que um bey consegue fazer no outro numa batida (em newtons). Mais baixo: a batida fica macia, os beys recuam devagar e quase ninguém voa no primeiro impacto; muito baixo, as rodas chegam a entrar um pouco uma na outra antes de se separar. Mais alto: volta a porrada da física real; no topo da faixa os beys voam como sem o botão. Muda quanto cada batida empurra e, junto, quanto giro ela tira (o atrito da batida acompanha a força).',
  },
  'arcade.giro.ar': {
    nome: 'Giro: resistência do ar',
    descricao: 'Quanto o ar freia o giro. 1 = o ar calibrado pelos tempos reais de giro. 0,5 = metade do freio do ar: os beys de stamina e de defesa giram bem mais tempo (é o ar que mais gasta o giro deles). Muda pouco os de ataque com ponta plana ou de borracha, que perdem giro mais pela ponta. Não mexe no movimento.',
  },
  'arcade.giro.ponta': {
    nome: 'Giro: atrito da ponta no chão',
    descricao: 'Quanto giro a ponta gasta esfregando no estádio. Menor = a ponta gasta menos giro: as pontas largas e de borracha (RF, R2F, LF, WD) duram muito mais. Não muda como a ponta anda: a flor, a velocidade de ataque e a subida na borda continuam iguais.',
  },
  'arcade.giro.pancada': {
    nome: 'Giro: perda por pancada',
    descricao: 'Quanto do giro que um bey perde numa batida ele perde de verdade. 1 = tudo (a física). 0,5 = metade do que a batida tiraria volta. Menor = as batidas drenam menos giro: as partidas duram mais e terminam mais por ring out do que por giro zerado. Não muda o empurrão nem quem recua, e não mexe no giro que um bey rouba do outro.',
  },
  'fisica.lancadorRpm': {
    nome: 'Rpm do lançador',
    descricao: 'Giro máximo no lançamento (o puxão mais forte). Mais rpm: o bey dura mais e as batidas ficam mais fortes, porque a borda gira mais rápido. Este não é salvo pela janela (vale só até recarregar).',
  },
};

/** O texto da chave; sem texto, o próprio nome da chave e "sem descrição ainda". */
export function textoDe(chave: string): Texto {
  return TEXTOS[chave] ?? { nome: chave, descricao: SEM_DESCRICAO };
}

/** Dica (hover) de cada botão de ação. */
export const DICAS_BOTOES = {
  relancar: 'mesmos beys, semente nova',
  repetir: 'a mesma partida de novo, para comparar valores',
  salvar: 'grava os botões arcade em data/tuning/arcade.ts; vira o padrão do jogo',
  fisicaPura: 'desliga a camada arcade (a física calibrada, como nos testes); clique de novo para religar',
} as const;
