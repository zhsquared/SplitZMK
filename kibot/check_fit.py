"""Check every part of a routed board against every other part.

Runs inside FreeCAD, started by kibot/check_fit.sh, on the board's STEP export with
every 3D model, plus the switch plate, the tray under the board, and the standoffs
between them. Parts of one footprint may touch each other (a switch, its socket and
keycap; the stick and its cap), the plate may touch the standoffs and hold the MX
switches by their clips, and the tray may carry the standoffs and the battery. The
board is checked against the tray only, since pins pass through it. Any other two
parts that overlap are a collision and fail the check; closer than NEAR_MISS they're
listed.

Access probes stand in for what reaches in from outside: a pin up to the XIAO's reset
button, a USB-C plug in its port, and a fingertip at the power switch's slider. Each
must clear the tray. Writes a Markdown report beside the inputs.
"""
import math
import os
import re
import sys

import FreeCAD
import Import
import Mesh
import Part
from FreeCAD import Vector

base = os.environ['SPLITZMK_FIT_BOARD']
sys.path.insert(0, os.path.dirname(base))
from check_netlist import children, parse_sexpr  # noqa: E402

NEAR_MISS = 0.25
OVERLAP = 1e-3
# ai03's keyboard design wiki, "Switch Dimensions and Physical Specifications":
# "Distance from Plate top to PCB top = 5mm" for MX switches.
PLATE_TOP = 5.0
MX_SWITCH_LABEL = 'SW_Cherry_MX'
# Each seated MX switch's clips bite 0.85 mm³ into the plate in kiswitch's model; a
# switch with no cutout over it would overlap the plate by hundreds.
CLIP_OVERLAP = 5.0
# KiCad names the battery's model after the scaled cube it is (models/make_models.py).
BATTERY_LABEL = 'box_1mm'
# The XIAO's reset button: a 2.6 by 1.6 mm tact switch in Seeed's model.
RESET_BUTTON = (2.6, 1.6)
# A USB-C cable's plug: the molded grip is up to about 12.4 by 6.5 mm on common
# cables, and stops short of the port's face. It centers on the port's contacts, 1.6 mm
# above the shell's outer face in Seeed's model; the shell's box reaches higher, to
# its legs.
PLUG_GRIP = (12.4, 6.5)
PLUG_GAP = 0.2
PORT_CENTER = 1.6
# A fingertip pushing the power switch's slider from outside the case.
FINGERTIP = (4.0, 3.0)


def global_shape(obj):
    shape = Part.getShape(obj, '', needSubElement=False, transform=False)
    shape.Placement = obj.getGlobalPlacement()
    return shape


def model_name(name):
    """A model's name without trailing digits: FreeCAD numbers repeated parts
    (row3_U1, row3_U001, ...), and KiCad names each after its model file."""
    return re.sub(r'\d+$', '', os.path.splitext(os.path.basename(name))[0])


def footprints(pcb_text):
    """Each footprint's reference, library name, models and position (STEP frame, y up)."""
    found = []
    for fp in children(parse_sexpr(pcb_text), 'footprint'):
        ref = next((p[2] for p in children(fp, 'property') if p[1] == 'Reference'), fp[1])
        at = children(fp, 'at')[0]
        holes = [float(children(pad, 'drill')[0][1]) for pad in children(fp, 'pad')
                 if children(pad, 'drill')]
        models = {model_name(m[1]) for m in children(fp, 'model')}
        found.append({'ref': ref, 'lib': fp[1], 'x': float(at[1]), 'y': -float(at[2]),
                      'holes': holes, 'models': models})
    return found


def owner(label, shape, prints):
    """The nearest footprint that links this model: a part's center can sit nearer a
    neighbor (the stick's body is off-center), and its own placement can't be used,
    since model assemblies keep theirs in their children."""
    center = shape.BoundBox.Center
    candidates = [f for f in prints if model_name(label) in f['models']] or prints
    return min(candidates, key=lambda f: math.hypot(f['x'] - center.x, f['y'] - center.y))['ref']


