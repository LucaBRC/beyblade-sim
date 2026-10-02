# game
Placar da saga Metal: lê os fatos do sim e decide a rodada (ring out, sleep out ou empate) e a partida.
Depende de: `core` e, do sim, só os contratos `comandos.ts` e `bey-spec.ts`. Nunca mexe na física nem lê `data/`.
Entrada: `Fato[]` e `Regras` (números simples, os mesmos de `Dados.regras` do content). Saída: `ResultadoRodada` e `Placar`.
O que chega no mesmo tick vale empate (sem ponto, relança); a ordem dos fatos no array não importa.
Estender: regra nova de pontuação = campo em `Regras` e um ramo em `resultadoDaRodada`; formato de partida = `somarRodada`.
