"""Open a routed board in FreeCAD for review, with its tray and each stick's cap at
full tilt.

Runs in FreeCAD's window, which kibot/review_3d.sh starts with this file. It imports
the board's STEP export with every 3D model, puts the board's tray under it (see
through, so the battery and the module show), adds a copy of each stick's cap tilted to
the stick's full tilt toward the keycap it comes closest to, colors that copy red,
and saves the scene as <board>.FCStd beside the inputs.
"""
import math
import os
import sys

import FreeCAD
import FreeCADGui
import ImportGui
import Mesh
import Part
from FreeCAD import Vector

base = os.environ['SPLITZMK_FIT_BOARD']
sys.path.insert(0, os.path.dirname(base))
import check_fit  # noqa: E402
import check_stick as fit  # noqa: E402
from parts import THB_PIVOT, THB_TILT  # noqa: E402

# KiCad names each exported part after its model's product (models/make_models.py).
CAP_LABEL = 'stick_cap'

doc = FreeCAD.newDocument(os.path.basename(base))
ImportGui.insert(base + '.step', doc.Name)
shapes = [o for o in doc.Objects if o.TypeId == 'Part::Feature']
board = fit.global_shape(next(o for o in shapes if o.Label == os.environ['SPLITZMK_FIT_PCB_LABEL']))
top = board.optimalBoundingBox().ZMax
keycaps = Part.makeCompound([fit.global_shape(o) for o in shapes if o.Label.startswith(fit.KEYCAP_LABELS)])

for obj in [o for o in shapes if o.Label.startswith(CAP_LABEL)]:
    cap = fit.global_shape(obj)
    center = cap.BoundBox.Center
    pivot = Vector(center.x, center.y, top + THB_PIVOT)
    closest = None
    for phi in fit.DIRECTIONS:
        tilted = cap.copy()
        tilted.rotate(pivot, Vector(-math.sin(math.radians(phi)), math.cos(math.radians(phi)), 0), THB_TILT)
        gap = tilted.distToShape(keycaps)[0]
        if closest is None or gap < closest[0]:
            closest = (gap, phi, tilted)
    gap, phi, tilted = closest
    shown = doc.addObject('Part::Feature', f'Cap_{THB_TILT:g}deg_toward_{phi}')
    shown.Label = f'Cap at {THB_TILT:g}° toward {phi}°: {gap:.1f} mm to the nearest keycap'
    shown.Shape = tilted
    shown.ViewObject.ShapeColor = (0.9, 0.1, 0.1)
    print(shown.Label, flush=True)

# A mesh, not a solid: it only has to be seen.
tray_mesh = Mesh.Mesh(os.environ['SPLITZMK_FIT_TRAY'])
offset = check_fit.tray_offset(check_fit.back_seat([fit.global_shape(o) for o in shapes], board))
tray_mesh.translate(offset.x, offset.y, offset.z)
tray = doc.addObject('Mesh::Feature', 'Tray')
tray.Mesh = tray_mesh
tray.ViewObject.ShapeColor = (0.45, 0.65, 0.9)
tray.ViewObject.Transparency = 60

doc.recompute()
view = FreeCADGui.activeDocument().activeView()
view.viewIsometric()
view.fitAll()
doc.saveAs(base + '.FCStd')
