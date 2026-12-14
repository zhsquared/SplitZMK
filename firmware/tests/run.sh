#!/bin/sh
# Runs the keymap tests with ZMK's own test runner, zmk/app/run-test.sh.
# Usage: firmware/tests/run.sh [case]; with no case, every case runs.
set -eu

image=docker.io/zmkfirmware/zmk-build-arm:3.5
tests=$(cd "$(dirname "$0")" && pwd)
firmware=$(dirname "$tests")

# On the host, rerun inside ZMK's build image. The west workspace (ZMK and
# Zephyr) lives in a Docker volume, so only the first run downloads it.
if [ -z "${SPLITZMK_IN_IMAGE:-}" ]; then
    exec docker run --rm -e SPLITZMK_IN_IMAGE=1 -e ZMK_TESTS_VERBOSE \
        -v splitzmk-west:/west -v "$firmware":/west/firmware:ro \
        "$image" /west/firmware/tests/run.sh "$@"
fi

cd "$(dirname "$firmware")"
if ! cmp -s firmware/west.yml .west/tested-west.yml 2>/dev/null; then
    [ -d .west ] || west init -l firmware
    west update --fetch-opt=--filter=tree:0
    cp firmware/west.yml .west/tested-west.yml
fi
west zephyr-export >/dev/null
cd zmk/app
exec ./run-test.sh "$tests${1:+/$1}"
