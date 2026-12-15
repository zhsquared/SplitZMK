#!/usr/bin/env python3
"""Simulate one stick axis from the moment the firmware powers the pot to the ADC's sample.

The driver (zmk-joystick, input_analog_axis_hires.c) drives NFC2 high and starts the
read at once, so the 1 nF filter charges from 0 V and the SAADC samples at the end
of its 40 µs acquisition time. This runs that circuit in ngspice, through its
shared library (KiCad installs libngspice), over the pot's position and tolerance,
the GPIO's output resistance, and the sample capacitor's leftover charge from the
other axis. It reports, in 12-bit codes, how far the sample is from where the input
settles (settling, must stay under 1 code) and how far that is from the ideal pot
voltage (the GPIO's drop, for calibration to absorb). Exits 1 if settling fails.
"""
import argparse
import ctypes
import ctypes.util
import itertools
import sys

VDD = 3.3
CODES = 4096          # 12-bit; gain 1/4 against VDD/4 spans 0 V to VDD
T_SAMPLE = 40e-6      # zephyr,acquisition-time in the shield's ADC channels
R_FILTER = 1e3
C_FILTER = 1e-9
# nRF52840 Product Specification, SAADC electrical specification: CSAMPLE 2.5 pF
# typical, RINPUT above 1 MΩ.
C_SAMPLE = 2.5e-12
R_INPUT = 1e6
R_SWITCH = 100.0      # the sample switch; small next to the source, so its value barely matters
POT = 10e3            # C&K THB Series datasheet, p. C-10: 10 kΩ ± 20%
POT_TOLERANCE = (0.8, 1.0, 1.2)
POSITIONS = (0.05, 0.25, 0.5, 0.75, 0.95)
# Standard drive guarantees VOH ≥ VDD - 0.4 V at 0.5 mA (about 800 Ω, the worst case);
# Nordic's engineers put the typical drop near 0.1 V (200 Ω) or lower.
R_GPIO = (50.0, 200.0, 800.0)
SETTLING_LIMIT = 1.0  # codes


class VectorInfo(ctypes.Structure):
    _fields_ = [('v_name', ctypes.c_char_p), ('v_type', ctypes.c_int), ('v_flags', ctypes.c_short),
                ('v_realdata', ctypes.POINTER(ctypes.c_double)), ('v_compdata', ctypes.c_void_p),
                ('v_length', ctypes.c_int)]


SEND_CHAR = ctypes.CFUNCTYPE(ctypes.c_int, ctypes.c_char_p, ctypes.c_int, ctypes.c_void_p)
SEND_STAT = ctypes.CFUNCTYPE(ctypes.c_int, ctypes.c_char_p, ctypes.c_int, ctypes.c_void_p)
EXIT = ctypes.CFUNCTYPE(ctypes.c_int, ctypes.c_int, ctypes.c_bool, ctypes.c_bool, ctypes.c_int, ctypes.c_void_p)
BG_RUNNING = ctypes.CFUNCTYPE(ctypes.c_int, ctypes.c_bool, ctypes.c_int, ctypes.c_void_p)


class NgSpice:
    def __init__(self):
        path = ctypes.util.find_library('ngspice') or 'libngspice.so.0'
        self.lib = ctypes.CDLL(path)
        self.lib.ngGet_Vec_Info.restype = ctypes.POINTER(VectorInfo)
        self.output = []
        # ngspice keeps these pointers, so they must outlive every call.
        self.callbacks = (SEND_CHAR(lambda text, _id, _user: self.output.append(text.decode()) or 0),
                          SEND_STAT(lambda _text, _id, _user: 0),
                          EXIT(lambda _status, _immediate, _quit, _id, _user: 0),
                          BG_RUNNING(lambda _running, _id, _user: 0))
        send_char, send_stat, on_exit, bg_running = self.callbacks
        self.lib.ngSpice_Init(send_char, send_stat, on_exit, None, None, bg_running, None)

    def run(self, netlist):
        lines = [line.encode() for line in netlist.strip().splitlines()]
        array = (ctypes.c_char_p * (len(lines) + 1))(*lines, None)
        self.lib.ngSpice_Command(b'destroy all')
        self.lib.ngSpice_Command(b'remcirc')
        if self.lib.ngSpice_Circ(array) != 0:
            raise RuntimeError('ngspice rejected the circuit:\n' + '\n'.join(self.output[-20:]))
        self.lib.ngSpice_Command(b'run')
        return {name: self.vector(name) for name in ('time', 'v(samp)', 'v(ain)')}

    def vector(self, name):
        info = self.lib.ngGet_Vec_Info(name.encode())
        if not info:
            raise RuntimeError(f'ngspice has no vector {name}:\n' + '\n'.join(self.output[-20:]))
        return [info.contents.v_realdata[i] for i in range(info.contents.v_length)]