def overlap_limit(a, b):
    """(limit, list_touching): the overlap that's a collision, or None when the two
    parts may overlap freely, and whether touching is worth listing."""
    labels = {a['label'], b['label']}
    if a['ref'] == b['ref']:
        return None, False
    if 'board' in labels:
        # Pins pass through the board, so only the tray around it is checked.
        return (OVERLAP, False) if 'tray' in labels else (None, False)
    if 'switch plate' in labels:
        other = (labels - {'switch plate'}).pop()
        if other == 'standoff':
            return None, False
        if other.startswith(MX_SWITCH_LABEL):
            return CLIP_OVERLAP, False
    if 'tray' in labels:
        other = (labels - {'tray'}).pop()
        # The standoffs and the battery stand on the floor.
        if other == 'standoff' or other.startswith(BATTERY_LABEL):
            return OVERLAP, False
    return OVERLAP, True


def back_seat(shapes, board):
    """The height the back's parts sit at: KiCad seats them on the bottom copper, just
    under the board's body. The standoffs and the battery's depth count from it."""
    return max(s.BoundBox.ZMax for s in shapes if s.BoundBox.ZMax <= board.BoundBox.ZMin)


def tray_offset(seat):
    """The move that puts the tray's STL under the board: back by Ergogen's x shift,
    and down so its floor is the tray's depth below the seat."""
    depth = float(os.environ['SPLITZMK_FIT_TRAY_DEPTH'])
    floor = float(os.environ['SPLITZMK_FIT_TRAY_FLOOR'])
    return Vector(-float(os.environ['SPLITZMK_FIT_TRAY_SHIFT_X']), 0, seat - depth - floor)


def outline_prism(board):
    """The board as its outline without holes: all the tray's walls can meet, and far
    fewer faces than the board with its holes."""
    face = Part.Face(max(board.Faces, key=lambda f: f.Area).OuterWire)
    face.translate(Vector(0, 0, board.BoundBox.ZMin - face.BoundBox.ZMin))
    return face.extrude(Vector(0, 0, board.BoundBox.ZLength))


def near_gap(shape, other):
    """The gap from a shape to a part with many faces (the tray), skipping the part's
    faces more than NEAR_MISS from the shape's box."""
    box = FreeCAD.BoundBox(shape.BoundBox)
    box.enlarge(NEAR_MISS)
    near = [f for f in other['faces'] if box.intersect(f.BoundBox)]
    if near:
        return shape.distToShape(Part.makeCompound(near))[0]
    # No face nearby: the shape is clear, or wholly inside the part.
    return 0.0 if other['shape'].isInside(shape.BoundBox.Center, 1e-6, True) else math.inf


def mesh_solid(path):
    """A solid from an STL file, with coplanar triangles merged into faces."""
    shape = Part.Shape()
    shape.makeShapeFromMesh(Mesh.Mesh(path).Topology, 0.05)
    return Part.makeSolid(shape).removeSplitter()


def box(x0, x1, y0, y1, z0, z1):
    return Part.makeBox(x1 - x0, y1 - y0, z1 - z0, Vector(x0, y0, z0))


def outer_side(part_box, board_box):
    """The side (axis, sign) on which a part reaches furthest past the board's edge."""
    reach = {('x', -1): board_box.XMin - part_box.XMin, ('x', 1): part_box.XMax - board_box.XMax,
             ('y', -1): board_box.YMin - part_box.YMin, ('y', 1): part_box.YMax - board_box.YMax}
    return max(reach, key=reach.get)


def outward_box(part_box, side, length, across, z0, z1):
    """A box against the part's outer face, `length` out from it and `across` wide."""
    axis, sign = side
    if axis == 'x':
        face = part_box.XMax if sign > 0 else part_box.XMin
        c = part_box.Center.y
        x0, x1 = sorted((face + sign * PLUG_GAP, face + sign * (PLUG_GAP + length)))
        return box(x0, x1, c - across / 2, c + across / 2, z0, z1)
    face = part_box.YMax if sign > 0 else part_box.YMin
    c = part_box.Center.x
    y0, y1 = sorted((face + sign * PLUG_GAP, face + sign * (PLUG_GAP + length)))
    return box(c - across / 2, c + across / 2, y0, y1, z0, z1)


