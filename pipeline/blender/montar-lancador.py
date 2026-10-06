# claude---(leva-lancador-cenario)
# Blender sem janela:  blender -b --factory-startup -P montar-lancador.py -- <pasta do thing 6092199> <saida.glb>
# Monta o lançador de cordão (ripper) do Thingiverse 6092199 (Stupcomete1, réplica funcional do Galaxy Pegasus com lançador) num .glb
# em METROS, Y para cima. Os STL vêm espalhados como na mesa de impressão (mm); aqui cada um vai ao seu lugar de montagem:
#   - cabeça: Bot (caixa) + Top (tampa) como foram impressos (já encaixados), com o eixo da engrenagem em (CX, CY);
#   - empunhadura: o `Handle` inteiro (as metades Handle_Bot/Handle_Top ficam de fora: seriam a mesma peça duas vezes), pendurada na borda
#     -y da cabeça;
#   - suporte do bey: Spinner_Type_B, com o eixo na cabeça e as pernas para baixo (é ele que agarra o bey);
#   - ripper: a tira de cremalheira com o anel de puxar, atravessando a cabeça no eixo +x (repouso = como foi impresso em x).
# Origem do glb: no eixo do suporte, na face de baixo do piso do suporte (onde encosta o alto do bey). Eixo +x = a direção em que o
# ripper sai (a de puxar), +y = para cima (o bey fica abaixo), +z = onde a empunhadura pende. Nós: `lancador-corpo` e `ripper` (o
# ripper se anima sozinho). Cores: o BB-110 azul da Takara Tomy (a empunhadura e a caixa azuis, a tampa e o ripper brancos).
# Fonte da cor: https://beysandbricks.com/takara-tomy-metal-fusion-blue-beyblade-string-launcher-beylauncher-bb-110/ (BeyLauncher, 2011,
# "Blue String Launcher"); o modelo é a réplica do Thingiverse, não o desenho do brinquedo.
import os
import sys

import bpy

MM = 0.001
CX, CY = -312.9, 158.6          # eixo da engrenagem/bey no STL da cabeça (centro da caixa Bot), mm
SPIN_C = (25.9, -8.83)          # eixo do Spinner_Type_B no STL, mm
Z_PISO_SUPORTE = 11.0           # face de baixo do piso do suporte no STL (as pernas descem até z = 2), mm
DZ_SUPORTE = -8.5               # o piso do suporte (z 14) sobe até a base da cabeça (z 5,5)
Z_ORIGEM = Z_PISO_SUPORTE + DZ_SUPORTE  # z (mm, STL já montado) que vira y = 0 no glb
AZUL, BRANCO, CINZA = "#1d5fd6", "#f1f3f7", "#c9ced6"
ALVO_FACES = {"Handle": 12000, "Ripper": 14000}


def log(*a):
    print("[modelos]", *a, flush=True)


def linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def material(nome, hexa, rug, metal=0.0):
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    n = m.node_tree.nodes["Principled BSDF"]
    r, g, b = (int(hexa[i:i + 2], 16) / 255 for i in (1, 3, 5))
    n.inputs["Base Color"].default_value = (linear(r), linear(g), linear(b), 1)
    n.inputs["Roughness"].default_value = rug
    n.inputs["Metallic"].default_value = metal
    return m


def importar(pasta, nome):
    antes = set(bpy.data.objects)
    bpy.ops.wm.stl_import(filepath=os.path.join(pasta, nome + ".stl"), global_scale=MM)
    o = next(x for x in bpy.data.objects if x not in antes)
    o.name = o.data.name = nome
    bpy.ops.object.select_all(action="DESELECT")
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)  # o importador deixa a escala 0,001 no objeto
    return o


def reduzir(o, alvo):
    n = len(o.data.polygons)
    if n <= alvo * 1.2:
        return
    mod = o.modifiers.new("reduzir", "DECIMATE")
    mod.ratio = alvo / n
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.modifier_apply(modifier=mod.name)


