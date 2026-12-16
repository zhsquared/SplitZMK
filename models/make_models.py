"""Write SplitZMK's own 3D models as STEP files, and the parts to print as STL files,
from the dimensions in parts.py.
Runs inside FreeCAD, started by models/make_models.sh. Each model is in its
footprint's frame: origin at the part's center, y toward the board's top edge, z up
from the board's top face. Each solid's name becomes its product name in KiCad's
STEP export, which is how kibot/check_stick.py finds it.
"""
import os
import sys

import FreeCAD
import Import
import MeshPart
import Part
from FreeCAD import Vector

here = os.environ['SPLITZMK_MODELS_DIR']
sys.path.insert(0, here)
from parts import *  # noqa: E402,F403


def box(x0, x1, y0, y1, z0, z1):
    return Part.makeBox(x1 - x0, y1 - y0, z1 - z0, Vector(x0, y0, z0))


def thb001p():
    """The stick upright: body, the top and right pots, the push switch below, shaft."""
    half, pot, switch = THB_BODY / 2, THB_POT_WIDTH / 2, THB_SWITCH_WIDTH / 2
    parts = [
        box(-pot, pot, half, THB_POT_REACH, 0, THB_BODY_TOP),
        box(half, THB_POT_REACH, -pot, pot, 0, THB_BODY_TOP),
        box(-switch, switch, -THB_SWITCH_REACH, -half, 0, THB_SWITCH_TOP),
        Part.makeCylinder(THB_DOME_DIAMETER / 2, THB_SHAFT_BASE - THB_BODY_TOP, Vector(0, 0, THB_BODY_TOP)),
        Part.makeCylinder(THB_SHAFT_DIAMETER / 2, THB_LEVER_TOP - THB_SHAFT_BASE, Vector(0, 0, THB_SHAFT_BASE)),
    ]
    return box(-half, half, -half, half, 0, THB_BODY_TOP).fuse(parts).removeSplitter()


def stick_cap(clearance=0.0):
    """The cap on the lever: dished top, rounded top edge, and a bore for the shaft's
    flatted end, widened by clearance for printing."""
    top = THB_LEVER_TOP + STICK_CAP_ABOVE
    bottom = top - STICK_CAP_HEIGHT
    cap = Part.makeCylinder(STICK_CAP_DIAMETER / 2, STICK_CAP_HEIGHT, Vector(0, 0, bottom))
    rim = [e for e in cap.Edges if abs(e.BoundBox.ZMin - top) < 1e-6]
    cap = cap.makeFillet(STICK_CAP_EDGE_FILLET, rim)
    half_span, depth = STICK_CAP_DISH_SPAN / 2, STICK_CAP_DISH_DEPTH
    radius = (half_span ** 2 + depth ** 2) / (2 * depth)
    cap = cap.cut(Part.makeSphere(radius, Vector(0, 0, top - depth + radius)))
    diameter, flats = THB_SHAFT_DIAMETER + clearance, THB_SHAFT_FLATS + clearance
    shaft = Part.makeCylinder(diameter / 2, THB_LEVER_TOP - bottom, Vector(0, 0, bottom))
    return cap.cut(shaft.common(box(-flats / 2, flats / 2, -diameter, diameter, bottom, THB_LEVER_TOP)))


def choc_keycap():
    width, depth = CHOC_KEYCAP
    low, high = CHOC_KEYCAP_Z
    return box(-width / 2, width / 2, -depth / 2, depth / 2, low, high)


def write_stl(shape, path):
    # Within 0.02 mm of the true surface: finer than an FDM printer's 0.1 mm layers.
    MeshPart.meshFromShape(Shape=shape, LinearDeflection=0.02, AngularDeflection=0.1).write(path)


doc = FreeCAD.newDocument('models')
# box_1mm: a 1 mm cube that footprints scale to a part with no model of its own,
# such as the battery cell.
for name, shape in (('thb001p', thb001p()), ('stick_cap_10mm', stick_cap()), ('choc_keycap_1u', choc_keycap()),
                    ('box_1mm', Part.makeBox(1, 1, 1, Vector(-0.5, -0.5, 0)))):
    solid = doc.addObject('Part::Feature', name)
    solid.Shape = shape
    Import.export([solid], os.path.join(here, name + '.step'))
    print(name, 'written', flush=True)
# Printable caps sit on the print bed: their bottom at z = 0.
for clearance in STICK_CAP_PRINT_CLEARANCES:
    cap = stick_cap(clearance)
    cap.translate(Vector(0, 0, -cap.BoundBox.ZMin))
    write_stl(cap, os.path.join(here, f'stick_cap_10mm_bore+{clearance:.1f}.stl'))
    print(f'stick cap with bore +{clearance:.1f} mm written', flush=True)
