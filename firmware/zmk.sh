#!/bin/sh
# Runs a command in ZMK's build image, from the west workspace root (/west).
# ZMK and Zephyr live in the splitzmk-west Docker volume, so only the first run,
# or a change to west.yml, downloads them.
# Usage: firmware/zmk.sh <command> [args]
set -eu

firmware=$(cd "$(dirname "$0")" && pwd)
exec docker run --rm -e ZMK_TESTS_VERBOSE \
    -v splitzmk-west:/west -v "$firmware":/west/firmware:ro \
    docker.io/zmkfirmware/zmk-build-arm:3.5 sh -euc '
        cd /west
        if ! cmp -s firmware/west.yml .west/tested-west.yml 2>/dev/null; then
            [ -d .west ] || west init -l firmware
            west update --fetch-opt=--filter=tree:0
            cp firmware/west.yml .west/tested-west.yml
        fi
        west zephyr-export >/dev/null
        exec "$@"' sh "$@"
