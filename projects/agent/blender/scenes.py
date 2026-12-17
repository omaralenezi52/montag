import bpy, sys, math, random
from mathutils import Vector
args = sys.argv[sys.argv.index('--') + 1:]
SCENE, OUT = args[0], args[1]
STILLS = [int(x) for x in args[2].split(',')] if len(args) > 2 and args[2] != 'all' else None
SCALE = int(args[3]) if len(args) > 3 else 100
random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
p = bpy.context.preferences
p.addons['cycles'].preferences.compute_device_type = 'OPTIX'
p.addons['cycles'].preferences.get_devices()
for d in p.addons['cycles'].preferences.devices: d.use = d.type == 'OPTIX'
S.render.engine = 'CYCLES'
S.cycles.device = 'GPU'
S.cycles.samples = 110
S.cycles.use_denoising = True
S.cycles.denoiser = 'OPTIX'
S.cycles.max_bounces = 7
S.cycles.sample_clamp_indirect = 6
S.render.use_persistent_data = True
S.render.resolution_x, S.render.resolution_y, S.render.resolution_percentage = 1080, 1920, SCALE
S.render.fps = 30
S.render.use_motion_blur = True
S.render.motion_blur_shutter = 0.5
S.view_settings.view_transform = 'AgX'
S.view_settings.look = 'AgX - High Contrast'
S.render.image_settings.file_format = 'PNG'
W = bpy.data.worlds.new('w'); S.world = W
W.use_nodes = True
MINT, RED, BLUE = (0.03, 1.0, 0.42), (1.0, 0.02, 0.035), (0.05, 0.25, 1.0)

def world(color, strength, fog=0.0):
    nt = W.node_tree
    bg = next(n for n in nt.nodes if n.type == 'BACKGROUND')
    bg.inputs[0].default_value = (*color, 1); bg.inputs[1].default_value = strength

def mat(name, color=(0.8,) * 3, metal=0.0, rough=0.4, emit=None, power=0.0, glass=False, coat=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = coat
    if glass:
        b.inputs['Transmission Weight'].default_value = 1; b.inputs['IOR'].default_value = 1.45
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = power
    return m, b

def key(sock, frame, value):
    sock.default_value = value; sock.keyframe_insert('default_value', frame=frame)

def box(name, loc, size, m, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object; o.name = name; o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 4
        bpy.ops.object.shade_smooth_by_angle(angle=0.6)
    o.data.materials.append(m)
    return o

def boxes(items, m):
    # مجسم واحد لآلاف القطع، أسرع بكثير من قطعة قطعة
    v, f = [], []
    for (x, y, z), (a, b, c) in items:
        n = len(v)
        v += [(x + i * a / 2, y + j * b / 2, z + k * c / 2) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)]
        f += [tuple(n + q for q in t) for t in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3))]
    me = bpy.data.meshes.new('m'); me.from_pydata(v, [], f); me.materials.append(m)
    S.collection.objects.link(bpy.data.objects.new('m', me))

def area(loc, target, size, power, color, sy=None):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = power; l.color = color; l.size = size
    if sy: l.shape = 'RECTANGLE'; l.size_y = sy
    o = bpy.data.objects.new('a', l); S.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    o.visible_camera = False; o.visible_transmission = False; o.visible_volume_scatter = True
    return o

def camera(lens, fstop, focus):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); S.collection.objects.link(o); S.camera = o
    c.lens = lens; c.sensor_fit = 'VERTICAL'; c.sensor_height = 36
    c.dof.use_dof = True; c.dof.aperture_fstop = fstop; c.dof.focus_distance = focus
    return o

def look(o, frame, loc, target, roll=0):
    o.location = loc
    q = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y')
    o.rotation_mode = 'QUATERNION'
    from mathutils import Quaternion
    o.rotation_quaternion = q @ Quaternion((0, 0, 1), roll)
    o.keyframe_insert('location', frame=frame); o.keyframe_insert('rotation_quaternion', frame=frame)

