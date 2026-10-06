# claude---(cores-2)
# Emblema de face tirado direto de um rip de jogo (PNG com o hexágono da face e alfa fora dele), sem redesenhar nada:
#   python emblema_rip.py   (grava em acervo/modelagem/_cores; a receita de cada bey está em receitas.py)
# Flash Sagittario: o glb do dono trazia o adesivo da Sagittario I (arco e flecha, "2010", FO_Sagittario0A), emprestado. A Sagittario II
# é a máscara amarela de olhos em losango sobre raios laranja da caixa do BB-126 (lote-2/flash-sagittario-230wd/fotos/caixa-1.jpg);
# o rip do Beyblade Evolution (3DS) tem essa arte: 128x128, hexágono de ponta para cima com ~61 px de circunraio = 7,65 mm na escala
# do dump (u = x / 16,05 mm + 0,5), a mesma UV do decalque que o glb já usa (só a imagem troca, ver glb_cores.troca_imagem).
import os
import sys

from PIL import Image

RIPS = 'D:/beyblade/acervo/rips-jogos/3ds_beyblade-evolution/texturas'
SAIDA = 'D:/beyblade/acervo/modelagem/_cores'
LADO = 256  # o rip tem 128 px; a conta é a mesma, só ganha suavidade ao ampliar

# nome de saída -> (PNG do rip com alfa, PNG do corpo da face cuja cor preenche o que sobra fora do hexágono)
RIPADOS = {
    'emb-sagittario-ii': ('514902_Face_Bolts_Sagittario_II/FO_Sagitario.png', '514902_Face_Bolts_Sagittario_II/FO_Sagitario_1A.png'),
}


def achatar(arte, corpo):
    """O hexágono do rip sobre a cor do corpo da face: sem alfa, a borda não ganha franja escura no filtro da textura."""
    a = Image.open(arte).convert('RGBA')
    fundo = Image.new('RGBA', a.size, Image.open(corpo).convert('RGBA').getpixel((0, 0)))
    fundo.alpha_composite(a)
    reamostra = getattr(Image, 'Resampling', Image).LANCZOS
    return fundo.convert('RGB').resize((LADO, LADO), reamostra)


if __name__ == '__main__':
    os.makedirs(SAIDA, exist_ok=True)
    for nome, (arte, corpo) in RIPADOS.items():
        achatar(f'{RIPS}/{arte}', f'{RIPS}/{corpo}').save(f'{SAIDA}/{nome}.png')
        print(nome, file=sys.stderr)
