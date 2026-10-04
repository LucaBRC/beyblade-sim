<!-- claude---(wd-crista) -->
# diag/wd-crista
Diagnóstico do "bey sai voando ao tocar a Tornado Ridge" com a ponta de bola larga (WD), semente 543457, Beat Lynx × Big Bang Pegasis no BB-10.
Só leitura: nada muda o sim nem `data/`; os contrafactuais (`exato.ts`) trocam `MODELOS.bola.contato` só em memória, só no processo do script.
Rode direto (corridas de segundos a ~3 min; não é medida pesada). Cada script imprime o carimbo do commit.
- `visao-geral.ts [--fisica]`: série dos dois corpos pelo caminho da batalha (novaRodada + avancar) e os choques.
- `ticks-pulo.ts [--fisica] [--limiar 0.3 --de 0.6] [--ticks A:B]`: tick a tick do bey 0: centro da bola, normal do chão ali, penetração, impulso, Δv, ΔE; com `--ticks` põe ao lado a penetração/normal EXATAS.
- `fantasma.ts [--raios ...]`: esfera apoiada no perfil radial do BB-10: penetração do modelo × real (0) em cada raio do centro.
- `comparar.ts [--modo solo|duelo] [--sementes N] [--ate s] [--variantes]`: raio da bola trocado, com/sem crista, contato exato (e as variantes B1, B2, C).
- `beys-reais.ts`: beys reais por ponta de bola, solo, com e sem a crista.
