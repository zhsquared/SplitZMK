# Battery life

An estimate for each half, from ZMK's own power model plus the parts SplitZMK adds. The case holds a 254050 cell (2.5 x 40 x 50 mm, 500 mAh); the table also covers smaller cells.

## Model

ZMK's power profiler page computes battery life from currents measured on nice!nano boards (ZMK v0.3, `docs/src/data/power.js`, `zmkBase`; `docs/src/components/power-estimate.js`):

- **Bluetooth, idle:** the left half (central) draws 490 µA keeping its link to the right half, plus 23 µA per paired computer; the right half (peripheral) draws 20 µA.
- **Typing:** 380 µA (left) and 365 µA (right) while keys are held, for 2% of the awake time.
- **The battery:** 5% self-discharge a month, and 85% of its capacity usable (80% in the pessimistic case, which also adds 20% to the current).
- **Asleep:** the share of time in deep sleep draws only the board's own standby and the battery's self-discharge.

SplitZMK adds:

- **The XIAO's standby:** 5 µA, at all times (Seeed's "standby power consumption" for the XIAO nRF52840; forum measurements vary with the setup).
- **The stick's polling:** at rest the driver reads both axes every 100 ms (`poll-period-downshift-ms` in `splitzmk.dtsi`). Each read powers the two 10 kΩ pots in parallel (0.66 mA) and the ADC (1.24 mA while sampling; nRF52840 Product Specification, "SAADC active", ISAADC,RUN) for about 100 µs, so 0.66 + 1.24 = 1.9 µA on average. The CPU's wake for each poll isn't counted.

One paired computer; average current I = self-discharge + 5 µA + (Bluetooth + typing + stick) × (1 − share asleep); life = capacity × 0.85 ÷ I.

## Estimate

| Half | Battery | 50% asleep (ZMK's default) | Never asleep |
| --- | --- | --- | --- |
| Left | 110 mAh | 14 days (11 pessimistic) | 7 days (6) |
| Left | 200 mAh | 25 days (20) | 13 days (10) |
| Left | 300 mAh | 37 days (29) | 19 days (15) |
| Left | 500 mAh, the case's cell | 59 days (46) | 31 days (25) |
| Right | 110 mAh | 143 days (112) | 93 days (73) |
| Right | 200 mAh | 211 days (166) | 147 days (116) |
| Right | 300 mAh | 263 days (206) | 193 days (151) |
| Right | 500 mAh, the case's cell | 326 days (256) | 257 days (202) |

- **The left half sets the charging rhythm:** its Bluetooth link to the right half is 95% of its awake draw. This is how ZMK splits work; the left half also talks to the computer.
- **The stick costs little:** 1.9 µA, under 0.4% of the left half's awake draw.
- **Asleep, the XIAO and the battery dominate:** deep sleep (System OFF) is 0.4 µA for the chip itself (nRF52840 Product Specification, "Sleep", IOFF_RAMOFF_RESET), against the XIAO's 5 µA and the battery's self-discharge.

Real draw depends on the XIAO's own parts and on how often the halves talk, so a measurement on the first board is the check that counts.