def value_at(times, values, t):
    for i in range(1, len(times)):
        if times[i] >= t:
            f = (t - times[i - 1]) / (times[i] - times[i - 1])
            return values[i - 1] + f * (values[i] - values[i - 1])
    return values[-1]


def netlist(position, pot, r_gpio, v_previous):
    return f"""
* SplitZMK stick axis: NFC2 powers the pot at t = 0; the filter feeds the SAADC
Vgpio drv 0 PWL(0 0 10n {VDD})
Rgpio drv pwr {r_gpio}
Rtop pwr wiper {pot * (1 - position)}
Rbot wiper 0 {pot * position}
Rf wiper ain {R_FILTER}
Cf ain 0 {C_FILTER} IC=0
Rin ain 0 {R_INPUT}
Rsw ain samp {R_SWITCH}
Cs samp 0 {C_SAMPLE} IC={v_previous}
.tran 20n {T_SAMPLE * 4} uic
.end
"""


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument('-o', '--output', help='write a Markdown report here')
    args = parser.parse_args()
    spice = NgSpice()
    rows, worst_settling = [], 0.0
    for r_gpio, tolerance, position in itertools.product(R_GPIO, POT_TOLERANCE, POSITIONS):
        pot = POT * tolerance
        settling, static = 0.0, None
        for v_previous in (0.0, VDD):
            result = spice.run(netlist(position, pot, r_gpio, v_previous))
            sample = value_at(result['time'], result['v(samp)'], T_SAMPLE)
            final = result['v(ain)'][-1]
            settling = max(settling, abs(sample - final) / VDD * CODES)
            static = (final - position * VDD) / VDD * CODES
        worst_settling = max(worst_settling, settling)
        rows.append((r_gpio, pot, position, settling, static))

    failed = worst_settling >= SETTLING_LIMIT
    lines = ['# Stick ADC simulation', '',
             f'ngspice, one axis: NFC2 (output resistance below) powers a {POT / 1e3:g} kΩ pot at t = 0; '
             f'{R_FILTER / 1e3:g} kΩ and {C_FILTER * 1e9:g} nF filter; SAADC {C_SAMPLE * 1e12:g} pF sample '
             f'capacitor starting at 0 V or VDD; sample at {T_SAMPLE * 1e6:g} µs. Codes are 12-bit, 0 V to VDD.', '',
             '| GPIO resistance | Pot | Position | Settling error (codes) | Drop from ideal (codes) |',
             '| --- | --- | --- | --- | --- |']
    lines += [f'| {r:g} Ω | {p / 1e3:g} kΩ | {pos:.0%} | {s:.3f} | {d:+.1f} |' for r, p, pos, s, d in rows]
    lines += ['', f'Worst settling error: {worst_settling:.3f} codes (limit {SETTLING_LIMIT:g}).',
              'Result: ' + ('FAIL' if failed else 'PASS')]
    report = '\n'.join(lines) + '\n'
    if args.output:
        with open(args.output, 'w') as out:
            out.write(report)
    print(report)
    return 1 if failed else 0


if __name__ == '__main__':
    sys.exit(main())
