# claude---(leva-thingiverse) claude---(juntar-6) renomeado de render-peca.py: o render-peca.py da leva-dump-combos é outro script (lê um .glb)
# Render de conferência de uma peça solta (sem bey): STL de física (mm, Y para cima, fundo em y = 0) com a cor do brinquedo.
#   blender -b --factory-startup -P render-peca-stl.py -- <saida_dir> <json das partes> [amostras]
# partes: [{"stl": caminho, "cor": [r, g, b] (sRGB 0..1), "acabamento": "metal"|"plastico"|"translucido"|"borracha"}]
# Grava cima.png e lado.png em <saida_dir>. É arte (cor pesquisada em fotos/descrições), não física.
import json
import math
import os
import sys

import bpy
from mathutils import Vector

ACABAMENTO = {  # rugosidade, metálico, transmissão
    "metal": (0.22, 1.0, 0.0),
    "plastico": (0.35, 0.0, 0.0),
    "translucido": (0.08, 0.0, 0.85),
    "borracha": (0.80, 0.0, 0.0),
}


def linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def material(nome, cor, acab):
    rug, met, trans = ACABAMENTO[acab]
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    n = m.node_tree.nodes["Principled BSDF"]
    n.inputs["Base Color"].default_value = (linear(cor[0]), linear(cor[1]), linear(cor[2]), 1)
    n.inputs["Roughness"].default_value = rug
    n.inputs["Metallic"].default_value = met
    n.inputs["Transmission Weight"].default_value = trans
    return m


def softbox(nome, pos, alvo, largura, altura, potencia):
    luz = bpy.data.lights.new(nome, "AREA")
    luz.shape, luz.size, luz.size_y, luz.energy = "RECTANGLE", largura, altura, potencia
    o = bpy.data.objects.new(nome, luz)
    bpy.context.collection.objects.link(o)
    o.location = pos
    o.rotation_euler = (Vector(alvo) - Vector(pos)).to_track_quat("-Z", "Y").to_euler()


def camera(centro, direcao, dist, sc):
    cam = bpy.data.objects.new("camera", bpy.data.cameras.new("camera"))
    bpy.context.collection.objects.link(cam)
    cam.data.lens, cam.data.sensor_width = 85, 36
    cam.data.clip_start, cam.data.clip_end = 0.001, 10  # o padrão (0,1 m) corta a peça pequena, vista de 5 cm
    cam.location = centro + Vector(direcao).normalized() * dist
    cam.rotation_euler = (centro - cam.location).to_track_quat("-Z", "Y").to_euler()
    sc.camera = cam
    return cam


def main():
    a = sys.argv[sys.argv.index("--") + 1:]
    saida, partes, amostras = a[0], json.loads(a[1]), int(a[2]) if len(a) > 2 else 48
    os.makedirs(saida, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    objs = []
    for p in partes:
        # arquivo: Y para cima; no Blender o "para cima" é Z. global_scale: mm -> m
        bpy.ops.wm.stl_import(filepath=p["stl"], global_scale=0.001, forward_axis="NEGATIVE_Z", up_axis="Y")
        o = bpy.context.selected_objects[0]
        o.data.materials.append(material(os.path.basename(p["stl"]), p["cor"], p["acabamento"]))
        bpy.ops.object.shade_smooth()
        objs.append(o)
    pts = [o.matrix_world @ v.co for o in objs for v in o.data.vertices]
    mn = Vector((min(v.x for v in pts), min(v.y for v in pts), min(v.z for v in pts)))
    mx = Vector((max(v.x for v in pts), max(v.y for v in pts), max(v.z for v in pts)))
    centro, raio = (mn + mx) / 2, max(mx.x - mn.x, mx.y - mn.y, mx.z - mn.z) / 2
    chao = bpy.data.objects.new("chao", bpy.data.meshes.new("chao"))
    chao.data.from_pydata([(-1, -1, 0), (1, -1, 0), (1, 1, 0), (-1, 1, 0)], [], [(0, 1, 2, 3)])
    fm = bpy.data.materials.new("fundo")
    fm.use_nodes = True
    fm.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.05, 0.05, 0.055, 1)
    chao.data.materials.append(fm)
    bpy.context.collection.objects.link(chao)
    chao.location.z = mn.z - 0.00005
    s = raio * 5
    softbox("principal", centro + Vector((-1.0, -0.8, 1.2)) * s, centro, s, s * 0.7, 45 * s * s)
    softbox("preenchimento", centro + Vector((1.1, -0.6, 0.5)) * s, centro, s, s * 0.5, 18 * s * s)
    softbox("topo", centro + Vector((0, 0, 1.4)) * s, centro, s * 0.8, s * 0.8, 22 * s * s)
    sc.world = bpy.data.worlds.new("estudio")
    sc.world.use_nodes = True
    sc.world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.22, 0.22, 0.23, 1)
    sc.world.node_tree.nodes["Background"].inputs["Strength"].default_value = 1.2
    sc.render.engine = "BLENDER_EEVEE"
    sc.render.resolution_x, sc.render.resolution_y = 960, 720
    sc.eevee.taa_render_samples = amostras
    sc.eevee.use_raytracing = True
    sc.view_settings.view_transform = "AgX"
    # cima: de cima com um pequeno desvio (a câmera olha para -Z; a direção de "cima" da imagem é +Y); lado: a 8 graus acima do horizonte
    for nome, direcao, dist in (("cima", (0.0, -0.05, 1.0), raio * 6.2), ("lado", (0.0, -math.cos(math.radians(8)), math.sin(math.radians(8))), raio * 6.2)):
        cam = camera(centro, direcao, dist, sc)
        sc.render.filepath = os.path.join(saida, nome + ".png")
        bpy.ops.render.render(write_still=True)
        bpy.data.objects.remove(cam)
    print("[peca] ok", saida, flush=True)


main()
