<!-- claude---(sfx-gemini) -->
# visao/sfx
Áudio da batalha (Web Audio puro). O render só lê; nunca altera a física. Arquivos em `public/sfx/` gerados por `npm run sfx` a partir de `BEY_ACERVO` (ignorados pelo git). O áudio só começa a tocar após a primeira interação na tela (tecla ou clique).

Teclas: **N** liga/desliga o som (mudo), **-** (hífen) e **=** (igual) baixam e aumentam o volume (também no teclado numérico).

- Lógica pura (sem Web Audio): `config.ts` (limiares e constantes), `giro.ts` (crossfade RPM), `raspao.ts` (atrito contínuo), `mapa.ts` (roteamento), `volume.ts` (mixer).
- Integração: `motor.ts` (download assíncrono e reprodução One-Shot/Loop), `manifesto.ts` (tipos) e `sfx.ts` (fachada do orquestrador).
- Relógio: Usa sempre o tempo do RENDER da sim (`ev.tick × DT` ou `vfx.tRender`), garantindo que o hitstop e a câmera lenta apliquem a janela de tempo e os cooldowns em sincronia com o visual, sem dessincronizar do motor 3D.

Eventos e WAVs:
- Choque (toque não soa):
  - Leve: `bey_hit_mm_soft` + `impacto_leve`
  - Médio: `bey_hit_mm_mid` + `impacto_medio_1/2/3` em rodízio
  - Forte: `bey_hit_mm_hard` + `impacto_forte`
  - Fortíssimo: `bey_hit_mm_hard` + `impacto_fortissimo` + `faisca`
  - Com borracha, o procedural muda para `borracha_leve` ou `borracha_forte`
- Parede (`roda-chao` forte+): `bey_hit_wall` (cooldown 0,12 s por bey)
- `lancou`: `bey_shoot` + `lancamento` (`sy_count0` só no primeiro)
- `saiu`: `bey_out_long` + `ringout`
- `parou` sem-giro: `bey_stop`
- `parou` tombou: `mg_action_bey_fall`
- Vitória: `strm_battle_win` + `ev_cheer`
- Giro contínuo: 3 loops em crossfade de potência constante, com taxa = rpm/nominal
- Raspão: `raspao_plastico_loop` modulado (um canal bey × bey, um roda × estádio)

Ficaram de fora:
- A contagem 3-2-1 não está ligada: o sim lança instantaneamente no tick 0; segurar o lançamento seria decisão do dono (player).
- A primeira rodada abre antes de qualquer gesto de UI, então o primeiro lançamento e os choques logo no segundo zero não tocam.
