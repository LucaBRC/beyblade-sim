# claude---(leva-dump-combos) cópia de render-bey.py com a câmera proporcional ao tamanho da peça (render de conferência das peças soltas)
# Blender sem janela:  blender -b --factory-startup -P render-bey.py -- <bey.glb> <saida.png> [amostras]
# Importa o .glb gerado (então o PNG mostra o que o glb carrega) e renderiza 1280x720 no Eevee, na GPU, com luz de estúdio
# (softboxes que aparecem no zinco), fundo neutro e a câmera de produto: de cima e de lado, bey parado.
import json
import math
import os
import sys
import time

import bpy
import gpu
from mathutils import Vector

sys.dont_write_bytecode = True


def log(*a):
    print("[modelos]", *a, flush=True)


# claude---(oficina-visual) a conferência lavava os adesivos escuros (o laranja 247,113,33 saía creme, o preto cinza): o brilho especular das
# superfícies não metálicas (o adesivo da face é plástico liso) e o softbox de topo, que o espelha, somavam branco. Só o render de conferência: o glb não muda.
ESPECULAR = float(os.environ.get("RENDER_ESPECULAR", "0.08"))  # Specular IOR Level (padrão do Blender 0,5)
LUZ_TOPO = float(os.environ.get("RENDER_TOPO", "0.5"))  # energia do softbox de topo (era 3)
EXPOSICAO = float(os.environ.get("RENDER_EXPOSICAO", "-1.8"))  # EV da cena: com as luzes de estúdio o claro estourava (G de 166 a 231, o laranja saía creme)
TRANSFORMACAO = os.environ.get("RENDER_TRANSFORMACAO", "Standard")  # o AgX comprime o claro em direção ao branco e tira a saturação: a conferência de cor usa Standard
# medido na face do Sagittario (textura 255,166,49, S 0,81): antes (AgX, tudo igual) 255,231,208 S 0,18; só especular e topo 253,216,182 S 0,28; com estas três: 255,179,56 S 0,78


def suavizar_especular():
    """Baixa o especular dos materiais dielétricos opacos (os metais e o policarbonato translúcido ficam como estão)."""
    for m in bpy.data.materials:
        n = m.node_tree.nodes.get("Principled BSDF") if m.use_nodes else None
        if n and n.inputs["Metallic"].default_value < 0.5 and n.inputs["Transmission Weight"].default_value < 0.1:
            n.inputs["Specular IOR Level"].default_value = ESPECULAR


def material_fundo(cor, rug):
    m = bpy.data.materials.new("fundo")
    m.use_nodes = True
    n = m.node_tree.nodes["Principled BSDF"]
    n.inputs["Base Color"].default_value = (cor, cor, cor, 1)
    n.inputs["Roughness"].default_value = rug
    return m


def softbox(nome, pos, alvo, largura, altura, potencia):
    luz = bpy.data.lights.new(nome, "AREA")
    luz.shape, luz.size, luz.size_y, luz.energy = "RECTANGLE", largura, altura, potencia
    o = bpy.data.objects.new(nome, luz)
    bpy.context.collection.objects.link(o)
    o.location = pos
    o.rotation_euler = (Vector(alvo) - Vector(pos)).to_track_quat("-Z", "Y").to_euler()
    return o