def access_probes(parts, board_box, seat, tray_bottom):
    """The shapes that must reach the parts from outside the tray, by name."""
    probes = []
    for part in parts:
        shape, found = part['shape'], part['shape'].BoundBox
        if part['label'].startswith('XIAO'):
            for solid in shape.Solids:
                b = solid.BoundBox
                dims = sorted((b.XLength, b.YLength, b.ZLength))
                if abs(dims[2] - RESET_BUTTON[0]) < 0.15 and abs(dims[1] - RESET_BUTTON[1]) < 0.15:
                    pin = Part.makeCylinder(0.5, b.ZMin - 0.05 - (tray_bottom - 1),
                                            Vector(b.Center.x, b.Center.y, tray_bottom - 1))
                    probes.append(('pin to the reset button', pin))
            # The port's shell is the module's lowest part.
            port = min(shape.Solids, key=lambda solid: solid.BoundBox.ZMin).BoundBox
            mid = port.ZMin + PORT_CENTER
            grip = outward_box(found, outer_side(found, board_box), 15, PLUG_GRIP[0],
                               mid - PLUG_GRIP[1] / 2, mid + PLUG_GRIP[1] / 2)
            probes.append(('USB-C plug', grip))
        if part['label'].startswith('SSSS811101'):
            tip = outward_box(found, outer_side(found, board_box), FINGERTIP[1], FINGERTIP[0],
                              found.ZMin, min(found.ZMax, seat))
            probes.append(('fingertip at the power switch', tip))
    return probes


