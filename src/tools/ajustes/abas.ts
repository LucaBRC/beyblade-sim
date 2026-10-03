// claude---(ajustes)
// As abas da janela de ajustes, pelo que o dono pensa (não pelo arquivo), e em qual aba cai cada chave do catálogo. Puro.
// Efeitos, Som, Câmera e Lançamento são da etapa 2: as constantes ainda moram no código (inventário, lacuna 2). Elas
// aparecem esmaecidas, com o aviso e só os atalhos de tecla que a batalha já tem.
import type { Parametro } from '../../content/parametros.ts';

export type IdAba = 'partida' | 'arcade' | 'beys' | 'estadios' | 'fisica' | 'efeitos' | 'som' | 'camera' | 'lancamento' | 'avancado';

export interface Aba {
  id: IdAba;
  titulo: string;
  /** a letra do ícone */
  letra: string;
  /** a linha abaixo do título */
  resumo: string;
  /** etapa 2: sem catálogo ainda */
  etapa2: boolean;
  /** as teclas da batalha que a aba mostra como botão (protocolo.ts, TECLAS) */
  teclas: readonly string[];
}

export const AVISO_ETAPA2 = 'etapa 2: as constantes vão para data/';

export const ABAS: readonly Aba[] = [
  { id: 'partida', titulo: 'Partida', letra: 'P', etapa2: false, teclas: ['KeyE', 'Space', 'KeyL'],
    resumo: 'Quem luta, onde, com que semente e com que ritmo. O lançador é física: a bancada lê o mesmo número.' },
  { id: 'arcade', titulo: 'Sensação arcade', letra: 'A', etapa2: false, teclas: [],
    resumo: 'Só a batalha aplica. Testes, calibração e replays rodam sem esta camada; "física pura" a desliga de uma vez.' },
  { id: 'beys', titulo: 'Beys e pontas', letra: 'B', etapa2: false, teclas: [],
    resumo: 'Física de cada bey e de cada ponta. Muda a batalha, a bancada, a calibração e os replays.' },
  { id: 'estadios', titulo: 'Estádios', letra: 'E', etapa2: false, teclas: ['KeyE'],
    resumo: 'BB-10 e os laboratórios. O número de um estádio só vale com ele na tela (tecla E).' },
  { id: 'fisica', titulo: 'Física fina', letra: 'F', etapa2: false, teclas: [],
    resumo: 'Materiais, contato macio e ar. Muda tudo o que roda o sim, inclusive os replays.' },
  { id: 'efeitos', titulo: 'Efeitos', letra: 'V', etapa2: true, teclas: ['KeyV', 'KeyQ', 'KeyI', 'KeyT', 'KeyC'],
    resumo: 'Look, qualidade, receitas por nível, tremor e hitstop. Nada aqui muda a física.' },
  { id: 'som', titulo: 'Som', letra: 'S', etapa2: true, teclas: ['KeyN', 'Minus', 'Equal'],
    resumo: 'Volume por evento, espera entre sons e o raspão.' },
  { id: 'camera', titulo: 'Câmera e tela', letra: 'C', etapa2: true, teclas: ['KeyG', 'KeyM', 'KeyL', 'Space'],
    resumo: 'Campo de visão, enquadramento, cores dos lados e o giro visual.' },
  { id: 'lancamento', titulo: 'Lançamento', letra: 'L', etapa2: true, teclas: [],
    resumo: 'Estilo, distância do centro, erro humano e altura da queda (hoje em src/tools/bancada/lancamentos.ts).' },
  { id: 'avancado', titulo: 'Catálogo cru', letra: '≡', etapa2: false, teclas: [],
    resumo: 'Todas as chaves de docs/parametros.md, por bloco, com busca. Inclui as medidas e os números crus (só leitura).' },
];

export const abaPorId = (id: string): Aba | undefined => ABAS.find((a) => a.id === id);

/** A aba "de casa" de cada chave. O Catálogo cru mostra todas; a busca agrupa pela aba de casa. */
export function abaDe(p: Pick<Parametro, 'chave' | 'bloco'>): IdAba {
  if (p.chave === 'fisica.lancadorRpm' || p.chave === 'arcade.jogo.velocidade' || p.bloco === 'regras') return 'partida';
  switch (p.bloco) {
    case 'arcade': return 'arcade';
    case 'beys': return 'beys';
    case 'estadio': return 'estadios';
    case 'materiais': case 'fisica': return 'fisica';
    default: return 'avancado'; // vfx: os limiares medidos (a aba Efeitos é da etapa 2)
  }
}

/** Títulos dos blocos do catálogo (os grupos do Catálogo cru). */
export const TITULO_BLOCO: Readonly<Record<string, string>> = {
  beys: 'Beys e peças', materiais: 'Materiais', estadio: 'Estádios', fisica: 'Física', regras: 'Regras', vfx: 'VFX', arcade: 'Arcade',
};
