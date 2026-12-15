#!/bin/sh
# Downloads the 3D models the footprints reference into $SPLITZMK_3DMODELS,
# by default a "3D models" folder beside this repository. The models keep
# their makers' licenses, so they're fetched from the source and never committed.
set -eu

dest="${SPLITZMK_3DMODELS:-$(cd "$(dirname "$0")/.." && pwd)/3D models}"
mkdir -p "$dest"
cd "$dest"

fetch() {
    mkdir -p "$(dirname "$2")"
    curl -sSfL --retry 2 -o "$2" "$1"
    echo "fetched $2"
}

# MX switch and Kailh MX hotswap socket (MIT or CC BY-SA 4.0).
kiswitch=https://raw.githubusercontent.com/kiswitch/kiswitch/HEAD
fetch "$kiswitch/library/3dmodels/3d-library.3dshapes/SW_Cherry_MX_PCB.stp" kiswitch/SW_Cherry_MX_PCB.stp
fetch "$kiswitch/library/3dmodels/3d-library.3dshapes/SW_Hotswap_Kailh_MX.stp" kiswitch/SW_Hotswap_Kailh_MX.stp
fetch "$kiswitch/library/3dmodels/3d-library.3dshapes/SW_Kailh_Choc_V1.stp" kiswitch/SW_Kailh_Choc_V1.stp
fetch "$kiswitch/library/3dmodels/3d-library.3dshapes/SW_Hotswap_Kailh_Choc_V1.stp" kiswitch/SW_Hotswap_Kailh_Choc_V1.stp
fetch "$kiswitch/LICENSE-MIT" kiswitch/LICENSE-MIT

# 1U keycap from the OPK profile (Apache 2.0).
fetch https://raw.githubusercontent.com/cubiq/OPK/HEAD/export/STEP/row3_U1.step opk/row3_U1.step
fetch https://raw.githubusercontent.com/cubiq/OPK/HEAD/LICENSE opk/LICENSE

# Seeed XIAO nRF52840, Alps SSSS811101 power switch, Alps RKJXV122400R stick and
# Alps SKRHADE010 5-way switch.
fetch https://files.seeedstudio.com/wiki/XIAO-BLE/seeed-studio-xiao-nrf52840-3d-model.zip seeed_xiao/model.zip
fetch https://tech.alpsalpine.com/cms.media/product_3dcad_ssss811101_en_b279396e31.zip alps_ssss811101/model.zip
fetch https://tech.alpsalpine.com/cms.media/product_3dcad_rkjxv122400r_en_fa6e5e331f.zip alps_rkjxv122400r/model.zip
fetch https://tech.alpsalpine.com/cms.media/product_3dcad_skrhade010_en_c7842b6cfb.zip alps_skrhade010/model.zip
for archive in seeed_xiao alps_ssss811101 alps_rkjxv122400r alps_skrhade010; do
    (cd "$archive" && unzip -o -q model.zip)
done

echo "Models are in: $dest"
echo "The C&K THB001P model needs a manual download from C&K (Littelfuse); the footprint uses the Alps RKJXV122400R model."
