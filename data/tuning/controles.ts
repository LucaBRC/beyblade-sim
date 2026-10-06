// claude---(controles-manuais)
// Valores de partida dos golpes manuais (data/controles.ts): o beyblade-arena em SI (o painel F1 salva aqui). Precisam estar dentro
// das faixas de data/controles.ts. Sem estas chaves, o meio da faixa.
export default {
  'controles.barra.inicial': 0.7, // claude---(golpes-patch) 04-10: o dono não via o golpe
  'controles.barra.enchePorSegundo': 0.3, // claude---(golpes-patch) 04-10: o dono não via o golpe
  'controles.barra.porBatida': 0.11,
  'controles.barra.vazia': 0, // claude---(batalha-ativa) toggle em teste: 0 = começa em barra.inicial (0,7), como hoje
  'controles.investida.ligado': 0, // claude---(gameplay-v2) toggle em teste: desligado até o dono aprovar
  'controles.investida.custo': 1,
  'controles.investida.duracao': 0.7, // s, a estocada (teto de tempo)
  'controles.investida.preparacaoS': 0.25, // s
  'controles.investida.recuperacaoS': 0.6, // s
  'controles.investida.recuperacaoErroS': 1.1, // s
  'controles.investida.recuperacaoAtrito': 0.5,
  'controles.investida.recuperacaoDefesa': 0.85,
  'controles.investida.recuperacaoErroDefesa': 0.6,
  'controles.investida.impulso': 0.7, // claude---(golpes-patch) 04-10: o dono não via o golpe
  'controles.investida.custoGiro': 0.01,
  'controles.investida.ataque': 1.3, // claude---(golpes-patch) 04-10: o dono não via o golpe
  'controles.investida.defesa': 1, // a exposição está na recuperação
  'controles.investida.tetoChoque': 3, // claude---(golpes-patch) a estocada passa do teto de 45 N (×3 = 135 N)
  'controles.investida.previsao': 0.3, // s
  'controles.investida.puxada': 0.55,
  'controles.investida.teleguiada': 0, // claude---(investida-guiada) toggle em teste: desligado até o dono aprovar
  'controles.investida.guiaCadaS': 0.01, // s
  'controles.investida.guiaAceleracao': 2, // m/s²; claude---(investida-guiada) medida 311b298 (diag/investida-guiada.ts, 60 sementes, BB-10): com o Desvio
  // aberto acerta 49→75% (4 m/s²: 94%, 8: 100%)
  // claude---(batalha-ativa) toggles em teste, todos desligados (o jogo de hoje); os números são o ponto de partida do doc arcade-ativo-resultado.md
  'controles.investida.duasFases': 0,
  'controles.investida.travaS': 0.08, // s: o último pedaço da preparação, com a mira travada
  'controles.investida.coneCos': 0.966, // cos 15°: o rival dentro deste cone da mira não pede toque
  'controles.investida.toqueCusto': 0.15, // barra
  'controles.investida.toqueSen': 0.342, // sen 20°: o toque gira a direção até 20°
  'controles.investida.statusGolpe': 0,
  'controles.investida.statusK': 0.25, // escala 1 + k·(atributo − 1), atributo preso em 0,7–1,5
  'controles.investida.statusPrepS': 0.06, // s: a preparação encurta até isto com SPD 1,5 (e alonga com 0,7)
  'controles.bloqueio.ligado': 0, // claude---(gameplay-v2) só a Investida no começo
  'controles.bloqueio.custo': 0.65,
  'controles.bloqueio.duracao': 2, // s
  'controles.bloqueio.custoGiro': 0.04,
  'controles.bloqueio.ataque': 0.35,
  'controles.bloqueio.defesa': 3, // claude---(golpes-patch) 04-10: o dono não via o golpe
  'controles.bloqueio.coice': 0.15, // claude---(golpes-patch) 04-10: o dono não via o golpe
  'controles.bloqueio.atrito': 4, // claude---(golpes-patch) 04-10: o dono não via o golpe
  'controles.bloqueio.devolve': 1.35,
  'controles.bloqueio.perfeitoS': 0.3, // s
  'controles.bloqueio.perfeitoMult': 2.2,
  'controles.desvio.ligado': 0, // claude---(gameplay-v2)
  'controles.desvio.custo': 0.45,
  'controles.desvio.duracao': 1.6, // s
  'controles.desvio.impulso': 0.7, // claude---(golpes-patch) 04-10: o dono não via o golpe
  'controles.desvio.velocidadeMax': 1.2, // claude---(golpes-patch) 04-10: o dono não via o golpe
  'controles.desvio.afastar': 0.6,
  'controles.desvio.bordaFracao': 0.72,
  'controles.desvio.puxadaCentro': 0.55,
  'controles.desvio.ataque': 0.5, // claude---(golpes-patch) com a defesa 3 do Bloqueio, 0,5 mantém o Desvio > Bloqueio (0,167 × 0,175)
  'controles.desvio.defesa': 2,
  'controles.desvio.coice': 1.1,
  'controles.desvio.atrito': 0.45,
  'controles.desvio.giroPonta': 0.5,
  'controles.especial.ligado': 0, // claude---(batalha-ativa) Especial: toggle em teste
  'controles.especial.giroMin': 0.6, // fração do giro de lançamento
  'controles.especial.custoGiro': 0.08, // fração do giro tirada no impulso
  'controles.especial.preparacaoS': 0.45, // s
  'controles.especial.tetoChoque': 5,
  'controles.especial.ataque': 1.6,
  'controles.orbita.ligado': 0, // claude---(batalha-ativa) Inclinar: toggle em teste
  'controles.orbita.aceleracao': 0.15, // m/s²
  'controles.orbita.cadaS': 0.01, // s entre dois impulsos enquanto segura
  'controles.cpu.ligado': 0, // a CPU não joga golpes até o dono ligar (?cpu= na URL ignora)
  'controles.cpu.cadencia': 0.35, // s
  'controles.cpu.alcance': 0.12, // m
  'controles.cpu.perdendo': 0.85,
  'controles.cpu.pBloqueio': 0.6,
  'controles.cpu.erroLeitura': 0.18,
  'controles.cpu.cedeS': 3, // s
  // claude---(cpu-esperta) 0 = a CPU de sempre (o padrão: o dono testa antes)
  'controles.cpu.nivel': 0,
  'controles.cpu.reacaoFacil': 0.85, // s
  'controles.cpu.reacaoMedio': 0.35, // s
  'controles.cpu.reacaoDificil': 0.12, // s
  'controles.cpu.erroFacil': 0.45,
  'controles.cpu.erroMedio': 0.18,
  'controles.cpu.erroDificil': 0.03,
  'controles.cpu.velRapida': 0.6, // m/s
  'controles.cpu.velLenta': 0.15, // m/s
};
