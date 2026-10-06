// claude---(janela-j)
// A porta da J nova: com o toggle `visao.janelaJ.nova` ligado carrega a tela (app.ts); desligado, volta à J de hoje sem montar nada
// (não carrega os dados nem o canal). A URL segue junto (`?aba=` e `?busca=` valem).
import { janelaNovaLigada, URL_JANELA_ANTIGA } from './toggle.ts';

if (janelaNovaLigada()) void import('./app.ts');
else location.replace(URL_JANELA_ANTIGA + location.search);
