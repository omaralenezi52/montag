# مشاهد فيديو Wireshark. الأدوات المشتركة من projects/agent/blender/scenes.py و projects/trivy/scenes.py
src = open('projects/trivy/scenes.py', encoding='utf8').read()
exec(src[:src.index('def lattice():')])
S.cycles.samples = 72
CYAN, WHITE = (0.0, 0.55, 1.0), (0.8, 0.95, 1.0)

def emit(name, color, power):
    return mat(name, (0, 0, 0), 0, 0.5, color, power)

def link(a, b, r, m):
    a, b = Vector(a), Vector(b); d = b - a
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d.length, vertices=10, location=(a + b) / 2)
    o = bpy.context.object; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d.to_track_quat('Z', 'Y'); o.data.materials.append(m)
    return o

# 1: سيل باكتات داخل نفق يغرق الموديل
def flood():
    S.frame_end = 115; HOT = 70
    world((0.004, 0.01, 0.025), 0.2)
    m1, _ = emit('p1', MINT, 2.4); m2, _ = emit('p2', CYAN, 3.5); m3, _ = emit('p3', WHITE, 2)
    for m, n in ((m1, 2600), (m2, 900), (m3, 300)):
        items = []
        for _ in range(n):
            a = random.uniform(0, 2 * math.pi); r = random.uniform(1.1, 4.5) ** 1.0
            L = random.uniform(0.25, 1.6)
            items.append(((r * math.cos(a), random.uniform(-4, 62), r * math.sin(a)), (random.choice((0.03, 0.05, 0.08)), L, random.choice((0.03, 0.05)))))
        boxes(items, m)
    core, cb = mat('core', (0.02, 0.02, 0.03), 0.2, 0.25, MINT, 1.2); es, ec = cb.inputs['Emission Strength'], cb.inputs['Emission Color']
    bpy.ops.mesh.primitive_ico_sphere_add(radius=2.2, subdivisions=5, location=(0, 66, 0)); o = bpy.context.object; o.data.materials.append(core); bpy.ops.object.shade_smooth()
    for f, v, c in ((1, 1.2, MINT), (HOT - 8, 2.5, MINT), (HOT, 1, (1, 0.25, 0.1)), (HOT + 6, 6, RED), (HOT + 30, 3, RED)):
        key(es, f, v); ec.default_value = (*c, 1); ec.keyframe_insert('default_value', frame=f)
    ring, _ = emit('ring', WHITE, 5)
    for i, (rad, tilt) in enumerate(((3.2, 0.3), (3.9, -0.5), (4.6, 1.1))):
        bpy.ops.mesh.primitive_torus_add(major_radius=rad, minor_radius=0.025, major_segments=160, location=(0, 66, 0)); r = bpy.context.object; r.data.materials.append(ring)
        r.rotation_euler = (math.pi / 2 + tilt, tilt, 0); r.keyframe_insert('rotation_euler', frame=1); r.rotation_euler.z += 2.5 * (1 if i % 2 else -1); r.keyframe_insert('rotation_euler', frame=115)
    l = bpy.data.lights.new('r', 'POINT'); l.color = RED; l.shadow_soft_size = 1; lo = bpy.data.objects.new('r', l); lo.location = (0, 60, 0); lo.visible_volume_scatter = False; S.collection.objects.link(lo)
    for f, e in ((HOT, 0), (HOT + 5, 30000), (HOT + 30, 9000)): l.energy = e; l.keyframe_insert('energy', frame=f)
    fog((14, 80, 14), (0, 30, 0), 0.004)
    c = camera(26, 2.8, 10)
    look(c, 1, (0.4, -6, 0.3), (0, 30, 0), 0.1); look(c, 55, (0.1, 40, 0.1), (0, 66, 0), -0.25); look(c, 115, (0, 55.5, 0), (0, 66, 0), -0.35)
    for fr, v in ((1, 12), (55, 22), (115, 9)): c.data.dof.focus_distance = v; c.data.dof.keyframe_insert('focus_distance', frame=fr)

