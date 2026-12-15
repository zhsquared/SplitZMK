"""Stack Harite's 5-way stem and round cap into one STEP file for the 5-way footprint.

Runs inside FreeCAD, started by fetch_3d_models.sh, on Harite's printable STL files in
SPLITZMK_HARITE_DIR. The cap sits on the stem's top face, where Harite screws it on;
the result's origin is the stem's bottom center, so the footprint lifts it to the
switch's collar.
"""
import os

import FreeCAD
import Import
import Mesh
import Part

here = os.environ['SPLITZMK_HARITE_DIR']


def solid(stl, keep=1.0):
    """A solid from an STL file, its mesh first cut to about `keep` of its triangles
    within 0.05 mm of the original."""
    mesh = Mesh.Mesh(os.path.join(here, stl))
    if keep < 1.0:
        mesh.decimate(0.05, 1.0 - keep)
    shape = Part.Shape()
    shape.makeShapeFromMesh(mesh.Topology, 0.05)
    # Merging the coplanar triangles leaves far fewer faces for the fit check.
    return Part.makeSolid(shape).removeSplitter()


stem = solid('Stem.stl')
# The cap's knurled grip is most of its 33,000 triangles.
cap = solid('Cap - Round.stl', keep=0.1)
cap.translate(FreeCAD.Vector(0, 0, stem.BoundBox.ZMax - cap.BoundBox.ZMin))
doc = FreeCAD.newDocument('harite')
part = doc.addObject('Part::Feature', 'five_way_stem_round_cap')
part.Shape = Part.makeCompound([stem, cap])
Import.export([part], os.path.join(here, 'five_way_stem_round_cap.step'))
print(f'five_way_stem_round_cap.step written: {part.Shape.BoundBox.ZLength:.2f} mm tall', flush=True)
