#!/bin/sh
# Checks each routed board's thumbstick cap against its keycaps in FreeCAD:
#   kibot/check_stick.sh [board...]
# Needs kicad-cli, FreeCAD's freecad.cmd and the 3D models (fetch_3d_models.sh).
# Reports go to reports/fit/<board>.md; the exit status is 1 if any board fails.
set -eu
cd "$(dirname "$0")/.."
: "${SPLITZMK_3DMODELS:=$(cd .. && pwd)/3D models}"
export SPLITZMK_3DMODELS
[ $# -gt 0 ] || set -- splitzmk_left splitzmk_right

# The FreeCAD snap reads only its own folder, so the inputs are staged there.
stage=${SPLITZMK_FIT_STAGE:-$HOME/snap/freecad/common/splitzmk-fit}
mkdir -p "$stage" reports/fit
cp kibot/check_stick.py models/parts.py "$stage/"
status=0
for board in "$@"; do
    routed="pcbs/${board}_autorouted.kicad_pcb"
    kicad-cli pcb export step --subst-models -o "$stage/$board.step" "$routed" > /dev/null
    cp "$routed" "$stage/$board.kicad_pcb"
    SPLITZMK_FIT_BOARD="$stage/$board" SPLITZMK_FIT_PCB_LABEL="${board}_autorouted_PCB" \
        freecad.cmd -c "exec(open('$stage/check_stick.py').read())" || status=1
    cp "$stage/$board.md" "reports/fit/$board.md"
done
exit $status
