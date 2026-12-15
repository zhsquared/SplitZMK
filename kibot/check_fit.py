"""Check every part of a routed board against every other part.

Runs inside FreeCAD, started by kibot/check_fit.sh, on the board's STEP export with
every 3D model, plus the switch plate and the standoffs between board and plate.
Parts of one footprint may touch each other (a switch, its socket and keycap; the
stick and its cap), the plate may touch the standoffs and hold the MX switches by
their clips, and the board itself is left out, since pins pass through it. Any other
two parts that overlap are a collision and fail the check; closer than NEAR_MISS
they're listed. Writes a Markdown report beside the inputs.
"""
import math
import os
import re
import sys

import FreeCAD
import Import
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
    """None when the two parts may touch freely, else the overlap that's a collision."""
    labels = {a['label'], b['label']}
    if a['ref'] == b['ref']:
        return None
    if 'switch plate' in labels:
        other = (labels - {'switch plate'}).pop()
        if other == 'standoff':
            return None
        if other.startswith(MX_SWITCH_LABEL):
            return CLIP_OVERLAP
    return OVERLAP


def main():
    name = os.path.basename(base)
    doc = FreeCAD.newDocument('fit')
    Import.insert(base + '.step', doc.Name)
    root = doc.RootObjects[0]
    with open(base + '.kicad_pcb') as pcb:
        prints = footprints(pcb.read())

    parts, top = [], None
    for obj in root.Group:
        shape = global_shape(obj)
        if obj.Label == os.environ['SPLITZMK_FIT_PCB_LABEL']:
            top = shape.BoundBox.ZMax
            continue
        parts.append({'ref': owner(obj.Label, shape, prints), 'label': obj.Label, 'shape': shape})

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

    collisions, near = [], []
    for i, a in enumerate(parts):
        for b in parts[i + 1:]:
            limit = overlap_limit(a, b)
            if limit is None:
                continue
            box = FreeCAD.BoundBox(a['shape'].BoundBox)
            box.enlarge(NEAR_MISS)
            if not box.intersect(b['shape'].BoundBox):
                continue
            gap = a['shape'].distToShape(b['shape'])[0]
            if gap > NEAR_MISS:
                continue
            pair = f"{a['ref']} {a['label']} | {b['ref']} {b['label']}"
            if gap > 1e-6:
                if limit == OVERLAP:
                    near.append((pair, f'{gap:.2f} mm apart'))
                continue
            try:
                volume = a['shape'].common(b['shape']).Volume
            except Exception:
                volume = None
            if volume is None or volume > limit:
                collisions.append((pair, 'overlap' if volume is None else f'{volume:.3f} mm³ overlap'))
            elif limit == OVERLAP:
                near.append((pair, 'touching'))

    lines = [f'# Fit check: {name}', '',
             f'{len(parts)} parts, including the switch plate (top {PLATE_TOP:g} mm above the board) '
             f'and the standoffs. Collisions: {len(collisions)}. Near misses (under {NEAR_MISS:g} mm): {len(near)}.', '']
    for title, rows in (('Collisions', collisions), ('Near misses', near)):
        lines += [f'## {title}', '']
        lines += ['| Parts | Finding |', '| --- | --- |'] + [f'| {p} | {f} |' for p, f in rows] if rows else ['None.']
        lines.append('')
    lines.append('Result: ' + ('FAIL' if collisions else 'PASS'))
    with open(base + '-fit.md', 'w') as report:
        report.write('\n'.join(lines) + '\n')
    for pair, finding in collisions + near:
        print(f'{pair}: {finding}', flush=True)
    print(f'Fit check: {name}: {len(collisions)} collisions, {len(near)} near misses: '
          + ('FAIL' if collisions else 'PASS'), flush=True)
    sys.exit(1 if collisions else 0)


if __name__ == '__main__':
    main()
