#!/bin/sh
# Builds the left half for simulation, then runs the Renode tests on it.
# Usage: firmware/sim/run.sh. Results (log.html, report.html) go to
# $SPLITZMK_SIM_RESULTS, or /tmp/splitzmk-sim.
set -eu

sim=$(cd "$(dirname "$0")" && pwd)
firmware=$(dirname "$sim")
results=${SPLITZMK_SIM_RESULTS:-/tmp/splitzmk-sim}

"$firmware/zmk.sh" sh -c 'mkdir -p build && west build -p -s zmk/app -d build/sim_left \
    -b seeeduino_xiao_ble -- -DSHIELD=splitzmk_left -DZMK_CONFIG=/west/firmware \
    -DEXTRA_DTC_OVERLAY_FILE=/west/firmware/sim/sim.overlay \
    -DEXTRA_CONF_FILE=/west/firmware/sim/sim.conf >build/sim_left.log 2>&1 \
    || { tail -n 40 build/sim_left.log; exit 1; }'

mkdir -p "$results"
exec docker run --rm --user "$(id -u):$(id -g)" -e HOME=/tmp \
    -v splitzmk-west:/west:ro -v "$sim":/sim:ro -v "$results":/results \
    docker.io/antmicro/renode:1.16.1 \
    renode-test --variable ELF:/west/build/sim_left/zephyr/zmk.elf -r /results /sim/splitzmk.robot
