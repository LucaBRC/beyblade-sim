<!-- claude---(sfx-novo) -->
# tools/sfx-propostas

Etapa 1 da trilha `sfx-novo`: gera **3 direções de som** para o dono ouvir antes de trocar os sons da batalha
(regra "mockup antes de visual", que vale também para o som). Não mexe na batalha nem em `public/sfx/`.

```
npm run sfx:propostas [-- <pasta>]     # padrão: BEY_ACERVO/sons/propostas-2026-10-03 (fora do repositório)
```

Saída: `A/`, `B/`, `C/` com um WAV por evento (48 kHz, mono, 16 bits), `demo-A|B|C.wav` (estéreo), `medidas.json` e
`ouvir.html` (abre direto do disco: toca com `HTMLAudioElement`). Roda em ~1 min; determinístico (sementes fixas).

| Direção | Arquivo | O que é |
|---|---|---|
| A | `direcao-a.ts` | síntese procedural: choque metálico modal, borracha abafada, sopros de ruído, giro de ruído |
| B | `direcao-b.ts` | camadas e processamento dos 25 sons de hoje (lidos de `BEY_ACERVO/sfx`, com o pitch do jogo) |
| C | `direcao-c.ts` | arcade de anime: "CLANG" grave e longo, subgrave, saturação e reverb de arena |

- Eventos e alvos de loudness: `eventos.ts` (iguais nas 3 direções). Som curto: LUFS momentâneo máximo; loop: integrado.
- Giro: `giro.ts` (A e C, de ruído, não de tom: o zumbido tonal foi cortado pelo dono). Na B, o loop de rolagem do jogo.
- Demo: `linha-do-tempo.ts` roda o replay `tests/replays/duelo-pegasus-ldrago.json` (física pura) até 15 s e põe cada
  fato no tick dele; os últimos 4 s (fortíssimo, ring-out, mesa, stinger) são **roteirizados**, porque o replay não
  tem fim de rodada. `demo.ts` mixa e normaliza a −15,5 LUFS com teto de −1 dBFS (pico de amostra).
- Medidas: `medidas.ts` (BS.1770-4, testado contra o seno de 997 Hz em `tests/tools/sfx-propostas.test.ts`).
- Base: `wav.ts` (ler/gravar/reamostrar), `fft.ts`, `dsp.ts` (filtros RBJ, modal, envoltórias), `mix.ts` (reverb por
  convolução, limitador, normalização), `receitas.ts` (receitas de A e C).