# 2: الفلتر: الضجيج يوقف عند الشبكة، والمفيد بس يعدي
def filter():
    S.frame_end = 92
    world((0.004, 0.01, 0.022), 0.15)
    grid, _ = emit('grid', MINT, 3); glass, _ = mat('glass', (0.6, 1, 0.85), 0, 0.04, glass=True)
    box('plane', (0, 0, 0), (7, 7, 0.04), glass)
    boxes([((x * 0.5, 0, 0.03), (0.018, 7, 0.018)) for x in range(-7, 8)] + [((0, y * 0.5, 0.03), (7, 0.018, 0.018)) for y in range(-7, 8)], grid)
    
    m = glow_mat('pk')
    bpy.ops.mesh.primitive_cube_add(size=0.2); base = bpy.context.object
    bv = base.modifiers.new('b', 'BEVEL'); bv.width = 0.03; bv.segments = 3
    bpy.ops.object.modifier_apply(modifier='b'); base.data.materials.append(m); me = base.data; bpy.data.objects.remove(base)
    GREY = (0.35, 0.42, 0.55)
    for i in range(300):
        good = i % 16 == 0
        p = Vector((random.uniform(-3.1, 3.1), random.uniform(-3.1, 3.1), random.uniform(0.6, 15)))
        speed = random.uniform(0.11, 0.15); hitf = int(p.z / speed) + 1
        o = bpy.data.objects.new('p', me); S.collection.objects.link(o)
        o.rotation_euler = [random.uniform(0, 3) for _ in range(3)]; o.keyframe_insert('rotation_euler', frame=1)
        col = MINT if good else (RED if random.random() < 0.35 else GREY)
        ckey(o, 1, col, 4 if good else 1.6)
        o.location = p; o.keyframe_insert('location', frame=1)
        o.location = Vector((p.x, p.y, 0.13)); o.keyframe_insert('location', frame=hitf)
        for fc in o.animation_data.action.fcurves if hasattr(o.animation_data.action, 'fcurves') else []:
            for k in fc.keyframe_points: k.interpolation = 'LINEAR'
        if good:
            ckey(o, hitf, MINT, 4); ckey(o, hitf + 2, MINT, 14); ckey(o, hitf + 10, MINT, 6)
            o.location = Vector((p.x * 0.15, p.y * 0.15, -6)); o.keyframe_insert('location', frame=hitf + 28)
        else:
            ckey(o, hitf, col, 1.6); ckey(o, hitf + 2, col, 8); o.scale = (1, 1, 1); o.keyframe_insert('scale', frame=hitf)
            o.scale = (0, 0, 0); o.keyframe_insert('scale', frame=hitf + 7)
            o.rotation_euler.z += 2; o.keyframe_insert('rotation_euler', frame=hitf + 7)
    area((-6, -6, 8), (0, 0, 0), 3, 300, (0.45, 0.7, 1), 6); area((6, 4, -4), (0, 0, 0), 4, 160, MINT, 4)
    fog((20, 20, 30), (0, 0, 2), 0.005)
    c = camera(30, 2.2, 9)
    look(c, 1, (-1.8, -8.4, 3.6), (0, 0, 1.2), 0.04); look(c, 92, (1.6, -7.0, 2.2), (0, 0, 0.2), -0.04)
    for fr, v in ((1, 9.2), (92, 7.4)): c.data.dof.focus_distance = v; c.data.dof.keyframe_insert('focus_distance', frame=fr)

# 3: لاب معزول داخل صندوق زجاج، والعالم الأحمر برا
def lab():
    S.frame_end = 100
    world((0.004, 0.008, 0.02), 0.15)
    glass, _ = mat('glass', (0.75, 1, 0.9), 0, 0.06, glass=True); edge, _ = emit('edge', MINT, 14)
    node, _ = emit('node', MINT, 6); wire, _ = emit('wire', CYAN, 4); hub, _ = emit('hub', WHITE, 9)
    box('cube', (0, 0, 1.6), (3.2, 3.2, 3.2), glass)
    E = 1.6
    boxes([((sx * E, sy * E, 1.6), (0.035, 0.035, 3.24)) for sx in (-1, 1) for sy in (-1, 1)] + [((sx * E, 0, 1.6 + sz * E), (0.035, 3.24, 0.035)) for sx in (-1, 1) for sz in (-1, 1)] + [((0, sy * E, 1.6 + sz * E), (3.24, 0.035, 0.035)) for sy in (-1, 1) for sz in (-1, 1)], edge)
    pts = [(0, 0, 1.6), (-0.9, -0.5, 2.3), (0.9, -0.4, 2.2), (-0.8, 0.6, 0.9), (0.8, 0.7, 1.0), (0.1, -0.9, 0.7), (0.2, 0.9, 2.5)]
    for i, p in enumerate(pts):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.2 if i == 0 else 0.11, location=p); s = bpy.context.object; s.data.materials.append(hub if i == 0 else node); bpy.ops.object.shade_smooth()
        if i: link(pts[0], p, 0.012, wire)
    floor, _ = mat('f', (0.01, 0.011, 0.014), 0, 0.12, coat=1); box('f', (0, 0, -0.05), (80, 80, 0.1), floor)
    rg, _ = emit('rg', RED, 1.4)
    boxes([((x * 1.5, 0, 0.005), (0.02, 80, 0.01)) for x in range(-26, 27) if abs(x) > 1] + [((0, y * 1.5, 0.005), (80, 0.02, 0.01)) for y in range(-26, 27) if abs(y) > 1], rg)
    rp, _ = emit('rp', RED, 5)
    for _ in range(90):
        a = random.uniform(0, 2 * math.pi); r = random.uniform(3.2, 12)
        boxes([((r * math.cos(a), r * math.sin(a), random.uniform(0.2, 4.5)), (0.06, 0.06, 0.06))], rp)
    area((-5, -6, 7), (0, 0, 1.6), 3, 500, (0.45, 0.7, 1), 3); area((5, 5, 5), (0, 0, 1.6), 3, 260, MINT, 3)
    pl = bpy.data.lights.new('h', 'POINT'); pl.energy = 120; pl.color = MINT; po = bpy.data.objects.new('h', pl); po.location = (0, 0, 1.6); S.collection.objects.link(po)
    fog((40, 40, 12), (0, 0, 5), 0.01)
    c = camera(32, 2.4, 9)
    for f, a in ((1, -1.25), (50, -1.6), (100, -1.95)):
        look(c, f, (11 * math.cos(a), 11 * math.sin(a), 3.6 - f * 0.006), (0, 0, 1.25), 0)

{'flood': flood, 'filter': filter, 'lab': lab}[SCENE]()
if STILLS:
    for f in STILLS:
        S.frame_set(f); S.render.filepath = f'{OUT}/{SCENE}-{f:03d}.png'; bpy.ops.render.render(write_still=True)
else:
    S.render.filepath = f'{OUT}/{SCENE}-'; bpy.ops.render.render(animation=True)
