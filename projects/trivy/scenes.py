# مشاهد Trivy. الأدوات المشتركة من scenes.py الأول
src = open('projects/agent/blender/scenes.py', encoding='utf8').read()
exec(src[:src.index('def corridor():')])
S.cycles.samples = 80

def glow_mat(name, rim=True):
    m, b = mat(name, (0.012, 0.014, 0.02), 0.7, 0.25, coat=0.6)
    nt = m.node_tree; N = nt.nodes
    oi, lw, p1, mu = N.new('ShaderNodeObjectInfo'), N.new('ShaderNodeLayerWeight'), N.new('ShaderNodeMath'), N.new('ShaderNodeMath')
    nt.links.new(oi.outputs['Color'], b.inputs['Emission Color'])
    lw.inputs['Blend'].default_value = 0.35; p1.operation = 'POWER'; p1.inputs[1].default_value = 2.2
    nt.links.new(lw.outputs['Facing'], p1.inputs[0]); mu.operation = 'MULTIPLY_ADD'
    nt.links.new(p1.outputs[0], mu.inputs[0]); mu.inputs[1].default_value = 2.0; mu.inputs[2].default_value = 0.012
    k = N.new('ShaderNodeMath'); k.operation = 'MULTIPLY'
    nt.links.new(mu.outputs[0], k.inputs[0]); nt.links.new(oi.outputs['Alpha'], k.inputs[1]); nt.links.new(k.outputs[0], b.inputs['Emission Strength'])
    return m

def ckey(o, f, c, a): o.color = (*c, a); o.keyframe_insert('color', frame=f)

def lattice():
    S.frame_end = 66; HIT = 25
    world((0.01, 0.02, 0.035), 0.15)
    m = glow_mat('cube')
    bpy.ops.mesh.primitive_cube_add(size=0.78); base = bpy.context.object
    bv = base.modifiers.new('b', 'BEVEL'); bv.width = 0.07; bv.segments = 4
    bpy.ops.object.modifier_apply(modifier='b'); bpy.ops.object.shade_smooth_by_angle(angle=0.6); base.data.materials.append(m)
    me = base.data; bpy.data.objects.remove(base)
    bad = Vector((1, -2, 1))
    for x in range(-3, 4):
        for y in range(-2, 3):
            for z in range(-5, 6):
                if random.random() < 0.12 and Vector((x, y, z)) != bad: continue
                o = bpy.data.objects.new('c', me); S.collection.objects.link(o)
                p = Vector((x, y, z)); d = (p - bad).length; o.location = p
                t = HIT + int(d * 4.2); live = random.uniform(0.25, 0.9)
                ckey(o, 1, MINT, live); ckey(o, max(2, t), MINT, live); ckey(o, t + 2, RED, 6 if d < 0.1 else 3.2); ckey(o, t + 12, RED, 4 if d < 0.1 else 0.9)
                o.keyframe_insert('location', frame=max(2, t)); o.keyframe_insert('rotation_euler', frame=max(2, t))
                dirn = (p - bad).normalized() if d else Vector((0, -0.9, 0))
                o.location = p + dirn * (0.5 if d else 1) * random.uniform(0.4, 1.0); o.rotation_euler = [random.uniform(-0.45, 0.45) for _ in range(3)]
                o.keyframe_insert('location', frame=t + 30); o.keyframe_insert('rotation_euler', frame=t + 30)
    l = bpy.data.lights.new('r', 'POINT'); l.color = RED; l.shadow_soft_size = 0.3; lo = bpy.data.objects.new('r', l); lo.visible_camera = False; lo.visible_volume_scatter = False; lo.location = bad + Vector((0, -1.1, 0)); S.collection.objects.link(lo)
    for f, e in ((HIT - 1, 0), (HIT + 2, 900), (HIT + 20, 260)): l.energy = e; l.keyframe_insert('energy', frame=f)
    area((-7, -7, 8), (0, 0, 0), 3, 900, (0.5, 0.8, 1), 6); area((7, 2, 3), (0, 0, 0), 2, 700, (0.1, 0.9, 0.6), 7)
    fog((24, 24, 24), (0, 0, 0), 0.012)
    c = camera(34, 1.8, 10)
    look(c, 1, (-6.5, -15, 5.5), (0, 0, 0), 0.12); look(c, HIT, (0.4, -9.2, 1.9), (0.8, -2, 0.9), 0.02); look(c, 66, (2.6, -13.5, -1.2), (0.2, 0, 0.2), -0.06)
    f = c.data.dof
    for fr, v in ((1, 14), (HIT, 6.6), (66, 11.5)): f.focus_distance = v; f.keyframe_insert('focus_distance', frame=fr)

