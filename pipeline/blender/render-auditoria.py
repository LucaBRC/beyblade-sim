# claude---(leva-cores)
# Blender sem janela:  blender -b --factory-startup -P render-auditoria.py -- <pasta-de-glb> <pasta-de-saida> [amostras] [bey ...]
# Para cada glb da pasta (ou só os beys nomeados), renderiza 3 vistas num processo só (cima, lado, 3/4), 960x540,
# em <saida>/<bey>/{cima,lado,tres-quartos}.png. É a conferência de cor e emblema da leva-cores.
import math
import os
import sys

import bpy
import gpu
from mathutils import Vector

VISTAS = {"cima": (0.0, 89.0, 0.19), "lado": (20.0, 6.0, 0.22), "tres-quartos": (30.0, 32.0, 0.205)}


def luz(nome, pos, alvo, l, a, p):
    d = bpy.data.lights.new(nome, "AREA")
    d.shape, d.size, d.size_y, d.energy = "RECTANGLE", l, a, p
    o = bpy.data.objects.new(nome, d)
    bpy.context.collection.objects.link(o)
    o.location = pos
    o.rotation_euler = (Vector(alvo) - Vector(pos)).to_track_quat("-Z", "Y").to_euler()


def renderizar(glb, saida, amostras):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=glb)
    sc = bpy.context.scene
    zs = [(o.matrix_world @ v.co).z for o in bpy.data.objects if o.type == "MESH" for v in o.data.vertices]
    centro = Vector((0, 0, (max(zs) + min(zs)) / 2))
    chao = bpy.data.objects.new("chao", bpy.data.meshes.new("chao"))
    chao.data.from_pydata([(-3, -3, 0), (3, -3, 0), (3, 3, 0), (-3, 3, 0)], [], [(0, 1, 2, 3)])
    m = bpy.data.materials.new("fundo")
    m.use_nodes = True
    n = m.node_tree.nodes["Principled BSDF"]
    n.inputs["Base Color"].default_value = (0.12, 0.12, 0.12, 1)
    n.inputs["Roughness"].default_value = 0.45
    chao.data.materials.append(m)
    bpy.context.collection.objects.link(chao)
    chao.location.z = -0.0001
    # luz de conferência de cor: sol oblíquo e fraco + céu; nada em cima do bey (o softbox de topo espelha na face e a lava)
    sol = bpy.data.objects.new("sol", bpy.data.lights.new("sol", "SUN"))
    sol.data.energy = 3.0
    sol.rotation_euler = (math.radians(55), 0, math.radians(-35))
    bpy.context.collection.objects.link(sol)
    cam = bpy.data.objects.new("camera", bpy.data.cameras.new("camera"))
    bpy.context.collection.objects.link(cam)
    cam.data.lens, cam.data.sensor_width = 85, 36
    sc.camera = cam
    sc.world = bpy.data.worlds.new("estudio")
    sc.world.use_nodes = True
    sc.world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.22, 0.22, 0.23, 1)
    sc.world.node_tree.nodes["Background"].inputs["Strength"].default_value = 2.4
    sc.render.engine = "BLENDER_EEVEE"
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 960, 540, 100
    sc.eevee.taa_render_samples = amostras
    sc.eevee.use_raytracing = True
    sc.view_settings.view_transform = "Standard"  # sem curva de filme: a cor da textura sai como é
    os.makedirs(saida, exist_ok=True)
    for nome, (az, el, dist) in VISTAS.items():
        a, e = math.radians(az), math.radians(el)
        cam.location = centro + Vector((-math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))) * dist
        cam.rotation_euler = (centro - cam.location).to_track_quat("-Z", "Y").to_euler()
        sc.render.filepath = os.path.abspath(os.path.join(saida, nome + ".png"))
        bpy.ops.render.render(write_still=True)


def main():
    a = sys.argv[sys.argv.index("--") + 1:]
    pasta, saida = a[0], a[1]
    amostras = int(a[2]) if len(a) > 2 else 24
    beys = a[3:] or sorted(f[:-4] for f in os.listdir(pasta) if f.endswith(".glb"))
    gpu.init()
    for b in beys:
        renderizar(os.path.join(pasta, b + ".glb"), os.path.join(saida, b), amostras)
        print("[modelos]", b, flush=True)


main()
