# Hardware test

This test runs the real firmware on two XIAOs and one stick on breadboards, before any PCB is ordered. It checks the parts of the design that only hardware can prove:

- NFC2 works as a GPIO and powers the stick's pots.
- The stick driver reads both axes through the 1 kΩ and 1 nF filters.
- The battery reading (every 60 s) doesn't stop the stick.
- Keys and the stick press work through the matrix and its diodes.
- NFC1 works as the 5-way switch's row, and the stick's power pulses on NFC2 don't leak into it.
- The right stick's motion reaches the computer through the left half.
- Which way each axis runs, so the firmware's directions match the boards.

The parts are in the [bill of materials](bom.md#breadboard-test). Commands are for Linux.

## 1. Prepare the parts

1. **NFC wires.** Solder a 15 cm length of 30 AWG wire to each of the NFC1 and NFC2 pads on the back of each XIAO, and label them. [Seeed's back pinout](https://files.seeedstudio.com/wiki/XIAO-BLE/XIAO_nRF52840_back_pinout.png) labels the pads; they're the two at the end away from the USB port. NFC2 (P0.10) is the one nearer the VUSB, GND and 3V3 edge; NFC1 (P0.09) is nearer the middle. Seeed's design files give the two test pads the opposite reference names, so go by position. Run the wires out past the board's edge, since the back faces the breadboard.
2. **Stick wires.** Solder a 15 cm wire to eight of the stick's pins: the three X pins, the three Y pins, one pin of the switch row nearer the stick and one pin of the far switch row. Label each wire as you go.

Pin names, looking down at the stick's knob with the Y pins pointing away from you and the X pins on your right:

| Pins | Order | Use |
| --- | --- | --- |
| Y pins (far side) | Left to right: Y3, Y2, Y1 | Power, wiper, ground |
| X pins (right side) | Far to near: X3, X2, X1 | Power, wiper, ground |
| Switch pins (near side, two rows of two) | Near row, far row | Pressing the stick joins the near row to the far row |

## 2. Get the firmware

The [Firmware workflow](../.github/workflows/firmware.yml) builds a `-logging` version of each half that also logs over USB serial. Download the latest run's files:

```sh
run=$(gh run list --repo zhsquared/SplitZMK --workflow Firmware --branch main --limit 1 --json databaseId --jq '.[0].databaseId')
gh run download "$run" --repo zhsquared/SplitZMK --name firmware --dir /tmp/splitzmk-firmware
ls /tmp/splitzmk-firmware
```

Install a serial terminal for the logs: `sudo apt install tio`.

## 3. Flash both XIAOs

For each XIAO:

1. Plug it in by USB-C.
2. Double-press its reset button (next to the USB port). A USB drive appears, usually named `XIAO-SENSE`.
3. Copy the file to the drive; the XIAO restarts on its own:
   - First XIAO (left): `cp /tmp/splitzmk-firmware/splitzmk_left-logging.uf2 /media/$USER/XIAO*/`
   - Second XIAO (right): `cp /tmp/splitzmk-firmware/splitzmk_right-logging.uf2 /media/$USER/XIAO*/`

Mark which XIAO is which.

## 4. Wire the left half

XIAO pins, from the top with the USB port pointing away from you:

```text
          USB
   D0  o       o  5V
   D1  o       o  GND
   D2  o       o  3V3
   D3  o       o  D10
   D4  o       o  D9
   D5  o       o  D8
   D6  o       o  D7
```

Stick:

| From | Through | To |
| --- | --- | --- |
| NFC2 wire | | X3 and Y3 |
| GND | | X1 and Y1 |
| X2 | 1 kΩ | D0 |
| Y2 | 1 kΩ | D1 |
| D0 | 1 nF | GND |
| D1 | 1 nF | GND |
| Near switch row | | D8 (column C3) |
| Far switch row | 1N4148: wire to the plain end, banded end to D5 | D5 (row R3) |

Never connect the stick to 5V; the XIAO's analog pins take 3.3 V at most.

Test keys: each is a tactile button from a column pin to a 1N4148's plain end, with the diode's banded end on the row pin. Use two diagonally opposite pins of the button, which only connect when it's pressed.

| Button | Column pin | Row pin | Left half types |
| --- | --- | --- | --- |
| 1 | D6 (C1) | D2 (R0) | q |
| 2 | D7 (C2) | D4 (R2) | x |
| 3 | D9 (C4) | D2 (R0) | p |
| 4 | D10 (C5) | D3 (R1) | g |

With the stick's press on C3 and R3, the four buttons and the press reach every row and column of R0 to R3.

5-way stand-ins: five more buttons wired the same way, each from a column pin through its own diode, with all five banded ends on the NFC1 wire (row R4). On the boards, the 5-way switch's contacts take these places.

| Button | Column pin | Types |
| --- | --- | --- |
| 5 | D6 (C1) | Left arrow |
| 6 | D7 (C2) | Up arrow |
| 7 | D8 (C3) | Down arrow |
| 8 | D9 (C4) | Right arrow |
| 9 | D10 (C5) | Enter |

## 5. Test the left half

1. Start the log first, in a second terminal: `tio /dev/ttyACM0`. It waits for the XIAO and connects when it appears, so the startup lines aren't missed.
2. Plug the left XIAO into the computer and keep your hands off the stick for a second. The firmware finds the stick's resting center from its first 50 readings (about half a second), so a touch then skews the center until the next power-up.

| Test | What to look for |
| --- | --- |
| Startup log | One `ch 0 calibrated: avg:...` and one `ch 1 calibrated: avg:...` line, about a second after plugging in. Errors such as `AVDD GPIO not ready` or `Could not setup channel` mean the stick isn't running. |
| Keys | In a text editor, buttons 1 to 4 type `q`, `x`, `p`, `g`. |
| Stick press | Right-clicks (a context menu opens). |
| 5-way row | Buttons 5 to 9 type the left, up, down and right arrows and Enter. |
| No stray presses | While you move the stick, no arrows or Enter appear on their own. |
| Scrolling | With the OS's natural scrolling off: away from you scrolls up, toward you scrolls down, right scrolls right, left scrolls left. |
| Rest | Let go of the stick: nothing scrolls for 10 seconds. |
| Battery reading | Keep scrolling now and then for 3 minutes: scrolling still works after the 1 and 2 minute marks. |
| Range | Push the stick fully each way and note the `raw:` values the log prints; at rest, the `avg:` from the startup lines. |

A dead stick with clean startup logs points at NFC2: with no power on the pots, both axes read the same at every position.

## 6. Test the right half

1. Move the stick and its parts to the second breadboard and wire them to the right XIAO as in section 4, with the nine buttons the same way.
2. Hold the stick as it sits on the right board, a half turn from the left's: **Y pins toward you, X pins on your left.**
3. Plug in the left XIAO, then the right one (by USB to the computer or to a phone charger). Keep your hands off the stick for a second after each. The halves find each other on their own; the right one's log is on the next port, such as `tio /dev/ttyACM1`.

| Test | What to look for |
| --- | --- |
| Keys | Buttons 1 to 4 type `;`, `.`, `l`, `m`. |
| Stick press | Left-clicks. |
| 5-way row | Buttons 5 to 9 type the same as on the left half. |
| Cursor | Away from you moves the cursor up, right moves it right. Speed rises gradually with tilt. |
| Rest | Let go: the cursor stays still. |
| Battery reading | Move the cursor now and then for 3 minutes: it still works after the 1 and 2 minute marks. |

## 7. Battery (optional)

1. Solder the LiPo to the left XIAO's BAT+ and BAT- pads on the back (Seeed's back pinout labels them). Check the polarity twice.
2. Unplug the left XIAO's USB. The left half now talks to the computer over Bluetooth.
3. Pair it: run `bluetoothctl`, then `scan on`, and when `SplitZMK` appears, `pair <address>`, `trust <address>`, `connect <address>`.
4. Check the battery level: `upower -d | grep -A 12 -i splitzmk`.

## 8. Fix directions and feel

All settings are in [`firmware/boards/shields/splitzmk/`](../firmware/boards/shields/splitzmk/). After a change, push it; the Firmware workflow builds new files.

| Finding | Change |
| --- | --- |
| An axis runs backward on both halves | In `splitzmk_left.overlay`, add `&stick_x { invert-output; };` (or `&stick_y`); in `splitzmk_right.overlay`, delete that axis's `invert-output` block. The right board's stick is turned a half turn, so its axes always run opposite to the left's. |
| An axis runs backward on one half only | The wiring doesn't match section 4; check the X3/X1 or Y3/Y1 wires. |
| Drifts at rest | Raise `in-deadzone` (75) for both axes in `splitzmk.dtsi`. |
| Full tilt never reaches top speed | In `splitzmk.dtsi`, narrow `in-min` and `in-max` toward the logged `raw:` extremes. The driver keeps that range's width and centers it on the resting reading. NFC2's own drop lowers the top readings, by about 100 codes typically ([verification](verification.md#electricity), "The stick's signal"). |
| Cursor too fast or slow | Change `out-min` and `out-max` (now -15 and 15) in `splitzmk.dtsi`; that also changes scrolling. |
| Scrolling too fast or slow | Change `<&zip_scroll_scaler 1 40>` in `splitzmk_left.overlay`; a bigger second number scrolls slower. |
| Stray arrows or Enter while the stick moves | NFC2's pulses reach NFC1 (row R4); record it, since the fix is a board change. |
| Stick stops after about a minute | The battery reading conflicts with the stick's ADC readings; record it, since the fix is in the firmware. |

## Results to record

- Left: keys, press, the four scroll directions, rest, after 3 minutes.
- Right: keys, press, the four cursor directions, rest, after 3 minutes.
- 5-way row: buttons 5 to 9 on each half, and any stray presses.
- Startup `avg:` for each axis, and the `raw:` extremes for each direction.
- Battery level shown (optional).
- Anything that needed a change from section 8.