def renderizar(glb, png, extra):
    amostras = int(extra[0]) if extra else 48
    escala = int(extra[1]) if len(extra) > 1 else 100  # % da resolução, só para provas rápidas
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=glb)
    suavizar_especular()  # claude---(oficina-visual)
    sc = bpy.context.scene
    gpu.init()
    log("GPU:", gpu.platform.renderer_get(), gpu.platform.backend_type_get())

    # altura do bey (z, Blender) e centro: a câmera e as luzes se medem por ele
    zs = [(o.matrix_world @ v.co).z for o in bpy.data.objects if o.type == "MESH" for v in o.data.vertices]
    topo, centro = max(zs), Vector((0, 0, (max(zs) + min(zs)) / 2))

    chao = bpy.data.objects.new("chao", bpy.data.meshes.new("chao"))
    chao.data.from_pydata([(-3, -3, 0), (3, -3, 0), (3, 3, 0), (-3, 3, 0)], [], [(0, 1, 2, 3)])
    chao.data.materials.append(material_fundo(0.12, 0.45))
    bpy.context.collection.objects.link(chao)
    chao.location.z = -0.0001  # a ponta apoia no chão

    # softboxes: principal à esquerda e acima, preenchimento à direita, contraluz e topo (dão o brilho no zinco)
    softbox("principal", (-0.30, -0.25, 0.30), centro, 0.28, 0.20, 6)
    softbox("preenchimento", (0.32, -0.20, 0.14), centro, 0.30, 0.16, 2.5)
    softbox("contraluz", (0.05, 0.32, 0.20), centro, 0.30, 0.10, 5)
    softbox("topo", (0.0, 0.0, 0.34), centro, 0.18, 0.18, LUZ_TOPO)  # claude---(oficina-visual) era 3

    cam = bpy.data.objects.new("camera", bpy.data.cameras.new("camera"))
    bpy.context.collection.objects.link(cam)
    cam.data.lens, cam.data.sensor_width = 85, 36
    cam.data.clip_start = 0.005  # claude---(leva-dump-combos) a câmera chega a 6 cm da peça
    # claude---(modelos-novos) az e el opcionais (graus, 3o e 4o argumento depois da escala): vista de lado/de baixo para conferir a montagem
    az = math.radians(float(extra[2])) if len(extra) > 2 else math.radians(30)
    el = math.radians(float(extra[3])) if len(extra) > 3 else math.radians(30)
    ext = max(max(zs) - min(zs), max(max(abs((o.matrix_world @ v.co).x), abs((o.matrix_world @ v.co).y)) for o in bpy.data.objects if o.type == "MESH" and o.name != "chao" for v in o.data.vertices) * 2)
    dist = 0.205 * max(0.5, ext / 0.03)  # claude---(leva-dump-combos) peça solta: a câmera chega perto (o bey de 50 mm fica em 0,205 m)
    cam.location = centro + Vector((-math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))) * dist
    cam.rotation_euler = (centro - cam.location).to_track_quat("-Z", "Y").to_euler()
    sc.camera = cam

    sc.world = bpy.data.worlds.new("estudio")
    sc.world.use_nodes = True
    sc.world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.22, 0.22, 0.23, 1)
    sc.world.node_tree.nodes["Background"].inputs["Strength"].default_value = 1.2

    sc.render.engine = "BLENDER_EEVEE"
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1280, 720, escala
    sc.eevee.taa_render_samples = amostras
    sc.eevee.use_raytracing = True
    sc.eevee.use_shadows = True
    sc.view_settings.view_transform = TRANSFORMACAO  # claude---(oficina-visual) era "AgX" com o look "AgX - Medium High Contrast"
    sc.view_settings.look = "None"
    sc.view_settings.exposure = EXPOSICAO  # claude---(oficina-visual)
    sc.render.filepath = os.path.abspath(png)
    sc.render.image_settings.file_format = "PNG"
    t0 = time.time()
    bpy.ops.render.render(write_still=True)
    log("png:", png, f"{time.time() - t0:.0f} s,", f"(topo do bey {topo * 1000:.1f} mm)")


def main():
    glb, png = sys.argv[sys.argv.index("--") + 1:][:2]
    extra = sys.argv[sys.argv.index("--") + 3:]
    if glb.endswith(".json"):  # claude---(oficina-visual) lote: [[glb, png], ...] num só Blender (a folha-contato das peças)
        for g, p in json.load(open(glb)):
            renderizar(g, p, extra)
    else:
        renderizar(glb, png, extra)


main()
