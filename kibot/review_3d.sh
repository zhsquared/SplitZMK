#!/bin/sh
# Opens a routed board in FreeCAD with each stick's cap shown at full tilt:
#   kibot/review_3d.sh [board]    (default splitzmk_left)
# Needs kicad-cli, FreeCAD and the 3D models (fetch_3d_models.sh). The scene is saved
# as <board>.FCStd in the stage folder, which FreeCAD's File > Open can reach.
set -eu
cd "$(dirname "$0")/.."
: "${SPLITZMK_3DMODELS:=$(cd .. && pwd)/3D models}"
export SPLITZMK_3DMODELS
board=${1:-splitzmk_left}

# The FreeCAD snap reads only its own folder, so the inputs are staged there.
stage=${SPLITZMK_FIT_STAGE:-$HOME/snap/freecad/common/splitzmk-fit}
mkdir -p "$stage"
cp kibot/review_3d.py kibot/check_stick.py models/parts.py "$stage/"
routed="pcbs/${board}_autorouted.kicad_pcb"
echo "Exporting $routed with its 3D models..."
kicad-cli pcb export step --subst-models -o "$stage/$board.step" "$routed" > /dev/null
echo "Opening FreeCAD; the review is saved as $stage/$board.FCStd"
SPLITZMK_FIT_BOARD="$stage/$board" SPLITZMK_FIT_PCB_LABEL="${board}_autorouted_PCB" \
    exec freecad "$stage/review_3d.py"
