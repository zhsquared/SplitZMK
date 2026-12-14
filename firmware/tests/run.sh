#!/bin/sh
# Runs the keymap tests with ZMK's own test runner, zmk/app/run-test.sh.
# Usage: firmware/tests/run.sh [case]; with no case, every case runs.
set -eu

firmware=$(cd "$(dirname "$0")/.." && pwd)
exec "$firmware/zmk.sh" sh -c 'cd zmk/app && exec ./run-test.sh "/west/firmware/tests${1:+/$1}"' sh "$@"
