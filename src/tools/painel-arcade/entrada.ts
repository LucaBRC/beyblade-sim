// claude---(janela-j)
// A porta da J de hoje (src/tools/painel-arcade/): com o toggle `visao.janelaJ.nova` ligado (nova/toggle.ts) vai para a J nova; desligado (o
// padrão), carrega a J de hoje como sempre. O toggle liga pela linha "J nova" do Em teste ou por `?janelaJ=1`. A URL segue junto.
import { janelaNovaLigada, URL_JANELA_NOVA } from './nova/toggle.ts';

if (janelaNovaLigada()) location.replace(URL_JANELA_NOVA + location.search);
else void import('./main.ts');
