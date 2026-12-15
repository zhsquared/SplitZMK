"""Write SplitZMK's own 3D models as STEP files, from the dimensions in parts.py.

Runs inside FreeCAD, started by models/make_models.sh. Each model is in its
footprint's frame: origin at the part's center, y toward the board's top edge, z up
from the board's top face. Each solid's name becomes its product name in KiCad's
STEP export, which is how kibot/check_stick.py finds it.
"""
import os
import sys

import FreeCAD
import Import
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


def stick_cap():
    """The cap on the lever, with a bore for the shaft's flatted end."""
    top = THB_LEVER_TOP + STICK_CAP_ABOVE
    bottom = top - STICK_CAP_HEIGHT
    cap = Part.makeCylinder(STICK_CAP_DIAMETER / 2, STICK_CAP_HEIGHT, Vector(0, 0, bottom))
    shaft = Part.makeCylinder(THB_SHAFT_DIAMETER / 2, THB_LEVER_TOP - bottom, Vector(0, 0, bottom))
    flats = box(-THB_SHAFT_FLATS / 2, THB_SHAFT_FLATS / 2, -THB_SHAFT_DIAMETER, THB_SHAFT_DIAMETER, bottom, THB_LEVER_TOP)
    return cap.cut(shaft.common(flats))


def choc_keycap():
    width, depth = CHOC_KEYCAP
    low, high = CHOC_KEYCAP_Z
    return box(-width / 2, width / 2, -depth / 2, depth / 2, low, high)


doc = FreeCAD.newDocument('models')
for name, shape in (('thb001p', thb001p()), ('stick_cap_10mm', stick_cap()), ('choc_keycap_1u', choc_keycap())):
    solid = doc.addObject('Part::Feature', name)
    solid.Shape = shape
    Import.export([solid], os.path.join(here, name + '.step'))
    print(name, 'written', flush=True)
