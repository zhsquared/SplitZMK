#!/bin/sh
# Writes models/*.step and models/print/*.stl from models/parts.py with FreeCAD's freecad.cmd.
set -eu
cd "$(dirname "$0")"
. ../kibot/freecad_stage.sh
stage=$stage/models
mkdir -p "$stage"
cp parts.py make_models.py "$stage/"
SPLITZMK_MODELS_DIR="$stage" freecad.cmd -c "exec(open('$stage/make_models.py').read())"
for name in thb001p stick_cap_10mm choc_keycap_1u box_1mm; do
    cp "$stage/$name.step" "$name.step"
done
mkdir -p print
cp "$stage"/stick_cap_10mm_bore+*.stl print/
