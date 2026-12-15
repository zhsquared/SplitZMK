"""Check that each thumbstick's cap reaches full tilt without touching a keycap.

Runs inside FreeCAD, started by kibot/check_stick.sh, on a routed board's STEP export
with every 3D model. A cylinder cap sits on the C&K THB001P's lever and tilts toward
24 directions about a pivot above the board; each run finds the tilt at the first
keycap contact. The THB001P's pivot height isn't published, so pivots of 3, 6 and 9 mm
bracket it. The check fails when a 14 mm cap on the lowest pivot, the worst case,
stops short of the stick's full tilt. Writes a Markdown report beside the inputs.

Choc keycaps have no linked model, so each Choc switch gets a 17.5 x 16.5 mm block
(the MBK keycap's size, splitkb's MBK specifications) reaching 3.5 mm above the
switch's 8.05 mm top in kiswitch's model, a margin since no keycap height is published.
"""
import math
import os
import re
import sys

import FreeCAD
import Import
import Part
from FreeCAD import Vector

# C&K THB Series datasheet: lever top above the board (p. C-11, THB001P drawing) and
# tilt from vertical (p. C-10, specifications).
LEVER_TOP = 19.45
FULL_TILT = 26.0
# A plain cylinder cap: its top 1.5 mm above the lever top, its skirt 3 mm below.
CAP_ABOVE = 1.5
CAP_HEIGHT = 4.5
CAPS = (10, 12, 14, 16)
PIVOTS = (3, 6, 9)
CHECKED_CAP, CHECKED_PIVOT = 14, 3
DIRECTIONS = range(0, 360, 15)
# KiCad names each exported part after its model file: the OPK keycap is row3_U1.step.
KEYCAP_LABEL = 'row3_U'
CHOC_KEYCAP = (17.5, 16.5)
CHOC_KEYCAP_Z = (3.0, 8.05 + 3.5)
SEARCH_RADIUS = 40.0
STEP_DEGREES = 0.25
MAX_TILT = 40.0


def global_shape(obj):
    shape = obj.Shape.copy()
    shape.Placement = obj.getGlobalPlacement()
    return shape


def stick_centers(pcb_text):
    """Each stick footprint's position, in the STEP export's frame (y up)."""
    centers = []
    for match in re.finditer(r'\(footprint "splitzmk:joystick[^"]*"', pcb_text):
        at = re.search(r'\(at ([-\d.]+) ([-\d.]+)', pcb_text[match.end():])
        centers.append((float(at.group(1)), -float(at.group(2))))
    return centers


def choc_keycaps(pcb_text, top):
    """A block for each Choc switch's keycap, in the STEP export's frame (y up)."""
    blocks = []
    for match in re.finditer(r'\(footprint "splitzmk:switch_choc[^"]*"', pcb_text):
        at = re.search(r'\(at ([-\d.]+) ([-\d.]+)(?: ([-\d.]+))?\)', pcb_text[match.end():])
        width, depth = CHOC_KEYCAP
        low, high = CHOC_KEYCAP_Z
        block = Part.makeBox(width, depth, high - low, Vector(-width / 2, -depth / 2, top + low))
        block.rotate(Vector(0, 0, 0), Vector(0, 0, 1), float(at.group(3) or 0))
        block.translate(Vector(float(at.group(1)), -float(at.group(2)), 0))
        blocks.append(block)
    return blocks


def first_contact(cap, keycaps, pivot, phi):
    """Largest tilt toward direction phi (degrees from +x) before the cap touches a keycap."""
    axis = Vector(-math.sin(math.radians(phi)), math.cos(math.radians(phi)), 0)

    def touches(theta):
        tilted = cap.copy()
        tilted.rotate(pivot, axis, theta)
        return tilted.distToShape(keycaps)[0] < 1e-3

    if touches(0.0):
        return 0.0
    if not touches(MAX_TILT):
        return MAX_TILT
    low, high = 0.0, MAX_TILT
    while high - low > STEP_DEGREES:
        middle = (low + high) / 2
        low, high = (low, middle) if touches(middle) else (middle, high)
    return low


def main():
    base = os.environ['SPLITZMK_FIT_BOARD']
    pcb_label = os.environ['SPLITZMK_FIT_PCB_LABEL']
    name = os.path.basename(base)
    doc = FreeCAD.newDocument('fit')
    Import.insert(base + '.step', doc.Name)
    shapes = [o for o in doc.Objects if o.TypeId == 'Part::Feature']
    boards = [o for o in shapes if o.Label == pcb_label]
    if len(boards) != 1:
        raise SystemExit(f'{name}: expected one board named {pcb_label}, found {len(boards)}')
    top = global_shape(boards[0]).optimalBoundingBox().ZMax
    with open(base + '.kicad_pcb') as pcb:
        pcb_text = pcb.read()
    centers = stick_centers(pcb_text)
    chocs = choc_keycaps(pcb_text, top)
    if not centers:
        raise SystemExit(f'{name}: no stick footprint found')

    lines = [f'# Stick check: {name}', '',
             f'Tilt at the first keycap contact; the THB001P tilts {FULL_TILT:g}°. '
             f'Checked: a {CHECKED_CAP} mm cap on a {CHECKED_PIVOT} mm pivot. '
             'Directions are degrees counterclockwise from rightward in KiCad\'s view.', '']
    failed = False
    for cx, cy in centers:
        keycaps = [global_shape(o) for o in shapes if o.Label.startswith(KEYCAP_LABEL)] + chocs
        keycaps = [s for s in keycaps
                   if math.hypot(s.BoundBox.Center.x - cx, s.BoundBox.Center.y - cy) < SEARCH_RADIUS]
        if not keycaps:
            raise SystemExit(f'{name}: no keycap models near the stick at ({cx}, {-cy})')
        compound = Part.makeCompound(keycaps)
        lines += [f'Stick at ({cx:g}, {-cy:g}), {len(keycaps)} keycaps nearby.', '',
                  '| Cap | ' + ' | '.join(f'Pivot {p} mm' for p in PIVOTS) + ' |',
                  '| --- |' + ' --- |' * len(PIVOTS)]
        for diameter in CAPS:
            cap = Part.makeCylinder(diameter / 2, CAP_HEIGHT,
                                    Vector(cx, cy, top + LEVER_TOP + CAP_ABOVE - CAP_HEIGHT))
            cells = []
            for height in PIVOTS:
                pivot = Vector(cx, cy, top + height)
                tilt, phi = min((first_contact(cap, compound, pivot, d), d) for d in DIRECTIONS)
                cells.append(f'{tilt:.1f}° (toward {phi}°)' if tilt < MAX_TILT else f'over {MAX_TILT:g}°')
                if (diameter, height) == (CHECKED_CAP, CHECKED_PIVOT) and tilt < FULL_TILT:
                    failed = True
            lines.append(f'| {diameter} mm | ' + ' | '.join(cells) + ' |')
            print(lines[-1], flush=True)
        lines.append('')
    lines.append('Result: ' + ('FAIL' if failed else 'PASS'))
    with open(base + '.md', 'w') as report:
        report.write('\n'.join(lines) + '\n')
    print(f'Stick check: {name}: ' + ('FAIL' if failed else 'PASS'), flush=True)
    sys.exit(1 if failed else 0)


main()
