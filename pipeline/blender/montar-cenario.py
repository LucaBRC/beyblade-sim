# claude---(leva-lancador-cenario)
# Blender sem janela:  blender -b --factory-startup -P montar-cenario.py -- <cenario.obj> <saida.glb> <metros por unidade do OBJ>
# Leva um cenário `bg*` do 3DS (OBJ do dump, convertido por dump-3ds/_scripts/bcres2obj.py) a um .glb com as texturas embutidas, Y para cima,
# o eixo do estádio em x = z = 0 e o chão em y = 0. A escala (m por unidade do OBJ) vem do chamador (pipeline/gerar-cena.ts), que
# normaliza o raio da parede/chão de cada cenário para 1 m: a tela escala o glb para envolver o estádio. Nada de física.
# Sem limpeza de malha e sem decimar: são 262 a 646 vértices. As texturas são opacas (alfa 255 em todas as 21 PNG).
import os
import sys

import bpy
import numpy as np

EIXOS = dict(forward_axis="NEGATIVE_Z", up_axis="Y")  # OBJ Y para cima (o mesmo de montar-bey.py)


def log(*a):
    print("[modelos]", *a, flush=True)


def main():
    obj, saida, escala = sys.argv[sys.argv.index("--") + 1:][:3]
    escala = float(escala)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.wm.obj_import(filepath=obj, global_scale=escala, **EIXOS)
    objetos = [o for o in bpy.data.objects if o.type == "MESH"]
    bpy.ops.object.select_all(action="DESELECT")
    for o in objetos:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objetos[0]
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    # o conversor grava os PNG de cabeça para baixo em relação ao vt do OBJ (o céu aparece embaixo e o horizonte da cidade de ponta-cabeça):
    # inverte cada imagem na vertical, e o horizonte do cenário fica em pé (a parede tem o chão embaixo, v = 0)
    for img in bpy.data.images:
        if img.size[0] == 0:
            continue
        w, h = img.size
        px = np.empty(w * h * 4, dtype=np.float32)
        img.pixels.foreach_get(px)
        img.pixels.foreach_set(px.reshape(h, w * 4)[::-1].reshape(-1))
        img.update()
        img.pack()
    for o in objetos:
        o.name = o.data.name = o.name.split(".")[0]
        for m in o.data.materials:
            n = m.node_tree.nodes.get("Principled BSDF") if m.use_nodes else None
            if n:  # sem brilho: o 3DS não tem luz nesses fundos
                n.inputs["Roughness"].default_value = 1.0
                n.inputs["Specular IOR Level"].default_value = 0.0
        log(f"{o.name}: {len(o.data.vertices)} vértices, {len(o.data.polygons)} faces, {len(o.data.materials)} materiais")
    cs = [o.matrix_world @ v.co for o in objetos for v in o.data.vertices]
    log("caixa (m): x %.3f..%.3f y %.3f..%.3f z %.3f..%.3f" % (
        min(c.x for c in cs), max(c.x for c in cs), min(c.z for c in cs), max(c.z for c in cs), min(c.y for c in cs), max(c.y for c in cs)))
    os.makedirs(os.path.dirname(saida), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=saida, export_format="GLB", use_selection=True, export_yup=True, export_apply=True,
                              export_cameras=False, export_lights=False, export_materials="EXPORT", export_image_format="AUTO")
    log("glb:", saida)


main()
