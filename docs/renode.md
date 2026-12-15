# Renode tests

The Renode tests run the left half's real firmware, the ARM program a XIAO would run, on [Renode](https://renode.io/)'s simulated nRF52840. Small models stand in for the board around the chip: the key matrix, the stick's pots and the XIAO's battery divider. The tests press keys, move the stick and set the battery voltage, then check the firmware's log. They exercise the parts the [keymap tests](keymap-tests.md) can't: the matrix scan on the XIAO's real pins, the ADC readings, the stick driver and Bluetooth start-up.

## What they check

| Test | Does | Expects |
| --- | --- | --- |
| Boots With Settings, Bluetooth And The Battery | Boots with the battery at 3.9 V | Settings storage mounts (8 sectors of 4 KB); Bluetooth starts and scans for the right half; the battery reads 3899 mV, 60% |
| Types From The Matrix | Presses row 0, column 0, then row 2, column 1 | `q` (0x14), then `x` (0x1B) |
| Five-Way On The NFC Row | Presses up, left and press on row 4 (P0.09, an NFC pin) | Up (0x52), Left (0x50), Enter (0x28) |
| Stick Calibrates With Its Pots Powered | Leaves the stick centered | Both axes calibrate at 2048, and nothing scrolls |
| Stick Scrolls | Tilts X to 95%, then Y to 95% | One step right (`1/0`), then one wheel step (`0/-1`) |
| Sleeps On Battery With Every Key Able To Wake It | Hides USB power, then leaves the board idle for 25 s (the simulation build sleeps after 20 s) | ZMK writes POWER's SYSTEMOFF; every row is an input with its pull-down, sensing high (PIN_CNF 0x20004); every column (P1.11 to P1.15) drives high; a press raises its row, the DETECT that wakes a real chip |

The expected values are worked out by hand:

- **Battery.** 3.9 V over the divider is 3.9 × 510 / 1510 = 1.3172 V at AIN7. At gain 1/6 against the 0.6 V reference and 12 bits, that's 1.3172 × (1/6) / 0.6 × 4096 = 1498.7, read as 1499. ZMK turns it back into 1499 × 600 × 6 / 4096 = 1317 mV at the pin, 1317 × 1510 / 510 = 3899 mV at the battery, and 3899 × 2 / 15 − 459 = 60% (ZMK v0.3, `app/src/battery.c`, lines 38 to 48).
- **Stick center.** Each pot at half its travel gives half of 3.3 V. At gain 1/4 against VDD/4, that's half of 4096: 2048. Unpowered pots read 0, so a center of 2048 also shows the firmware powers them through JOY_PWR before reading.
- **Scrolling.** The left stick scrolls. X at 95% reads about 13 counts per poll, and the left listener's scroll scaler divides by 40, so every third or fourth poll scrolls one step right. The listener inverts Y, so Y at 95% scrolls the wheel by −1.

Breaking the firmware on purpose shows each test catches its part:

| Break | Result | Test that caught it |
| --- | --- | --- |
| The stick's power on the wrong pin | Calibrates at 0 | Both stick tests |
| The battery switch at the wrong polarity | Raw 4095, "10655 mV" | Boot test |
| Two rows swapped | `q` never comes | Matrix test |
| No `wakeup-source` on the matrix | Rows disconnected in sleep (PIN_CNF 2) | Sleep test |

## Run them

Docker is the only requirement. From the repository root:

```sh
firmware/sim/run.sh
```

The script builds the left half for simulation in ZMK's image, through [`firmware/zmk.sh`](../firmware/zmk.sh) and the same `splitzmk-west` volume as the keymap tests. It then runs `renode-test` in Renode's image, `antmicro/renode:1.16.1` (0.37 GB download). A run takes about a minute.

Each test prints `OK` or `failed`, and a failure shows the log lines around it. The full results are in `/tmp/splitzmk-sim/log.html`, or in `$SPLITZMK_SIM_RESULTS` when set:

```sh
xdg-open /tmp/splitzmk-sim/log.html
```

The [Firmware workflow](../.github/workflows/firmware.yml) runs them in its `renode` job and keeps the results as the `renode-results` artifact.

## Try it by hand

After a `run.sh`, start Renode's monitor on the built firmware:

```sh
docker run --rm -it -v splitzmk-west:/west:ro -v "$PWD/firmware/sim":/sim:ro docker.io/antmicro/renode:1.16.1 renode --disable-gui --console
```

Then, in the monitor:

```
path add @/sim
$elf=@/west/build/sim_left/zephyr/zmk.elf
include @splitzmk.resc
showAnalyzer uart0
start
gpio0.matrix Press 0 0
gpio0.matrix Release 0 0
saadc SetStick 0.9 0.5
saadc SetBattery 3.7
quit
```

The firmware's log prints as `uart0:` lines. The battery is read at boot and then once a minute.

## How the simulation differs from the board

All the simulation's files are in [`firmware/sim/`](../firmware/sim/):

| File | What it does |
| --- | --- |
| `sim.overlay`, `sim.conf` | Turn on the XIAO's UART for the log, moved onto the QSPI flash's pins (P0.20, P0.24), since its own pins are columns C1 and C2; turn off the QSPI flash chip, which Renode doesn't model and ZMK doesn't use; and sleep after 20 idle seconds instead of 30 minutes. |
| `splitzmk.repl` | The chip plus the board: the UART in the nRF's legacy mode, Renode's USB model, and the two models below, wired to the firmware's pins. |
| `KeyMatrix.cs` | The key matrix: a pressed key connects its column (P1.11 to P1.15) to its row (P0.28, P0.29, P0.04, P0.05, P0.09). |
| `Saadc.cs` | The ADC. The stick's pots reach AIN0 and AIN1 only while JOY_PWR (P0.10) is high. The battery divider reaches AIN7 only while P0.14 is low; otherwise AIN7 sees the whole battery voltage. |
| `splitzmk.resc` | Fills in what Renode's nRF52840 leaves out (details below), then loads the firmware at 0x27000, after the bootloader. |
| `splitzmk.robot` | The tests. |

`splitzmk.resc` fills in these gaps in Renode's nRF52840:

- the flash page size and count, which size the settings storage
- the NFC pins already set as GPIOs (a real board writes this once, then resets)
- erased settings flash
- the GPIO LATCH register, which the nRF driver reads to learn which pin woke the matrix

The sleep test also hides USB power: Renode's clock model always reports it (`VBUSDETECT`), and ZMK never sleeps on USB. Renode doesn't model System OFF itself, so the test checks the pins that would wake the chip instead of waking it.

Not simulated:
- the right half and the link between the halves (Renode has no model of the nRF's Bluetooth encryption hardware); the [Bluetooth tests](ble-tests.md) cover the link
- USB to a computer
- power draw and sleep current, and the wake from System OFF itself (the sleep test checks the pins that cause it)
- ADC timing, oversampling and noise
