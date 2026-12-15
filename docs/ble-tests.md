# Bluetooth tests

The Bluetooth tests run both halves and a test host (a small Zephyr program that plays the computer) on [BabbleSim](https://babblesim.github.io/)'s simulated 2.4 GHz radio. ZMK's own test runner (`app/run-ble-test.sh` in ZMK v0.3) builds each one for `nrf52_bsim`: Zephyr's simulated nRF52, compiled as a Linux program, with its radio and encryption hardware modeled. The halves pair with each other and the host pairs with the left half, encryption included. The test then compares the reports the host receives with an expected list.

Keys and the right stick are mocks. The keymap, the [transform](../firmware/boards/shields/splitzmk/splitzmk-transform.dtsi) and the [right stick's link and listener](../firmware/boards/shields/splitzmk/splitzmk-split.dtsi) are the board's own. The [Renode tests](renode.md) cover what's on the board itself: the matrix pins, the ADC and the stick driver.

## What they check

| Case | Does | Host receives |
| --- | --- | --- |
| `right-half-keys` | The left half taps Q at 10 s. The right half taps its pinky's top key at 12 s and its 5-way's up at 13.2 s. | `q`, `;`, Up, each pressed and released |
| `right-stick` | The right half's stick moves right 10 and up 5, then left 10 and down 5 | Two cursor movements of exactly those amounts |

The expected reports are worked out by hand:

- **Keyboard reports** are 8 bytes: the modifiers, a reserved byte, then up to six keycodes (ZMK v0.3, `app/include/zmk/hid.h`, lines 277 to 285). Q is 0x14.
- **The right half's keys.** Its own column 0 becomes column 5 through the right half's column offset. The transform puts that column in keymap position 9, `;` (0x33). Its 5-way's up contact (row 4, its column 1, so column 6) is position 43, Up (0x52).
- **Mouse reports** are 9 bytes: the buttons, then X, Y, wheel and pan as 16-bit little-endian numbers (same file, lines 315 to 321). Right 10 is `0a 00`; up 5 is −5, `fb ff`. The right stick's listener has no input processors, so the host sees the stick's values unchanged.

Breaking the configuration on purpose shows each case catches its part:

| Break | Result | Case that caught it |
| --- | --- | --- |
| The right half's outer columns swapped in the transform | J (0x0d) instead of `;` | `right-half-keys` |
| A 1/2 scaler on the right stick's listener | 5 and −2 instead of 10 and −5 | `right-stick` |

## Run them

Docker is the only requirement. From the repository root:

```sh
firmware/tests/ble/run.sh                   # every case
firmware/tests/ble/run.sh right-half-keys   # one case
```

The script runs in ZMK's build image through [`firmware/zmk.sh`](../firmware/zmk.sh), with the same `splitzmk-west` volume as the keymap tests. The first run adds BabbleSim to that workspace and builds it (40 MB, about 2 minutes). After that, a run takes about a minute. Each case prints `PASS` or `FAILED`; a failure shows the difference from the expected list.

The [Firmware workflow](../.github/workflows/firmware.yml) runs them in its `ble-tests` job.

## Read a failure

The diff's `-` lines are expected, its `+` lines are what the host received. The case's full log has every device's output, with `d_00` for the left half, `d_02` for the host and `d_03` for the right half:

```sh
docker run --rm -v splitzmk-west:/west docker.io/zmkfirmware/zmk-build-arm:3.5 cat /west/zmk/app/build/tests/splitzmk/tests/ble/<case>/output.log
```

A case that "did not build" shows its errors when built by hand, after one `run.sh`. The left half:

```sh
firmware/zmk.sh sh -c 'cd zmk/app && c=tests/splitzmk/tests/ble/<case> && west build -d build/$c -b nrf52_bsim -- -DZMK_CONFIG=$PWD/$c -DCONFIG_ZMK_SPLIT_ROLE_CENTRAL=y'
```

The right half:

```sh
firmware/zmk.sh sh -c 'cd zmk/app && c=tests/splitzmk/tests/ble/<case> && west build -d build/${c}_peripheral -b nrf52_bsim -- -DZMK_CONFIG=$PWD/$c -DEXTRA_DTC_OVERLAY_FILE=$PWD/$c/peripheral.overlay'
```

## How the cases are built

Each case is a folder in [`firmware/tests/ble/`](../firmware/tests/ble/):

| File | What it is |
| --- | --- |
| `nrf52_bsim.keymap` | Both halves' build: includes [`splitzmk.dtsi`](../firmware/tests/ble/splitzmk.dtsi) (the keymap, transform and right stick's link), and lists the left half's key presses |
| `peripheral.overlay` | Adds [`right.dtsi`](../firmware/tests/ble/right.dtsi) to make the right half, with its key presses or stick motion |
| `siblings.txt` | The other programs on the radio: the test host (`-subscribe_to_pointer_report` for mouse reports) and the right half |
| `events.patterns` | The `sed` patterns that keep the host's pairing line and its reports |
| `snapshot.log` | The expected output, written by hand |

`right.dtsi` repeats two settings from `splitzmk_right.overlay`, which includes XIAO-only parts: the column offset of 5 and the stick feeding the link. The [netlist check](ergogen.md#netlist-check) checks the real column offset against the boards.

The test host is plain Zephyr, so `run.sh` builds it without the ZMK-only modules (zmk-joystick and zmk-analog-input-driver), whose shields name ZMK settings it lacks. ZMK's runner takes cases by their path under `zmk/app`, so `run.sh` links the `firmware/` folder there as `tests/splitzmk`; that path also names the programs in `siblings.txt`.

Not covered: the right half's battery level reaching the host (the simulated nRF52 has no ADC), switching Bluetooth profiles, and USB.
