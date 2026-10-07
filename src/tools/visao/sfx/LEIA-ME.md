<!-- claude---(sfx-gemini) -->
# visao/sfx
Áudio da batalha (Web Audio puro). O render só lê; nunca altera a física. Arquivos em `public/sfx/` gerados por `npm run sfx` a partir de `BEY_ACERVO` (ignorados pelo git). O áudio só começa a tocar após a primeira interação na tela (tecla ou clique).

Teclas: **N** liga/desliga o som (mudo), **-** (hífen) e **=** (igual) baixam e aumentam o volume (também no teclado numérico).

- Lógica pura (sem Web Audio): `config.ts` (limiares e constantes), `raspao.ts` (atrito contínuo), `mapa.ts` (roteamento), `volume.ts` (mixer).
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
- Raspão: `raspao_plastico_loop` modulado (um canal bey × bey, um roda × estádio)

Ficaram de fora:
- A contagem 3-2-1 não está ligada: o sim lança instantaneamente no tick 0; segurar o lançamento seria decisão do dono (player).
- A primeira rodada abre antes de qualquer gesto de UI, então o primeiro lançamento e os choques logo no segundo zero não tocam.

Cortados pelo dono em 03-10-2026 (claude---(sfx-corte)): o zumbido do giro (soava como zumbido, não como giro) e a música de vitória com torcida.
<!-- claude---(leva-efeitos-sons) -->
**Sons do 3DS (opção, desligada):** `npm run sfx` também copia os WAV de `acervo/sfx/jogo` para `public/sfx/3ds/` e põe no mesmo manifesto as chaves `ds3_*` (`pipeline/sfx-3ds.ts`: o mesmo nome lógico do conjunto padrão com prefixo, mais parede, lançador, torcida e UI). Com `arcade.ds3.sons` ligado (janela J > Em teste, ou `?sons3ds=1`), `extras-3ds.ts` troca cada disparo do `mapa.ts` para a chave `ds3_` e junta os extras: parede = `bey_hit_wall`, fortíssimo + `bey_spirit_hit`, lançamento + `bey_launcher`, ring out + `ev_cheer`, parou + `ev_crowd`; Espaço, S e V tocam `sy_*` (o R não: relança a rodada e o pararTudo cortaria o som). Manifesto velho (sem npm run sfx de novo): toca o conjunto padrão (`comFallback`). O zumbido do giro (`ds3_giro_*`) fica no manifesto, desligado, e a música não entra. Sem sinal limpo do Especial no render, `ds3_especial_carga` e `ds3_especial_tiro` ficam sem gatilho.
<!-- claude---(sfx-bonitos) -->
**Banco de sons CC0 (opção, desligada):** `arcade.som.banco` (janela J > Sons da batalha, ou `?bancosom=1`): 0 = os sons de hoje (padrão, o mesmo objeto de sempre), 1 = o banco CC0 da Kenney. `npm run sfx` copia os 33 WAV de `acervo/sfx/banco-cc0/wav` para `public/sfx/cc0/` e põe no manifesto as chaves `cc0_*` (`pipeline/sfx-banco.ts`; o `processar.py` do acervo monta cada WAV por receita a partir de pacotes CC0 da Kenney: choque leve/médio/forte/fortíssimo, borracha leve/forte, parede, lançamento, ring out e parou, com 2 a 3 variações cada; contagem, GO e UI têm 1 arquivo). `banco.ts` (puro) troca cada disparo do `mapa.ts` para a chave `cc0_`: choque e borracha pelo rodízio do mapa, a parede pela variação do fortíssimo que o padrão sorteou, lançamento/ring out/parou pela conta de usos de cada som (o `Sfx` conta). **Carga:** o banco só baixa e decodifica quando a opção liga (`MotorSfx.carregarBanco`, chamado pelo `Sfx.novaRodada` com `arcade.som.banco` = 1, uma vez só; `baixar.ts` faz o `fetch`): com 0, o boot baixa só o manifesto e os sons de sempre (nenhum `/sfx/cc0/`), e até o banco estar decodificado o `tem` diz não e toca o som de hoje. **Precedência:** Sons do 3DS > banco CC0 > sons de hoje (`disparosFinais`/`uiFinal`). Sem as chaves `cc0_` no manifesto (npm run sfx não rodou de novo) toca os de hoje; os sons do banco **não** são obrigatórios no pacote (`electron/recursos.mjs`). O zumbido do giro, o raspão e a música de vitória (cortados pelo dono em 03-10-2026) não estão no banco. Licenças e receitas: `acervo/sfx/banco-cc0/LICENCA.txt`.