def fog(size, loc, density, aniso=0.5):
    m = bpy.data.materials.new('fog'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    v = nt.nodes.new('ShaderNodeVolumeScatter'); v.inputs['Density'].default_value = density; v.inputs['Anisotropy'].default_value = aniso
    o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(v.outputs[0], o.inputs['Volume'])
    box('fog', loc, size, m)
    S.cycles.volume_bounces = 0

def corridor():
    S.frame_end = 66
    world((0.02, 0.04, 0.1), 0.15)
    body, _ = mat('body', (0.012, 0.014, 0.02), 0.9, 0.32)
    panel, _ = mat('panel', (0.03, 0.034, 0.045), 0.9, 0.42)
    floor, _ = mat('floor', (0.01, 0.011, 0.014), 0.1, 0.12, coat=1)
    box('floor', (0, 14, -0.05), (8, 44, 0.1), floor); box('ceil', (0, 14, 3.45), (8, 44, 0.1), body)
    N = 16; racks, units = [], []
    for i in range(N):
        y = i * 1.3
        led, b = mat(f'led{i}', (0, 0, 0), 0, 0.5, MINT, 5)
        t = 8 + (N - i) * 2.4  # الخطر يقرب من الكاميرا
        e, st = b.inputs['Emission Color'], b.inputs['Emission Strength']
        key(e, t, (*MINT, 1)); key(e, t + 2, (*RED, 1)); key(st, t, 5); key(st, t + 2, 45); key(st, t + 9, 9)
        lights = []
        for s in (-1, 1):
            x = s * 1.75
            racks.append(((x, y, 1.45), (1.1, 1.18, 2.9)))
            for u in range(17):
                z = 0.18 + u * 0.16
                units.append(((x - s * 0.56, y, z), (0.04, 1.06, 0.135)))
                for k in range(random.randint(2, 6)):
                    lights.append(((x - s * 0.585, y - 0.45 + k * 0.055, z + 0.02), (0.012, 0.03, 0.016)))
                if random.random() < 0.35:
                    lights.append(((x - s * 0.585, y + 0.2, z), (0.012, 0.42, 0.012)))
            # شريط طولي على حافة كل خزانة
            lights.append(((x - s * 0.555, y + 0.62, 1.45), (0.02, 0.018, 2.8)))
        boxes(lights, led)
        if i % 2 == 0:
            tube, tb = mat(f'tube{i}', (0, 0, 0), 0, 0.5, (0.35, 0.6, 1.0), 7)
            q = tb.inputs['Emission Strength']; c = tb.inputs['Emission Color']
            key(q, t, 7); key(q, t + 1, 0); key(q, t + 3, 10); key(c, t + 1, (0.35, 0.6, 1, 1)); key(c, t + 2, (*RED, 1))
            box('tube', (0, y, 3.36), (1.1, 0.05, 0.04), tube)
    boxes(racks, body); boxes(units, panel)
    a = area((0, 23, 1.7), (0, 0, 1.4), 3, 900, RED)
    a.data.energy = 0; a.data.keyframe_insert('energy', frame=6); a.data.energy = 700; a.data.keyframe_insert('energy', frame=20)
    fog((7.8, 43, 3.4), (0, 14, 1.7), 0.035)
    c = camera(26, 2.0, 6)
    look(c, 1, (0.0, -2.6, 0.75), (0, 10, 1.75), 0.05); look(c, 66, (0.1, 3.2, 1.0), (0, 14, 1.65), -0.03)

def graph():
    S.frame_end = 78
    D = 36  # فريم "ماتت"
    world((0.02, 0.05, 0.12), 0.2)
    bpy.ops.rigidbody.world_add(); S.rigidbody_world.substeps_per_frame = 12; S.rigidbody_world.point_cache.frame_end = 78
    shell, _ = mat('shell', (0.02, 0.023, 0.032), 0.65, 0.28, coat=0.6)
    floor, _ = mat('floor', (0.012, 0.013, 0.017), 0.0, 0.16, coat=1)
    f = box('floor', (0, 2, -0.1), (40, 40, 0.2), floor)
    def body(o, kind, mass=1.0):
        bpy.context.view_layer.objects.active = o; o.select_set(True)
        bpy.ops.rigidbody.object_add(type=kind); r = o.rigid_body
        r.friction = 0.6; r.restitution = 0.25; r.mass = mass; o.select_set(False)
        if kind == 'ACTIVE':
            r.kinematic = True; r.keyframe_insert('kinematic', frame=D); r.kinematic = False; r.keyframe_insert('kinematic', frame=D + 1 + random.randint(0, 5))
    body(f, 'PASSIVE')
    pos = [(-1.15, 4.3), (0.25, 4.75), (1.25, 3.95), (-0.35, 3.45), (-1.3, 2.75), (0.8, 2.75), (-0.2, 2.1), (1.3, 1.75), (-1.2, 1.45), (0.35, 1.0)]
    cols = [(0.02, 0.55, 1.0), (1.0, 0.35, 0.03), (0.55, 0.12, 1.0)]
    def dying(name, color, power):
        m, b = mat(name, (0, 0, 0), 0, 0.5, color, power); s = b.inputs['Emission Strength']
        for fr, k in ((1, 1), (D - 9, 1), (D - 7, 0.15), (D - 5, 1), (D - 3, 0.1), (D - 1, 1.6), (D + 1, 0)): key(s, fr, power * k)
        return m
    glow = [dying(f'g{i}', c, 2.6) for i, c in enumerate(cols)]
    wire = dying('wire', (0.06, 0.4, 1.0), 4)
    for i, (x, z) in enumerate(pos):
        y = random.uniform(-0.25, 0.25)
        o = box('node', (x, y, z), (0.95, 0.34, 0.64), shell, 0.09); pos[i] = (x, y, z)
        parts = [box('ic', (x, y - 0.172, z + 0.08), (0.26, 0.02, 0.26), glow[i % 3], 0.03), box('bar', (x, y - 0.172, z - 0.19), (0.56, 0.02, 0.04), glow[i % 3])]
        for q in parts:
            q.parent = o; q.matrix_parent_inverse = o.matrix_world.inverted()
        body(o, 'ACTIVE', 3)
    edges = [(0, 1), (1, 2), (0, 3), (1, 3), (2, 5), (3, 4), (3, 5), (3, 6), (4, 6), (5, 7), (6, 8), (6, 9), (7, 9), (4, 8)]
    for a, b in edges:
        A, B = Vector(pos[a]), Vector(pos[b]); d = (B - A).normalized(); A += d * 0.5; B -= d * 0.5
        n = max(4, int((B - A).length / 0.05))
        for k in range(n):
            q = A.lerp(B, (k + 0.5) / n); q.z -= 0.12 * math.sin(math.pi * (k + 0.5) / n)
            bpy.ops.mesh.primitive_uv_sphere_add(radius=0.024, segments=12, ring_count=8, location=q)
            o = bpy.context.object; o.data.materials.append(wire); body(o, 'ACTIVE', 0.05)
    area((-4, -2, 6), (0, 0, 2.5), 2, 260, (0.45, 0.65, 1), 5); area((4, 3, 5), (0, 0, 2.5), 2, 420, (0.3, 0.5, 1), 5)
    r = area((0, 6, 7.5), (0, 0, 1.5), 6, 0, RED, 2)
    r.data.keyframe_insert('energy', frame=D - 1); r.data.energy = 480; r.data.keyframe_insert('energy', frame=D + 2)
    fog((30, 16, 9), (0, 2, 4.4), 0.018)
    c = camera(40, 2.4, 8.4)
    look(c, 1, (1.5, -7.4, 3.5), (0, 0, 2.95), 0.06); look(c, D, (0.4, -6.4, 2.6), (0, 0, 2.8), 0); look(c, 78, (-0.4, -5.9, 0.7), (0, 0, 1.15), -0.05)
    bpy.ops.ptcache.bake_all(bake=True)

def core():
    idle = SCENE == 'idle'
    E = 280 if idle else 150
    S.frame_end = E
    if idle: S.frame_start = 151; S.render.resolution_y = 1080
    world((0.01, 0.03, 0.04), 0.08)
    root = bpy.data.objects.new('root', None); S.collection.objects.link(root)
    for fr, s in ((1, 0.02), (9, 1.18), (15, 0.95), (21, 1.0)):
        root.scale = (s,) * 3; root.keyframe_insert('scale', frame=fr)
    glass, gb = mat('glass', (1, 1, 1), 0, 0.02, glass=True)
    for n, v in (('Thin Film Thickness', 420), ('Thin Film IOR', 1.6)):
        if n in gb.inputs: gb.inputs[n].default_value = v
    def sphere(r, m, sub=6):
        bpy.ops.mesh.primitive_ico_sphere_add(radius=r, subdivisions=sub); o = bpy.context.object
        bpy.ops.object.shade_smooth(); o.data.materials.append(m); o.parent = root; return o
    sphere(1.0, glass)
    inner, ib = mat('inner', (0, 0, 0), 0, 0.4, MINT, 5)
    colors = ((1, MINT), (46, MINT), (54, RED), (70, RED), (78, MINT))   # يقرأ الخطر ثم يصلحه
    if idle: colors = ((1, MINT),)
    powers = ((1, 2.2),) if idle else ((1, 40), (12, 4), (46, 1.8), (55, 4), (70, 2.4), (78, 12), (90, 2.2))
    for fr, c in colors: key(ib.inputs['Emission Color'], fr, (*c, 1))
    for fr, v in powers: key(ib.inputs['Emission Strength'], fr, v)
    nt = inner.node_tree
    # عروق مضيئة بدل كرة سادة
    tc, nz, rm, mx = (nt.nodes.new(t) for t in ('ShaderNodeTexCoord', 'ShaderNodeTexNoise', 'ShaderNodeValToRGB', 'ShaderNodeMath'))
    nz.noise_dimensions = '4D'; nz.inputs['Scale'].default_value = 3.4; nz.inputs['Detail'].default_value = 5; nz.inputs['Distortion'].default_value = 1.2
    key(nz.inputs['W'], 1, 0); key(nz.inputs['W'], E, 2.4 * E / 150)
    rm.color_ramp.elements[0].position = 0.475; rm.color_ramp.elements[0].color = (0.03,) * 3 + (1,)
    rm.color_ramp.elements[1].position = 0.5; e = rm.color_ramp.elements.new(0.525); e.color = (0.03,) * 3 + (1,)
    st = ib.inputs['Emission Strength']; val = nt.nodes.new('ShaderNodeValue')
    st_anim = st.default_value
    for fr, v in powers: key(val.outputs[0], fr, v * 1.6)
    mx.operation = 'MULTIPLY'
    nt.links.new(tc.outputs['Object'], nz.inputs['Vector']); nt.links.new(nz.outputs[0], rm.inputs[0]); nt.links.new(rm.outputs[0], mx.inputs[0]); nt.links.new(val.outputs[0], mx.inputs[1]); nt.links.new(mx.outputs[0], st)
    body = sphere(0.62, inner); tx = bpy.data.textures.new('t', 'CLOUDS'); tx.noise_scale = 0.5
    dm = body.modifiers.new('d', 'DISPLACE'); dm.texture = tx; dm.strength = 0.22
    for fr, a in ((1, 0), (E, 2.2 * E / 150)): body.rotation_euler = (a * 0.4, 0, a); body.keyframe_insert('rotation_euler', frame=fr)
    metal, _ = mat('metal', (0.55, 0.6, 0.65), 1, 0.16)
    line, lb = mat('line', (0, 0, 0), 0, 0.5, MINT, 3.5)
    for fr, c in colors: key(lb.inputs['Emission Color'], fr, (*c, 1))
    for i, (R, tilt) in enumerate(((1.28, 0.35), (1.5, -0.8), (1.74, 1.25))):
        for rr, mn, m in ((R, 0.026, metal), (R + 0.03, 0.005, line)):
            bpy.ops.mesh.primitive_torus_add(major_radius=rr, minor_radius=mn, major_segments=200, minor_segments=16)
            o = bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(m); o.parent = root
            for fr, a in ((1, -2.5), (22, 0.2), (E, 1.7 * E / 150)):
                o.rotation_euler = (math.pi / 2 + tilt + a * (0.5 + 0.2 * i), a * (1 if i % 2 else -1) * 0.5, a); o.keyframe_insert('rotation_euler', frame=fr)
        for k in range(5):  # عقد على الحلقات
            an = k * 2 * math.pi / 5 + i
            bpy.ops.mesh.primitive_uv_sphere_add(radius=0.034, location=(R * math.cos(an), R * math.sin(an), 0))
            q = bpy.context.object; bpy.ops.object.shade_smooth(); q.data.materials.append(line); q.parent = o
    for k in range(420):  # غبار مضيء ينجذب للنواة ثم يطفو
        v = Vector([random.gauss(0, 1) for _ in range(3)]).normalized() * random.uniform(1.9, 5)
        bpy.ops.mesh.primitive_ico_sphere_add(radius=random.uniform(0.003, 0.011), subdivisions=1, location=(0, 0, 0))
        o = bpy.context.object; o.data.materials.append(line)
        for fr, s in ((1, 0.05), (20, 1.0), (E, 1.14)): o.location = v * s; o.keyframe_insert('location', frame=fr)
    area((-4, -3, 3), (0, 0, 0), 1.2, 260, (0.6, 0.85, 1), 5); area((4, 2, 1), (0, 0, 0), 1.2, 380, (0.2, 0.9, 0.7), 5)
    c = camera(44, 1.6, 8.6)
    if idle:
        look(c, 1, (0, -11.5, 1.2), (0, 0, 0)); c.data.sensor_height = 20; return
    look(c, 1, (0, -11, 0.2), (0, 0, 0)); look(c, 30, (0.6, -9.2, 0.6), (0, 0, 0)); look(c, 150, (2.6, -7.9, 1.0), (0, 0, 0))

{'corridor': corridor, 'graph': graph, 'core': core, 'idle': core}[SCENE]()
if STILLS:
    for f in STILLS:
        S.frame_set(f); S.render.filepath = f'{OUT}/{SCENE}-{f:03d}.png'; bpy.ops.render.render(write_still=True)
else:
    S.render.filepath = f'{OUT}/{SCENE}-'; bpy.ops.render.render(animation=True)