def trivy():
    S.frame_end = 92; HIT = 57
    world((0.01, 0.02, 0.03), 0.1)
    metal, _ = mat('m', (0.75, 0.82, 0.85), 0.85, 0.3); edge, eb = mat('e', (0, 0, 0), 0, 0.5, MINT, 1)
    es = eb.inputs['Emission Strength']
    for f, v in ((1, 0.15), (HIT - 6, 0.35), (HIT - 1, 0.1), (HIT + 2, 22), (HIT + 14, 5)): key(es, f, v)
    import os; F = 'C:/Windows/Fonts/ariblk.ttf'
    font = bpy.data.fonts.load(F) if os.path.exists(F) else bpy.data.fonts.load('<builtin>')
    for dy, off, mt, ex in ((0, 0, metal, 0.22), (0.16, 0.022, edge, 0.02)):
        cu = bpy.data.curves.new('t', 'FONT'); cu.body = 'TRIVY'; cu.font = font; cu.size = 1.35; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'
        cu.extrude = ex; cu.offset = off; cu.bevel_depth = 0.022 if mt is metal else 0.004; cu.bevel_resolution = 4; cu.space_character = 1.04
        o = bpy.data.objects.new('t', cu); S.collection.objects.link(o); o.rotation_euler = (math.pi / 2, 0, 0); o.location = (0, dy, 0); cu.materials.append(mt)
    floor, _ = mat('f', (0.01, 0.011, 0.014), 0, 0.14, coat=1); box('f', (0, 0, -0.62), (60, 60, 0.1), floor)
    # ضوء طولي يمسح الحروف
    for x0, x1, a, b, w in ((-4, 4, 1, 34, 260), (4, -4, 26, 56, 320)):
        l = area((x0, -1.6, 1.3), (x0, 0, 0), 0.18, w, (0.6, 0.95, 0.9), 3)
        for f, x in ((a, x0), (b, x1)): l.location.x = x; l.keyframe_insert('location', frame=f)
    k = area((0, -5, 2.6), (0, 0, 0), 4, 0, (0.75, 1, 0.92), 2)
    for f, v in ((HIT - 1, 0), (HIT + 2, 900), (HIT + 14, 520)): k.data.energy = v; k.data.keyframe_insert('energy', frame=f)
    b = area((0, 5, 1.6), (0, 0, 0.2), 7, 14, MINT, 2); b.visible_glossy = False
    for f, v in ((1, 14), (HIT - 1, 14), (HIT + 2, 170), (HIT + 16, 70)): b.data.energy = v; b.data.keyframe_insert('energy', frame=f)
    ring, rb = mat('ring', (0, 0, 0), 0, 0.5, MINT, 8)
    bpy.ops.mesh.primitive_torus_add(major_radius=1, minor_radius=0.004, major_segments=200, location=(0, 0.35, 0)); r = bpy.context.object; r.rotation_euler = (math.pi / 2, 0, 0); r.data.materials.append(ring)
    for f, s in ((HIT - 1, 0.001), (HIT, 0.3), (HIT + 14, 6), (HIT + 35, 9)): r.scale = (s, s, 1); r.keyframe_insert('scale', frame=f)
    sp, sb = mat('sp', (0, 0, 0), 0, 0.5, MINT, 6)
    for _ in range(260):
        v = Vector((random.uniform(-2.2, 2.2), random.uniform(-0.3, 0.4), random.uniform(-0.4, 0.5)))
        bpy.ops.mesh.primitive_ico_sphere_add(radius=random.uniform(0.005, 0.016), subdivisions=1, location=v); o = bpy.context.object; o.data.materials.append(sp)
        o.scale = (0, 0, 0); o.keyframe_insert('scale', frame=HIT - 1); o.scale = (1, 1, 1); o.keyframe_insert('scale', frame=HIT)
        o.keyframe_insert('location', frame=HIT); e = v + Vector((v.x * 0.8, random.uniform(-2.5, 1.5), random.uniform(0.2, 3))); o.location = v.lerp(e, 0.75); o.keyframe_insert('location', frame=HIT + 10); o.location = e; o.keyframe_insert('location', frame=92)
    fog((30, 30, 8), (0, 0, 3), 0.012)
    c = camera(38, 1.4, 3)
    look(c, 1, (-2.6, -1.9, 0.25), (-1.2, 0, 0.05), 0.25); look(c, 30, (0.2, -1.8, 0.05), (0.5, 0, 0.1), 0.0); look(c, HIT - 4, (1.6, -2.6, 0.1), (1.0, 0, 0.1), -0.15)
    look(c, HIT + 5, (0.5, -8.5, 0.5), (0, 0, 0.3), 0); look(c, 92, (-0.4, -8.0, 0.7), (0, 0, 0.3), 0.02)
    f = c.data.dof
    for fr, v in ((1, 2.3), (30, 1.8), (HIT - 4, 2.6), (HIT + 5, 8.5), (92, 8.0)): f.focus_distance = v; f.keyframe_insert('focus_distance', frame=fr)

