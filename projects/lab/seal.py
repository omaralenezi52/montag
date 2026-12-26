"""ختم معدني 3D بكلمة عربية تحت شعاع ضوء. bash projects/lab/seal.sh "آمن" public/lab/seal.mp4"""
import bpy, os, sys, numpy as np, math
OUT, ARG = sys.argv[sys.argv.index('--') + 1], sys.argv[sys.argv.index('--') + 2:]
sys.argv = ['x', '--', 'none', OUT, 'all', ARG[1] if len(ARG) > 1 else '100']
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../agent/blender/scenes.py'), encoding='utf-8').read()
exec(src.split('def corridor')[0])  # الأدوات المشتركة فقط
S.cycles.samples = 96; S.cycles.volume_bounces = 0
N = 90
S.frame_start, S.frame_end = 1, N

# الختم: شبكة كثيفة مرفوعة بخريطة الارتفاع
img = bpy.data.images.load(OUT + '/height.png'); w = img.size[0]
h = np.array(img.pixels[:], np.float32).reshape(w, w, -1)[..., 0]
q = 900; u = (np.arange(q) / (q - 1) * 2 - 1) * 0.985; X, Y = np.meshgrid(u, u)
ix = lambda a: np.clip(((a + 1) / 2 * (w - 1)).astype(int), 0, w - 1)
R = np.hypot(X, Y); Z = 0.10 * h[ix(Y), ix(X)] * np.clip((0.975 - R) / 0.02, 0, 1)
v = np.stack([X, Y, Z + 0.08], -1).reshape(-1, 3)
i = np.arange(q * q).reshape(q, q); F = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1)
F = F[(R[:-1, :-1] < 0.975)].reshape(-1, 4)
me = bpy.data.meshes.new('seal'); me.from_pydata(v.tolist(), [], F.tolist()); me.shade_smooth()
seal = bpy.data.objects.new('seal', me); S.collection.objects.link(seal)
steel, b = mat('steel', (0.62, 0.60, 0.58), 1, 0.24)
nt = steel.node_tree; no = nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 9; no.inputs['Detail'].default_value = 9
mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = 0.16; mr.inputs['To Max'].default_value = 0.38
nt.links.new(no.outputs[0], mr.inputs['Value']); nt.links.new(mr.outputs[0], b.inputs['Roughness'])
me.materials.append(steel)
bpy.ops.mesh.primitive_cylinder_add(radius=0.985, depth=0.16, vertices=256); back = bpy.context.object; back.data.materials.append(steel)
md = back.modifiers.new('b', 'BEVEL'); md.width = 0.02; md.segments = 4; bpy.ops.object.shade_smooth_by_angle(angle=0.6)
piv = bpy.data.objects.new('piv', None); S.collection.objects.link(piv); seal.parent = back.parent = piv
piv.location = (0, 0, 1.55)
for fr, rz in ((1, -1.15), (52, 0.10), (N, 0.24)):
    piv.rotation_euler = (math.radians(84), 0, rz); piv.keyframe_insert('rotation_euler', frame=fr)

# أرضية مبلولة وضباب خفيف وشعاع واحد من فوق
floor, fb = mat('floor', (0.012, 0.011, 0.012), 0, 0.22)
bpy.ops.mesh.primitive_plane_add(size=60); bpy.context.object.data.materials.append(floor)
fog = bpy.data.materials.new('fog'); fog.use_nodes = True; ft = fog.node_tree; ft.nodes.clear()
vs = ft.nodes.new('ShaderNodeVolumeScatter'); vs.inputs['Density'].default_value = 0.035; vs.inputs['Anisotropy'].default_value = 0.35
mo = ft.nodes.new('ShaderNodeOutputMaterial'); ft.links.new(vs.outputs[0], mo.inputs['Volume'])
bpy.ops.mesh.primitive_cube_add(size=14, location=(0, 2, 6.9)); bpy.context.object.data.materials.append(fog)
world((0.1, 0.1, 0.12), 0.012)
def lamp(kind, loc, at, power, color, **k):
    l = bpy.data.lights.new(kind, kind); l.energy = power; l.color = color
    for a, x in k.items(): setattr(l, a, x)
    o = bpy.data.objects.new(kind, l); o.location = loc; o.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); S.collection.objects.link(o); return l
beam = lamp('SPOT', (0.5, -0.6, 9), (0, 0, 1), 14000, (1, 0.86, 0.72), spot_size=math.radians(17), spot_blend=0.25, shadow_soft_size=0.12)
beam.energy = 0; beam.keyframe_insert('energy', frame=4); beam.energy = 14000; beam.keyframe_insert('energy', frame=9); beam.energy = 1800; beam.keyframe_insert('energy', frame=12); beam.energy = 14000; beam.keyframe_insert('energy', frame=17)
lamp('AREA', (-3.4, -3.2, 2.6), (0, 0, 1.5), 240, (1, 0.03, 0.03), size=0.9)
lamp('AREA', (2.9, -2.6, 3.3), (0, 0, 1.6), 55, (1, 0.9, 0.8), size=0.7)
cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); S.collection.objects.link(cam); S.camera = cam
cd.lens = 62; cd.dof.use_dof = True; cd.dof.aperture_fstop = 1.6
aim = bpy.data.objects.new('aim', None); aim.location = (0, 0, 1.8); S.collection.objects.link(aim); cd.dof.focus_object = piv
tc = cam.constraints.new('TRACK_TO'); tc.target = aim
for fr, loc in ((1, (0.9, -8.6, 0.9)), (N, (-0.25, -6.7, 1.6))):
    cam.location = loc; cam.keyframe_insert('location', frame=fr)
for fr in ([int(x) for x in ARG[0].split(',')] if ARG and ARG[0] != 'all' else range(1, N + 1)):
    S.frame_set(fr); S.render.filepath = f'{OUT}/seal-{fr:04d}.png'; bpy.ops.render.render(write_still=True)