def main():
    name = os.path.basename(base)
    doc = FreeCAD.newDocument('fit')
    Import.insert(base + '.step', doc.Name)
    root = doc.RootObjects[0]
    with open(base + '.kicad_pcb') as pcb:
        prints = footprints(pcb.read())

    parts, board = [], None
    for obj in root.Group:
        shape = global_shape(obj)
        if obj.Label == os.environ['SPLITZMK_FIT_PCB_LABEL']:
            board = shape
            continue
        parts.append({'ref': owner(obj.Label, shape, prints), 'label': obj.Label, 'shape': shape})
    top = board.BoundBox.ZMax

    plate_doc = FreeCAD.newDocument('plate')
    Import.insert(os.environ['SPLITZMK_FIT_PLATE'], plate_doc.Name)
    plate = global_shape(plate_doc.RootObjects[0])
    plate.translate(Vector(0, 0, top + PLATE_TOP - plate.BoundBox.ZMax))
    if os.environ.get('SPLITZMK_FIT_MIRROR_X'):
        # The plate is drawn for the left hand; the right half is its mirror image.
        plate = plate.mirror(Vector(float(os.environ['SPLITZMK_FIT_MIRROR_X']), 0, 0), Vector(1, 0, 0))
    parts.append({'ref': 'plate', 'label': 'switch plate', 'shape': plate})
    for fp in prints:
        if 'mounting_hole' in fp['lib']:
            height = plate.BoundBox.ZMin - top
            standoff = Part.makeCylinder(max(fp['holes']) / 2, height, Vector(fp['x'], fp['y'], top))
            parts.append({'ref': fp['ref'], 'label': 'standoff', 'shape': standoff})

    probes, notes = [], []
    if os.environ.get('SPLITZMK_FIT_TRAY'):
        seat = back_seat([p['shape'] for p in parts], board)
        depth = float(os.environ['SPLITZMK_FIT_TRAY_DEPTH'])
        tray = mesh_solid(os.environ['SPLITZMK_FIT_TRAY'])
        tray.translate(tray_offset(seat))
        for fp in prints:
            if 'mounting_hole' in fp['lib']:
                standoff = Part.makeCylinder(max(fp['holes']) / 2, depth, Vector(fp['x'], fp['y'], seat - depth))
                parts.append({'ref': fp['ref'] + ' below', 'label': 'standoff', 'shape': standoff})
        probes = access_probes(parts, board.BoundBox, seat, tray.BoundBox.ZMin)
        parts.append({'ref': 'tray', 'label': 'tray', 'shape': tray, 'faces': tray.Faces})
        parts.append({'ref': 'board', 'label': 'board', 'shape': outline_prism(board)})
        for probe_name, probe in probes:
            if probe_name == 'USB-C plug' and probe.BoundBox.ZMin < tray.BoundBox.ZMin:
                notes.append(f'The USB-C plug\'s grip reaches {tray.BoundBox.ZMin - probe.BoundBox.ZMin:.1f} mm '
                             'below the tray: it needs feet at least that tall.')

    collisions, near = [], []
    for i, a in enumerate(parts):
        for b in parts[i + 1:]:
            limit, list_touching = overlap_limit(a, b)
            if limit is None:
                continue
            box = FreeCAD.BoundBox(a['shape'].BoundBox)
            box.enlarge(NEAR_MISS)
            if not box.intersect(b['shape'].BoundBox):
                continue
            if 'faces' in a or 'faces' in b:
                many, other = (a, b) if 'faces' in a else (b, a)
                gap = near_gap(other['shape'], many)
            else:
                gap = a['shape'].distToShape(b['shape'])[0]
            if gap > NEAR_MISS:
                continue
            pair = f"{a['ref']} {a['label']} | {b['ref']} {b['label']}"
            if gap > 1e-6:
                if list_touching:
                    near.append((pair, f'{gap:.2f} mm apart'))
                continue
            try:
                volume = a['shape'].common(b['shape']).Volume
            except Exception:
                volume = None
            if volume is None or volume > limit:
                collisions.append((pair, 'overlap' if volume is None else f'{volume:.3f} mm³ overlap'))
            elif list_touching:
                near.append((pair, 'touching'))

    access = []
    tray = next((p for p in parts if p['label'] == 'tray'), None)
    for probe_name, probe in probes:
        gap = near_gap(probe, tray)
        blocked = gap < 1e-6 and probe.common(tray['shape']).Volume > OVERLAP
        access.append((probe_name, 'blocked by the tray' if blocked else f'clear ({gap:.2f} mm from the tray)'))
    blocked = [a for a in access if a[1].startswith('blocked')]

    failed = bool(collisions or blocked)
    lines = [f'# Fit check: {name}', '',
             f'{len(parts)} parts, including the switch plate (top {PLATE_TOP:g} mm above the board), '
             f'the tray and the standoffs. Collisions: {len(collisions)}. '
             f'Near misses (under {NEAR_MISS:g} mm): {len(near)}. Blocked access: {len(blocked)}.', '']
    for title, rows in (('Collisions', collisions), ('Near misses', near), ('Access', access)):
        lines += [f'## {title}', '']
        lines += ['| Parts | Finding |', '| --- | --- |'] + [f'| {p} | {f} |' for p, f in rows] if rows else ['None.']
        lines.append('')
    if notes:
        lines += ['## Notes', ''] + [f'- {n}' for n in notes] + ['']
    lines.append('Result: ' + ('FAIL' if failed else 'PASS'))
    with open(base + '-fit.md', 'w') as report:
        report.write('\n'.join(lines) + '\n')
    for pair, finding in collisions + near + access:
        print(f'{pair}: {finding}', flush=True)
    for note in notes:
        print(note, flush=True)
    print(f'Fit check: {name}: {len(collisions)} collisions, {len(near)} near misses, {len(blocked)} blocked: '
          + ('FAIL' if failed else 'PASS'), flush=True)
    sys.exit(1 if failed else 0)


if __name__ == '__main__':
    main()
