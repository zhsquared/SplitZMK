#!/bin/sh
# Runs both halves and a test host on BabbleSim's simulated radio, with ZMK's
# test runner, zmk/app/run-ble-test.sh.
# Usage: firmware/tests/ble/run.sh [case]; with no case, every case runs.
set -eu

firmware=$(cd "$(dirname "$0")/../.." && pwd)
exec "$firmware/zmk.sh" sh -euc '
    if [ ! -x tools/bsim/bin/bs_2G4_phy_v1 ]; then
        west config manifest.group-filter -- +babblesim
        west update --fetch-opt=--filter=tree:0
        mkdir -p build
        make -C tools/bsim everything >build/bsim.log 2>&1 || { tail -n 20 build/bsim.log; exit 1; }
    fi

    # The test host is plain Zephyr: leave out the ZMK-only modules, whose
    # shields name ZMK settings it lacks.
    modules=$(for dir in $(west list -f "{abspath}"); do
        case "$dir" in */zmk|*/zmk-joystick|*/zmk-analog-input-driver) continue ;; esac
        if [ -f "$dir/zephyr/module.yml" ]; then printf "%s;" "$dir"; fi
    done)
    cd zmk/app
    mkdir -p build
    west build -p auto -d build/tests/ble/central -b nrf52_bsim tests/ble/central -- \
        -DZEPHYR_MODULES="$modules" >build/ble-host.log 2>&1 || { tail -n 20 build/ble-host.log; exit 1; }
    cp build/tests/ble/central/zephyr/zephyr.exe /west/tools/bsim/bin/ble_test_central.exe

    # The runner takes cases by their path under zmk/app, which also names the
    # programs in siblings.txt. Linking the whole firmware folder keeps every
    # "../" in the cases inside the link, where CMake resolves it as the
    # preprocessor does.
    ln -sfn /west/firmware tests/splitzmk
    export BSIM_COMPONENTS_PATH=/west/tools/bsim/components BSIM_OUT_PATH=/west/tools/bsim
    BLE_TESTS_NO_CENTRAL_BUILD=y BLE_TESTS_QUIET_OUTPUT=y exec ./run-ble-test.sh "tests/splitzmk/tests/ble/${1:-}"' sh "$@"
