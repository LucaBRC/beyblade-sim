// claude---(leva-v2-a) hades-kerbecs-bd145ds-v2: o mesmo bey da v1 pelo STL do dono (Hades Kerbecs parts.stl, acervo/modelagem/hades-kerbecs-bd145ds-v2): bey à
// parte, a v1 fica.
// As peças do parts.stl são cópias das malhas do dump (registro rígido, erro 0,0001 mm): a física reaproveita as peças da v1 e a alturaDaRoda é a da v1 (as
// peças vêm soltas, sem montagem para medir o hR).
// claude---(beys-lote-b)
// tipo oficial: stamina (http://wiki.worldbeyblade.org/index.php?title=Hell_Kerbecs_BD145DS)
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'hades-kerbecs-bd145ds-v2',
  nome: 'Hades Kerbecs BD145DS v2',
  sentido: 'direita', // Fandom (Hades_Kerbecs_BD145DS): Right-Spin
  // claude---(janela-arcade) tipo oficial pela Beywiki (wikitext pela API do MediaWiki, 03-10-2026)
  tipo: 'stamina',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Hades_Kerbecs_BD145DS', 'Type=Stamina (infobox)'),
  pecas: { face: 'kerbecs-v2', clearWheel: 'kerbecs', metalWheel: 'hades', track: 'bd145', tip: 'ds' },
  // sem STL do bey montado. A régua dos beys novos (folga crua ponta × track de −3,69 a −3,10 mm) daria 17,60 a 18,19
  // (DS × BD145: −6,29 mm no hR 15,0), mas é artefato da pose do dump: a malha TR_BD145 tem 15,98 mm, com as 3
  // saliências do disco de pé, contra 14,50 publicados; na pilha (que não gira as peças) elas não caem nos vãos da Hades
  // e empurram o track para baixo (track − roda −12,85 mm, contra −11,0 nos 145). Aproximação: a régua menos o excesso
  // da malha sobre a altura publicada (15,98 − 14,50 = 1,48 mm). Com o excesso medido na pilha (1,85) daria 15,75 a 16,34.
  alturaDaRoda: faixaMm(16.12, 16.71, fonte('estimativa', 'encaixe ponta × track dos beys com STL, com o BD145 na altura publicada',
    'régua 17,60 a 18,19 menos 1,48 mm (malha TR_BD145 15,98 − Full Height 14,50 da Beywiki, Hell_Kerbecs_BD145DS: http://wiki.worldbeyblade.org/index.php?title=Hell_Kerbecs_BD145DS)')),
});