def mover(o, dx, dy, dz):
    """Move a malha (em mm do STL) já em metros: aplica na geometria, deixando a origem do objeto em 0."""
    for v in o.data.vertices:
        v.co.x += dx * MM
        v.co.y += dy * MM
        v.co.z += dz * MM


def caixa(o, eixo):
    cs = [v.co[eixo] / MM for v in o.data.vertices]
    return min(cs), max(cs)


def main():
    pasta, saida = sys.argv[sys.argv.index("--") + 1:][:2]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.unit_settings.scale_length = 1.0
    azul, branco = material("lancador-azul", AZUL, 0.38), material("lancador-branco", BRANCO, 0.42)
    cinza = material("lancador-suporte", CINZA, 0.3, 0.2)

    bot, top = importar(pasta, "Bot"), importar(pasta, "Top")
    cabo, rip = importar(pasta, "Handle"), importar(pasta, "Ripper")
    sup = importar(pasta, "Spinner_Type_B_-_Remix")
    # empunhadura: centrada em x no eixo, o topo (y máx) na borda -y da cabeça, e o meio da espessura no meio da cabeça
    y0, y1 = caixa(cabo, 1)
    x0, x1 = caixa(cabo, 0)
    z0, z1 = caixa(cabo, 2)
    bz0, bz1 = caixa(bot, 2)
    tz1 = caixa(top, 2)[1]
    mover(cabo, CX - (x0 + x1) / 2, (caixa(bot, 1)[0] + 3.0) - y1, ((bz0 + tz1) / 2) - (z0 + z1) / 2)
    # ripper: a tira (x < -200) no eixo y da cabeça + meia engrenagem de raio (8 mm), no z em que foi impresso (atravessa a cabeça)
    ys = [v.co.y / MM for v in rip.data.vertices if v.co.x / MM < -200]
    mover(rip, 0, CY - 8.0 - sum(ys) / len(ys), 0)
    # suporte: o eixo do Spinner em (CX, CY) e o piso na base da cabeça
    mover(sup, CX - SPIN_C[0], CY - SPIN_C[1], DZ_SUPORTE)
    # tudo para a origem do glb: eixo em x = z = 0, y = 0 na face de baixo do piso do suporte
    for o in (bot, top, cabo, rip, sup):
        mover(o, -CX, -CY, -Z_ORIGEM)
    for o, mat in ((bot, azul), (top, branco), (cabo, azul), (rip, branco), (sup, cinza)):
        if o.name in ALVO_FACES:
            reduzir(o, ALVO_FACES[o.name])
        o.data.materials.append(mat)
        bpy.ops.object.select_all(action="DESELECT")
        o.select_set(True)
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.shade_smooth_by_angle(angle=0.6)
    nomes = {bot: "corpo-caixa", top: "corpo-tampa", cabo: "corpo-cabo", sup: "corpo-suporte", rip: "ripper"}
    corpo = bpy.data.objects.new("lancador-corpo", None)
    raiz = bpy.data.objects.new("lancador", None)
    for o in (corpo, raiz):
        bpy.context.collection.objects.link(o)
    corpo.parent = raiz
    for o, nome in nomes.items():
        o.name = o.data.name = nome
        o.parent = raiz if nome == "ripper" else corpo
    bpy.context.view_layer.update()
    for o in nomes:
        log(f"{o.name}: {len(o.data.polygons)} faces; x {caixa(o, 0)[0]:.1f}..{caixa(o, 0)[1]:.1f} "
            f"y(z) {caixa(o, 2)[0]:.1f}..{caixa(o, 2)[1]:.1f} mm")
    os.makedirs(os.path.dirname(saida), exist_ok=True)
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.export_scene.gltf(filepath=saida, export_format="GLB", use_selection=True, export_yup=True,
                              export_apply=True, export_cameras=False, export_lights=False, export_materials="EXPORT")
    log("glb:", saida)


main()
