# claude---(modelos-glb)
# Blender sem janela:  blender -b --factory-startup -P montar-bey.py -- <manifesto.json> <saida.glb> <variante a|b|c>
# Leva as 5 peças de um bey (OBJ do dump em mm, ou o STL da ponta RF) a um .glb em METROS, Y para cima, origem no eixo
# de giro, um nó por peça com o id da peça. O nó leva a translação em y da pilha da física; a malha fica no quadro da peça.
import json
import math
import os
import sys

import bmesh
import bpy

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import emblema  # noqa: E402  claude---(cores-3)
import materiais  # noqa: E402
import paleta  # noqa: E402  claude---(cores-reais)

EIXOS = dict(forward_axis="NEGATIVE_Z", up_axis="Y")  # OBJ/STL Y para cima -> Blender Z para cima (o glTF volta a Y)
MM = 0.001


def log(*a):
    print("[modelos]", *a, flush=True)


def importar(peca):
    """Importa o arquivo da peça e devolve os objetos criados, em metros e com as transformações aplicadas."""
    antes = set(bpy.data.objects)
    if peca["arquivo"].lower().endswith(".stl"):
        bpy.ops.wm.stl_import(filepath=peca["arquivo"], global_scale=MM, **EIXOS)
    else:
        bpy.ops.wm.obj_import(filepath=peca["arquivo"], global_scale=MM, **EIXOS)
    novos = [o for o in bpy.data.objects if o not in antes]
    bpy.ops.object.select_all(action="DESELECT")
    for o in novos:
        o.select_set(True)
    bpy.context.view_layer.objects.active = novos[0]
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return novos


def limpar(o):
    """Solda vértices coincidentes (0,1 micrômetro), tira solto e degenerado. Não mexe nas faces nem nas normais."""
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-7)
    bmesh.ops.dissolve_degenerate(bm, dist=1e-9, edges=bm.edges)
    soltos = [v for v in bm.verts if not v.link_faces]
    bmesh.ops.delete(bm, geom=soltos, context="VERTS")
    bm.to_mesh(o.data)
    bm.free()


def simplificar(obj, alvo=12000):
    """O STL imprimível tem ~100 mil faces (a ponta é lisa): reduz por colapso de arestas, só se passar de `alvo`."""
    n = len(obj.data.polygons)
    if n <= alvo * 2:
        return
    mod = obj.modifiers.new("simplificar", "DECIMATE")
    mod.ratio = alvo / n
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=mod.name)


def empurrar(o, d):
    """claude---(cores-reais) adesivo da clear wheel: o jogo o põe 0,1 mm por dentro; sai d pela normal."""
    for v in o.data.vertices:
        v.co += v.normal * d


def borracha_embaixo(obj, extra, variante):
    """claude---(cores-reais) ponta RF: as faces abaixo de `borracha_ate_mm` (base em 0) viram a borracha."""
    mat = materiais.criar(f"{obj.name}-borracha", "ponta", extra["cor_borracha"], variante, borracha=True)
    obj.data.materials.append(mat)
    k = len(obj.data.materials) - 1
    for f in obj.data.polygons:
        if f.center.z < extra["borracha_ate_mm"] * MM:
            f.material_index = k


def montar_peca(peca, variante, bey):
    """Um objeto por peça: materiais por malha, limpeza, (STL) recentrado, nome = id, y da pilha."""
    pasta = os.path.dirname(peca["arquivo"])
    mtl_arq = os.path.splitext(peca["arquivo"])[0] + ".mtl"
    mtl = materiais.lerp_mtl(mtl_arq) if os.path.exists(mtl_arq) else {}
    objetos = importar(peca)
    if peca.get("escala"):  # claude---(modelos-novos) F:D: malha do X:D na medida da física; em torno do eixo (origem)
        h, v = peca["escala"]["h"], peca["escala"]["v"]
        for o in objetos:  # Blender: x, y = plano horizontal (x e z do OBJ); z = altura (y do OBJ)
            for vert in o.data.vertices:
                vert.co.x *= h; vert.co.y *= h; vert.co.z *= v
    extra =paleta.da_peca(bey, peca["id"])  # claude---(cores-reais)
    for o in objetos:
        limpar(o)
        nome_mtl = o.data.materials[0].name.split(".")[0] if o.data.materials else peca["id"]
        mat = materiais.material_da_malha(pasta, mtl, nome_mtl, o.name.split(".")[0], peca["categoria"], variante,
                                          peca.get("malhaBorracha"), extra)
        o.data.materials.clear()
        o.data.materials.append(mat)
        if peca["categoria"] == "clearWheel" and materiais.eh_estampa(nome_mtl):  # claude---(leva-cores)
            empurrar(o, 0.2 * MM)
    bpy.ops.object.select_all(action="DESELECT")
    for o in objetos:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objetos[0]
    if len(objetos) > 1:
        bpy.ops.object.join()
    obj = bpy.context.view_layer.objects.active
    if peca["recentrar"]:  # STL: x/y pelo centro da caixa, base em z = 0 (o mesmo que `recentrar` do pipeline)
        xs = [v.co for v in obj.data.vertices]
        dx = -(min(c.x for c in xs) + max(c.x for c in xs)) / 2
        dy = -(min(c.y for c in xs) + max(c.y for c in xs)) / 2
        dz = -min(c.z for c in xs)
        for v in obj.data.vertices:
            v.co.x += dx; v.co.y += dy; v.co.z += dz
    simplificar(obj)
    if "borracha_ate_mm" in extra:
        borracha_embaixo(obj, extra, variante)
    if "emblema" in extra:  # claude---(cores-3) face STL sem textura: o adesivo do emblema sobre o topo
        emblema.por(obj, extra["emblema"])
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(35))
    obj.name = obj.data.name = peca["id"]
    if peca.get("assar"):  # claude---(oficina-visual) glb de peça solta: o dyM vai nos vértices, o nó fica em 0 (quadro da geometria)
        for v in obj.data.vertices:
            v.co.z += peca["dyM"]
        obj.location = (0.0, 0.0, 0.0)
    else:
        obj.location = (0.0, 0.0, peca["dyM"])
    return obj


def altura(obj):
    zs = [obj.matrix_world @ v.co for v in obj.data.vertices]
    return min(c.z for c in zs), max(c.z for c in zs)


def main():
    manifesto_arq, saida, variante = sys.argv[sys.argv.index("--") + 1:][:3]
    m = json.load(open(manifesto_arq))
    # claude---(oficina-visual) manifesto com "lote": uma lista de {bey, saida, pecas}, um glb por item, num só Blender (peças soltas)
    for item in m.get("lote", [m]):
        montar_e_exportar(item, item.get("saida", saida), variante)


def montar_e_exportar(m, saida, variante):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.unit_settings.system = "METRIC"
    bpy.context.scene.unit_settings.scale_length = 1.0
    objetos = [montar_peca(p, variante, m["bey"]) for p in m["pecas"]]
    bpy.context.view_layer.update()
    for o in objetos:
        z0, z1 = altura(o)
        log(f"{o.name}: y = [{z0 * 1000:.2f}, {z1 * 1000:.2f}] mm, {len(o.data.polygons)} faces, "
            f"{len(o.data.materials)} materiais")
    bpy.ops.object.select_all(action="DESELECT")
    for o in objetos:
        o.select_set(True)
    os.makedirs(os.path.dirname(saida), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=saida, export_format="GLB", use_selection=True, export_yup=True,
                              export_apply=True, export_cameras=False, export_lights=False,
                              export_materials="EXPORT")
    log("glb:", saida)


main()