def containers():
    S.frame_end = 44
    world((0.01, 0.02, 0.035), 0.2)
    cols = [(0.02, 0.09, 0.16), (0.03, 0.12, 0.11), (0.08, 0.09, 0.11), (0.02, 0.05, 0.12)]
    mats = [mat(f'c{i}', c, 0.55, 0.38, coat=0.3)[0] for i, c in enumerate(cols)]
    frame_m, _ = mat('fr', (0.02, 0.022, 0.028), 0.8, 0.35)
    floor, _ = mat('f', (0.01, 0.011, 0.014), 0, 0.14, coat=1); box('f', (0, 0, -0.05), (60, 60, 0.1), floor)
    redm, rb = mat('bad', (0.25, 0.005, 0.01), 0.3, 0.4, RED, 0); rs = rb.inputs['Emission Strength']
    for f, v in ((1, 0), (21, 0), (23, 1.5), (34, 0.5)): key(rs, f, v)
    for x in (-1, 0, 1):
        for z in range(5):
            X, Z = x * 2.55 + (0.15 if z % 2 else -0.1), z * 1.22 + 0.6
            mm = redm if (x, z) == (0, 2) else mats[(x * 2 + z * 3) % 4]
            boxes([((X, 0, Z), (2.36, 2.2, 1.08))], mm)
            boxes([((X - 1.12 + i * 0.16, -1.12, Z), (0.07, 0.09, 0.98)) for i in range(15)], mm)  # تموج الصاج
            boxes([((X + sx * 1.2, -1.14, Z), (0.1, 0.12, 1.16)) for sx in (-1, 1)] + [((X, -1.14, Z + sz * 0.55), (2.45, 0.12, 0.08)) for sz in (-1, 1)], frame_m)
    scan, _ = mat('scan', (0, 0, 0), 0, 0.5, MINT, 26)
    o = box('s', (0, -1.6, 0), (9, 0.03, 0.03), scan)
    l = area((0, -1.9, 0), (0, 0, 0), 9, 420, MINT, 0.15)
    for f, z in ((1, 6.8), (40, -0.3)):
        o.location.z = z; o.keyframe_insert('location', frame=f); l.location.z = z; l.keyframe_insert('location', frame=f)
    r = area((0, -3, 3), (0, 0, 3), 1, 0, RED)
    for f, v in ((21, 0), (23, 160), (34, 60)): r.data.energy = v; r.data.keyframe_insert('energy', frame=f)
    area((-7, -7, 8), (0, 0, 3), 3, 620, (0.5, 0.75, 1), 5); area((6, 3, 8), (0, 0, 3), 3, 700, (0.1, 0.8, 0.6), 5)
    fog((30, 20, 14), (0, 0, 6), 0.02)
    c = camera(36, 2.2, 11)
    look(c, 1, (-3.6, -11.5, 1.2), (0, 0, 3.0), 0.08); look(c, 44, (1.4, -9.6, 3.4), (0, 0, 3.1), -0.02)

{'lattice': lattice, 'trivy': trivy, 'containers': containers}[SCENE]()
if STILLS:
    for f in STILLS:
        S.frame_set(f); S.render.filepath = f'{OUT}/{SCENE}-{f:03d}.png'; bpy.ops.render.render(write_still=True)
else:
    S.render.filepath = f'{OUT}/{SCENE}-'; bpy.ops.render.render(animation=True)
