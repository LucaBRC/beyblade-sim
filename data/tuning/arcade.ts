// claude---(arcade-choque)
// Valores de partida dos botões arcade da batalha (data/arcade.ts). Ele escolhe jogando: o painel F1 (?painel=1) salva aqui.
// Em SI; precisam estar dentro das faixas de data/arcade.ts. Sem estas chaves, o meio da faixa.
export default {
  'arcade.choque.forca': 45, // N: claude---(arcade-regras) era 75 (20% de ring out no 1º choque); com o dano e a atração do modo Arcade, 45 N dá 5/64 = 8% (4
  // pares × 16 sementes, alvo ≤ 10%; 75 N dava 7/48)
  'arcade.giro.ar': 0.6, // o ar gasta 60% do que a física calibrada gasta
  'arcade.giro.ponta': 0.6, // a ponta gasta 60% do giro que gastaria no chão
  'arcade.giro.teto': 0, // claude---(teto-devolucao) toggle: 0 = desligado (como antes), 1 = a devolução nunca faz o giro subir
  'arcade.giro.parede': 0, // claude---(perda-de-giro) toggle: 0 = desligado (como antes), 1 = a roda no talude devolve o mesmo desconto da ponta
  'arcade.giro.pancada': 0.6, // de cada perda de giro numa batida, 60% fica e 40% volta
  'arcade.estabilidade.firmeza': 3, // 1/s: claude---(firmeza-cone) só puxa o excesso acima do cone da ponta (θ* + 3°): não estaciona. Medido (L-Drago Destroy e
  // Meteo, 4 pares): inclinação p50 6,6° → 4,5°, velocidade média 0,29 → 0,27–0,33 m/s
  'arcade.estabilidade.amortecimento': 100, // 1/s: claude---(firmeza-eixo) ângulo eixo × L p50 3,2° → 0,1° (Storm), 4,1° → 0,1° (Galaxy)
  'arcade.ponta.tracao': 1, // claude---(arcade-feel) a física: mais tração não acelerou nenhum bey na medida e custa giro
  'arcade.jogo.velocidade': 1, // claude---(arcade-feel) claude---(padroes-dono) 1 s de batalha por segundo na tela (decisão do dono, 04-10-2026; era 1,25)
  // claude---(arcade-regras) o modo Arcade (data/arcade.ts: vida, dano, atracao, atributos)
  'arcade.vida.hp': 1, // a física de giro.ar/giro.ponta: com 1,5 o stamina × stamina passa de 40 s (p50 37 s em 8 sementes)
  'arcade.dano.escalaDano': 500, // rad/s por N·s: rodada p50 14–16 s nos pares com ataque; 800 dava 6–7 s
  'arcade.dano.tetoDano': 0.2,
  'arcade.dano.rampa': 1.25,
  'arcade.atracao.familia': 0, // claude---(busca-familia) toggle: 1 = a atração pelo peso da forma da ponta de cada bey (desligado)
  'arcade.atracao.forca': 0.02, // N: ~0,5 m/s² num bey de 40 g; 0 e 0,02 deram o mesmo ring out no 1º choque (3/32)
  'arcade.equilibrio.recuo': 0, // claude---(balanceamento-v3) toggle: β do recuo por massa no choque (0 = hoje, padrão)
  'arcade.equilibrio.elastico': 0, // claude---(balanceamento-v3) toggle: κ (1/s) do teto de vantagem de giro (0 = hoje, padrão)
  'arcade.equilibrio.tetoElastico': 0.1, // claude---(balanceamento-v3) o teto: fração acima do giro médio dos outros a partir da qual o elástico age (só vale
  // com κ > 0)
  'arcade.equilibrio.inclinacao': 0, // claude---(balanceamento-v3) toggle: β da inclinação por |L| no choque (0 = hoje, padrão)
  'arcade.atributos.modelo': 1, // claude---(atributos-v3) claude---(padroes-dono) ligado: notas 0–10 (o dono pediu a escala até 10, 04-10-2026)
  'arcade.atributos.coiceBase': 1, // claude---(coice-base) toggle: 1 = desligado (o coice de hoje); g > 1 = ganho base do choque, 1 vez por impacto
  'arcade.atributos.coiceRearme': 6, // passos: claude---(coice-base) sem impulso por tantos passos, o par rearma o coice base
  'arcade.atributos.coiceVmin': 0.3, // m/s: claude---(coice-base) aproximação mínima dos centros (antes do solver) para o coice base disparar
  // claude---(atributos-v4) o T1 do v4 (só vale com modelo 2); muRef e vRef são fixos em data/_arcade-v4.ts
  'arcade.v4.choque.fRef': 45, 'arcade.v4.choque.fMax': 125, 'arcade.v4.choque.fAbertura': 45, 'arcade.v4.choque.aberturaS': 0,
  'arcade.v4.choque.piso': 0, 'arcade.v4.choque.fMin': 30, // claude---(atributos-v4) o piso: desligado (decisão do dono); 30 N pela segurança
  // claude---(atributos-v4) T4 e T5 (só valem com modelo 2): o 1º de cada varredura da spec (§3.4, §3.5)
  'arcade.v4.triangulo.ganho': 0, 'arcade.v4.triangulo.desgaste': 0.5, 'arcade.v4.notaKSta': 0.1,
  'arcade.v4.coice.kE': 1, 'arcade.v4.coice.kR': 0.5, // claude---(atributos-v4) T2 (só vale com modelo 2): o 1º de cada varredura (§3.2)
  'arcade.v4.tombo.inclinacao': 1, 'arcade.v4.tombo.kD': 0.5,
  'arcade.v4.tombo.gMax': 1.5, // claude---(atributos-v4) T3 (só vale com modelo 2): o 1º de cada varredura da spec
  'arcade.atributos.notaK': 0.1, // claude---(atributos-v3) multiplicador por ponto acima/abaixo de 5
  'arcade.partida.serie': 0, // claude---(batalha-serie-relogio) toggle: 0 = uma rodada e R recomeça (padrão até ele aprovar), 1 = série ao vivo
  'arcade.partida.relogioS': 0, // s: claude---(batalha-serie-relogio) 0 = sem relógio (padrão até ele aprovar); 25 = rodada de no máximo 25 s
  'arcade.partida.folgaGiro': 0.03, // claude---(batalha-serie-relogio) 3 pontos da barra de giro para o relógio dar vitória; abaixo, empate
  'arcade.lancador3d.ligado': 0, 'arcade.cenario.escolha': 0, // claude---(leva-lancador-cenario) toggles de tela: 0 = desligados (padrão até ele aprovar);
  // cenário 1 a 7 = bg1 a bg6 e o bg da demo
  // claude---(ux-efeitos) só desenho; uma chave por linha, senão o Salvar da J não a acha (painel/tuning-texto.ts)
  'arcade.som.banco': 0, // claude---(sfx-bonitos) 0 = os sons de hoje (padrão até ele aprovar), 1 = o banco CC0 da Kenney (public/sfx/cc0/, npm run sfx)
  'arcade.visual.efeito': 0, // 0 = o efeito padrão da batalha (impacto arena, achado pela sigla D em vfx/efeitos-lista.ts)
  'arcade.visual.cameraOrbital': 1, // a câmera orbital fica ligada como hoje
  'arcade.selecao.variacoes': 0, // claude---(variacoes-grade) 0 = soltas (padrão do dono: sem dropdown), 1 = agrupadas por besta com o dropdown
  'arcade.selecao.comparacao3d': 0, // claude---(comparacao-3d) toggle de tela: 0 = a comparação do Tab como antes (padrão até ele aprovar), 1 = 3D de lado
  'arcade.selecao.paleta': 1, // claude---(selecao-c-padrao) a seleção é o layout C (única); paleta 1 = neon ciano, 2 = brasa, 3 = galáxia
  'arcade.oficina.ligado': 1, // claude---(configs-livres) toggle: 1 = a Oficina na seleção (tecla O), ligada por padrão (dono, 06-10-2026); 0 desliga
  'arcade.ds3.efeitos': 0, 'arcade.ds3.sons': 0, // claude---(leva-efeitos-sons) toggles: 0 = desligados (padrão até ele aprovar), 1 = os efeitos / os sons do
  // 3DS
  'arcade.lancador.ligado': 0, // claude---(lancamento-forca) toggle: 0 = desligado (padrão até ele aprovar), 1 = a força de cada lado escala o giro e a
  // velocidade do lançamento
  'arcade.lancador.forcaJogador': 1, // claude---(lancamento-forca) fração do giro máximo do jogador (1 = como antes; presa entre forcaMin e forcaMax)
  'arcade.imaCentro.ligado': 0, // claude---(ima-centro) toggle: 0 = desligado (padrão até ele aprovar), 1 = ligado
  'arcade.imaCentro.aceleracao': 4, // m/s²: claude---(ima-centro) calibrado: ring outs < 5 s de 31% para 6% (Storm × Leone, 16 sementes) sem zerar
  'arcade.imaCentro.inicio': 0.6, // fração do raio de fora do estádio (BB-10: 111 mm)
  'arcade.imaCentro.vReferencia': 0.3, // m/s: o L-Drago orbita a 0,9–1,9 m/s, então o fator (1 + v_t/v_ref) vale ~4–7 nele e ~1 no bey parado
  'arcade.triangulo.ligado': 0, // claude---(triangulo-tipos) toggle: 0 = desligado (padrão até o dono aprovar), 1 = o dano cresce com a velocidade de
  // aproximação
  'arcade.triangulo.ganho': 1, // claude---(triangulo-tipos)
  'arcade.triangulo.vReferencia': 0.5, // m/s: claude---(triangulo-tipos)
  'arcade.triangulo.pressao': 0, 'arcade.triangulo.janela': 1.5, 'arcade.triangulo.desgaste': 0, // claude---(triangulo-tipos-2) pressão (ganho por choque
  // recente; s da janela) e desgaste do contato lento: 0 = desligadas
  'arcade.atributos.pisoAtributo': 0.6,
  'arcade.atributos.tetoAtributo': 1.6,
  'arcade.atributos.empurraoTipo': 0.2,
  'arcade.atributos.limiteMin': 0.3,
  'arcade.atributos.limiteMax': 3,
  'arcade.atributos.atkBase': 0.1,
  'arcade.atributos.atkTopo': 2.3,
  'arcade.atributos.pesoSmash': 3,
  'arcade.atributos.pesoRedonda': 0.3,
  'arcade.atributos.defBase': 0.75,
  'arcade.atributos.defTopo': 1.6,
  'arcade.atributos.pesoBorracha': 1,
  'arcade.atributos.pesoForma': 0.2,
  'arcade.atributos.staBase': 25,
  'arcade.atributos.staTopo': 45,
  'arcade.atributos.staRelativa': 0, // claude---(sta-relativa) toggle: 1 = STA relativo ao elenco (desligado: a vida absoluta, como hoje)
};
