# Keymap tests

The keymap tests run SplitZMK's own keymap, [`firmware/splitzmk.keymap`](../firmware/splitzmk.keymap), with simulated key presses and compare the keys it sends with an expected list. They use ZMK's own test runner (`app/run-test.sh` in ZMK v0.3), which builds the firmware as a Linux program (board `native_posix_64`) with a mock key matrix in place of the switches. No hardware is needed.

Each case presses keys by matrix row and column, so the [transform](../firmware/boards/shields/splitzmk/splitzmk-transform.dtsi) that turns them into keymap positions is tested too. The right half's columns are 5 to 9.

## What they check

| Case | Presses | Expected |
| --- | --- | --- |
| `hrm-tap` | A tapped quickly | `a`, no modifier |
| `hrm-hold` | T held past 200 ms, then Q | Shift+Q |
| `hrm-roll` | S, then T, released in order within 200 ms | `s` `t`, no modifier |
| `hrm-hyper` | A held past 200 ms, then W | GUI with Shift, Ctrl and Alt, then `w` |
| `layer-num` | Bspc held, then W; W again; Bspc tapped | `1`, `w`, Backspace |
| `layer-sym` | Tab held, then W | `!` |
| `layer-mouse` | Z held, then W | middle click |
| `stick-press` | Left stick press, right stick press | right click, left click |
| `five-way` | Each 5-way contact on both halves; then up with Bspc (Num) held | Up, Down, Left, Right, Enter on each half; Up |

Each case is a folder in [`firmware/tests/`](../firmware/tests/):

- `native_posix_64.keymap`: includes [`keymap.dtsi`](../firmware/tests/keymap.dtsi) (the real keymap and transform) and lists the presses.
- `keycode_events.snapshot`: the expected key events, written by hand from the keymap.
- `events.patterns`: the `sed` patterns that pick key and mouse button events out of the firmware's log.
- `native_posix_64.conf`: turns on mouse keys.

## Run them

Docker is the only requirement. From the repository root:

```sh
firmware/tests/run.sh             # every case
firmware/tests/run.sh hrm-roll    # one case
```

The script runs inside ZMK's build image, `zmkfirmware/zmk-build-arm:3.5` (0.66 GB download), through [`firmware/zmk.sh`](../firmware/zmk.sh). ZMK and Zephyr go into a Docker volume, `splitzmk-west` (about 2 GB), on the first run; later runs reuse it and download again only when [`firmware/west.yml`](../firmware/west.yml) changes. Each case prints `PASS` or `FAILED`; a failure shows the difference from the snapshot.

The [Firmware workflow](../.github/workflows/firmware.yml) runs them on every push that changes `firmware/`; a failure's diff is in the `keymap-tests` job's log.

## Read a failure

- `FAILED: <case> did not build`: rerun the case with the build output shown:

  ```sh
  ZMK_TESTS_VERBOSE=1 firmware/tests/run.sh <case>
  ```

- `FAILED: <case>`: the diff's `-` lines are expected, `+` lines are what the firmware sent. The case's full log, with hold-tap decisions and layer changes:

  ```sh
  docker run --rm -v splitzmk-west:/west docker.io/zmkfirmware/zmk-build-arm:3.5 cat /west/zmk/app/build/tests/<case>/keycode_events_full.log
  ```

Key events read `pressed: usage_page 0x07 keycode 0x14 implicit_mods 0x00 explicit_mods 0x00`. The keycode is the HID usage: 0x04 is A and 0x14 is Q (ZMK v0.3, `app/include/dt-bindings/zmk/hid_usage.h`, lines 294 and 310). The modifier bits are Ctrl 0x01, Shift 0x02, Alt 0x04 and GUI 0x08 (same, `modifiers.h`, lines 8 to 11). Implicit modifiers come with a key, like the Shift in `!`; explicit ones are on a modifier key, like Hyper's.

## Add a case

1. Copy a case folder and rename it.
2. In `native_posix_64.keymap`, list the presses as `ZMK_MOCK_PRESS(row, column, ms)` and `ZMK_MOCK_RELEASE(row, column, ms)`. The time is the wait after that event, so a hold past the 200 ms tapping term is a press with 250 (ZMK v0.3, `app/module/drivers/kscan/kscan_mock.c`, lines 52 to 79).
3. Write the expected events in `keycode_events.snapshot` by hand, from the keymap, before running it.
4. Run the case. If it fails, decide whether the keymap or the expectation is wrong before changing either.
