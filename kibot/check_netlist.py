#!/usr/bin/env python3
"""Check a generated SplitZMK board's netlist against the ZMK firmware.

Walks the board's nets the way current flows: every switch must reach one firmware
column and one firmware row through a diode pointing from the column toward the
row, land on a transform position in physical order, the stick, LED and fuel gauge
pins must match the firmware, and the power path must follow docs/rationale.md.
Uses only the standard library, so it runs without KiCad. Writes a Markdown report
and exits 1 when it finds a problem.
"""
import argparse
import math
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

# The E73 module footprint's pad numbers (ergogen/footprints/splitzmk/
# mcu_e73_nrf52840.js), from Ebyte's pin table.
MODULE_PADS = {str(pad): name for pad, name in enumerate([
    'P1.11', 'P1.10', 'P0.03', 'P0.28', 'GND', 'P1.13', 'P0.02', 'P0.29', 'P0.31', 'P0.30',
    'XL1', 'P0.26', 'XL2', 'P0.06', 'P0.05', 'P0.08', 'P1.09', 'P0.04', 'VDD', 'P0.12',
    'GND', 'P0.07', 'VDDH', 'GND', 'DCCH', 'RESET', 'VBUS', 'P0.15', 'D-', 'P0.17', 'D+',
    'P0.20', 'P0.13', 'P0.22', 'P0.24', 'P1.00', 'SWDIO', 'P1.02', 'SWDCLK', 'P1.04',
    'P0.09', 'P1.06', 'P0.10'], start=1)}
MODULE_PAD = {name: pad for pad, name in MODULE_PADS.items()}
# The BQ24075's pins by pad (ergogen/footprints/splitzmk/charger_bq24075.js); 17 is
# the exposed pad.
CHARGER_PADS = dict(zip(map(str, range(1, 18)), [
    'TS', 'BAT', 'BAT', 'CE', 'EN2', 'EN1', 'PGOOD', 'VSS', 'CHG', 'OUT', 'OUT', 'ILIM',
    'IN', 'TMR', 'SYSOFF', 'ISET', 'VSS']))
CHARGER_PAD = {name: pad for pad, name in CHARGER_PADS.items()}
# The charger's set resistors, each to ground: docs/rationale.md, "Charger".
CHARGER_RESISTORS = {'ISET': '3.9k', 'ILIM': '1.5k', 'TMR': '47k', 'TS': '10k'}
SAADC_AIN = {'P0.02': 0, 'P0.03': 1, 'P0.04': 2, 'P0.05': 3,
             'P0.28': 4, 'P0.29': 5, 'P0.30': 6, 'P0.31': 7}
# Alps SKRH catalog, "Dimensions" and "Circuit Diagram": each direction points at
# the body corner by its terminal (footprint frame, y down); Center has none.
FIVE_WAY_CONTACTS = {'1': ('A', (-1, -1)), '4': ('B', (1, -1)), '3': ('C', (-1, 1)),
                     '6': ('D', (1, 1)), '2': ('Center', None)}
ARROWS = {'up': '&kp UP', 'down': '&kp DOWN', 'left': '&kp LEFT', 'right': '&kp RIGHT'}


def parse_sexpr(text):
    """Parse KiCad's s-expression format into nested lists of strings."""
    tokens = re.finditer(r'\(|\)|"((?:[^"\\]|\\.)*)"|[^\s()"]+', text)
    stack = [[]]
    for token in tokens:
        value = token.group(0)
        if value == '(':
            stack.append([])
        elif value == ')':
            done = stack.pop()
            stack[-1].append(done)
        else:
            stack[-1].append(token.group(1) if token.group(1) is not None else value)
    return stack[0][0]


def children(node, key):
    return [child for child in node if isinstance(child, list) and child and child[0] == key]


class Footprint:
    def __init__(self, node):
        self.lib = node[1]
        self.ref = self.value = ''
        for prop in children(node, 'property'):
            if prop[1] == 'Reference':
                self.ref = prop[2]
            elif prop[1] == 'Value':
                self.value = prop[2]
        at = children(node, 'at')[0]
        self.x, self.y = float(at[1]), float(at[2])
        self.angle = float(at[3]) if len(at) > 3 else 0.0
        self.pads = {}
        for pad in children(node, 'pad'):
            nets = children(pad, 'net')
            # KiCad 9 writes (net id "name"); Ergogen's own output writes (net "name").
            name = nets[0][-1] if nets else ''
            if pad[1] and name:
                self.pads.setdefault(pad[1], name)

    def net(self, pad):
        return self.pads.get(pad, '')

    def nets(self):
        return set(self.pads.values())


def load_board(path):
    board = parse_sexpr(Path(path).read_text())
    return [Footprint(node) for node in children(board, 'footprint')]


def gpio_name(port, number):
    return f'P{port}.{int(number):02d}'


def block(text, start, end=';'):
    begin = text.index(start)
    return text[begin:text.index(end, begin)]


def load_firmware(firmware, half):
    board = Path(firmware) / 'boards/arm/splitzmk'
    dtsi = (board / 'splitzmk.dtsi').read_text()
    pinctrl = (board / 'splitzmk-pinctrl.dtsi').read_text()
    transform = (Path(firmware) / 'boards/shields/splitzmk/splitzmk-transform.dtsi').read_text()
    overlay = (board / f'splitzmk_{half}.dts').read_text()
    keymap = (Path(firmware) / 'splitzmk.keymap').read_text()
    pins = lambda text: [gpio_name(port, n) for port, n in re.findall(r'<&gpio(\d)\s+(\d+)', text)]
    offset = re.search(r'col-offset\s*=\s*<(\d+)>', overlay)
    # The first layer after the keymap's compatible line is the base layer.
    start = keymap.index('bindings = <', keymap.index('compatible = "zmk,keymap"')) + len('bindings = <')
    base = keymap[start:keymap.index('>;', start)]
    bindings = ['&' + ' '.join(b.split()) for b in base.split('&')[1:]]
    channels = {int(c): int(a) for c, a in re.findall(r'channel@(\d+)\s*\{[^}]*?NRF_SAADC_AIN(\d+)', dtsi)}
    stick = {}
    for axis in ('x', 'y'):
        node = block(dtsi, f'stick_{axis}:', '};')
        channel = int(re.search(r'io-channels\s*=\s*<&adc\s+(\d+)>', node).group(1))
        power = pins(re.search(r'avdd-gpios\s*=\s*<[^>]*>', node).group(0))[0]
        stick[axis.upper()] = {'ain': channels.get(channel), 'power': power}
    return {
        'rows': pins(block(dtsi, 'row-gpios')),
        'cols': pins(block(dtsi, 'col-gpios')),
        'transform': [(int(r), int(c)) for r, c in re.findall(r'RC\((\d+),(\d+)\)', block(transform, 'map = <', '>;'))],
        'col_offset': int(offset.group(1)) if offset else 0,
        'bindings': bindings,
        'stick': stick,
        'leds': {color: gpio_name(port, n) for color, port, n in
                 re.findall(r'led_(\w+): \w+ \{\s*gpios = <&gpio(\d) (\d+)', dtsi)},
        'i2c': {line: gpio_name(port, n) for line, port, n in
                re.findall(r'TWIM_(SDA|SCL), (\d), (\d+)', block(pinctrl, 'i2c0_default', '};'))},
    }


def direction(footprint, corner):
    # KiCad turns a footprint counterclockwise on screen, with y pointing down.
    a = math.radians(footprint.angle)
    x = corner[0] * math.cos(a) + corner[1] * math.sin(a)
    y = -corner[0] * math.sin(a) + corner[1] * math.cos(a)
    if abs(x) > abs(y):
        return 'right' if x > 0 else 'left'
    return 'down' if y > 0 else 'up'


def check(board_path, firmware_dir):
    stem = Path(board_path).stem
    half = 'left' if '_left' in stem else 'right' if '_right' in stem else None
    if half is None:
        raise SystemExit(f'{stem}: the board name must say _left or _right')
    footprints = load_board(board_path)
    fw = load_firmware(firmware_dir, half)
    problems = []
    on_net = {}
    for fp in footprints:
        for net in fp.nets():
            on_net.setdefault(net, set()).add(fp.ref)

    mcus = [fp for fp in footprints if 'mcu_e73' in fp.lib]
    if len(mcus) != 1:
        return [f'expected one E73 module footprint, found {len(mcus)}'], {}
    mcu = mcus[0]
    gpio_net = {MODULE_PADS[pad]: net for pad, net in mcu.pads.items() if pad in MODULE_PADS}
    ground = mcu.net(MODULE_PAD['GND'])

    def nets_for(gpios, what):
        found = []
        for i, gpio in enumerate(gpios):
            if gpio not in gpio_net:
                problems.append(f'firmware {what} {i} uses {gpio}, which no module pad on this board carries')
            found.append(gpio_net.get(gpio))
        return found

    row_nets = nets_for(fw['rows'], 'row')
    col_nets = nets_for(fw['cols'], 'column')
    diodes = [fp for fp in footprints if 'diode' in fp.lib]

    # Each switching element is a pair of nets that a press joins.
    elements = []
    for fp in footprints:
        if 'switch_mx' in fp.lib or 'switch_choc' in fp.lib:
            nets = sorted(fp.nets())
            if len(nets) != 2:
                problems.append(f'{fp.ref}: expected 2 nets on the switch, found {nets}')
                continue
            label = next((n for n in nets if n not in col_nets), fp.ref)
            elements.append({'ref': fp.ref, 'label': label, 'kind': 'key', 'nets': nets, 'fp': fp})
        elif 'joystick' in fp.lib:
            elements.append({'ref': fp.ref, 'label': 'stick press', 'kind': 'stick',
                             'nets': [fp.net('SW1'), fp.net('SW2')], 'fp': fp})
        elif 'five_way' in fp.lib:
            for pad, (contact, corner) in FIVE_WAY_CONTACTS.items():
                elements.append({'ref': fp.ref, 'label': f'5-way {contact}', 'kind': 'five_way',
                                 'nets': [fp.net(pad), fp.net('5')], 'fp': fp,
                                 'direction': direction(fp, corner) if corner else 'press'})

    def paths(a, b, anode_pad='2', cathode_pad='1'):
        found = []
        for column, middle in ((a, b), (b, a)):
            for d in diodes:
                anode, cathode = d.net(anode_pad), d.net(cathode_pad)
                # Column, switch, diode, row: the keys and the stick press.
                if column in col_nets and anode == middle and cathode in row_nets:
                    found.append((row_nets.index(cathode), col_nets.index(column), d.ref, middle))
                # Column, diode, switch, row: the 5-way, whose contacts share a common.
                if middle in row_nets and cathode == column and anode in col_nets:
                    found.append((row_nets.index(middle), col_nets.index(anode), d.ref, column))
        return found

    positions = {}
    for e in elements:
        found = paths(*e['nets'])
        if len(found) != 1:
            reversed_found = paths(*e['nets'], anode_pad='1', cathode_pad='2')
            hint = f'; diode {reversed_found[0][2]} points the wrong way' if reversed_found else ''
            problems.append(f'{e["ref"]} ({e["label"]}): {len(found)} column-to-row paths{hint}')
            continue
        row, col, diode, middle = found[0]
        if len(on_net.get(middle, ())) != 2:
            problems.append(f'{e["ref"]} ({e["label"]}): its node {middle} joins {sorted(on_net[middle])}, not just a switch and {diode}')
        rc = (row, col + fw['col_offset'])
        e.update(rc=rc, diode=diode)
        if rc in positions:
            problems.append(f'{e["ref"]} ({e["label"]}) and {positions[rc]["ref"]} ({positions[rc]["label"]}) share RC{rc}')
        positions[rc] = e
        if rc not in fw['transform']:
            problems.append(f'{e["ref"]} ({e["label"]}): RC{rc} is not in the transform')
            continue
        e['index'] = fw['transform'].index(rc)
        e['binding'] = fw['bindings'][e['index']] if e['index'] < len(fw['bindings']) else '(none)'
        expected = ARROWS.get(e.get('direction'))
        if e['kind'] == 'five_way' and e['binding'] in ARROWS.values() and e['binding'] != expected:
            problems.append(f'{e["label"]} points {e["direction"]} but types {e["binding"]}')

    cols_here = range(fw['col_offset'], fw['col_offset'] + len(col_nets))
    for rc in fw['transform']:
        if rc[1] in cols_here and rc not in positions:
            problems.append(f'transform position RC{rc} has no switch on this board')

    # The keymap reads left to right within a transform row and top to bottom within a column.
    placed = [e for e in elements if 'index' in e and e['kind'] != 'five_way']
    for row in sorted({e['rc'][0] for e in placed}):
        line = sorted((e for e in placed if e['rc'][0] == row), key=lambda e: e['index'])
        for left, right in zip(line, line[1:]):
            if left['fp'].x >= right['fp'].x:
                problems.append(f'keymap row {row}: {left["label"]} comes before {right["label"]} but sits to its right')
    for col in sorted({e['rc'][1] for e in placed}):
        column = sorted((e for e in placed if e['rc'][1] == col), key=lambda e: e['rc'][0])
        for upper, lower in zip(column, column[1:]):
            if upper['fp'].y >= lower['fp'].y:
                problems.append(f'column {col}: {upper["label"]} is row {upper["rc"][0]} but sits below {lower["label"]}')

    # Stick: wiper, series resistor, ADC pin with a capacitor to ground; pots powered from the firmware's pin.
    stick_rows = []
    sticks = [fp for fp in footprints if 'joystick' in fp.lib]
    passives = [fp for fp in footprints if 'passive' in fp.lib]
    for js in sticks:
        for axis in ('X', 'Y'):
            wiper, power, low = js.net(axis + '2'), js.net(axis + '3'), js.net(axis + '1')
            resistors = [p for p in passives if p.ref.startswith('R') and wiper in p.nets()]
            if len(resistors) != 1:
                problems.append(f'stick {axis}: expected one resistor on {wiper}, found {len(resistors)}')
                continue
            adc = (resistors[0].nets() - {wiper}).pop()
            caps = [p for p in passives if p.ref.startswith('C') and p.nets() == {adc, ground}]
            gpio = next((g for g, n in gpio_net.items() if n == adc), None)
            ain = SAADC_AIN.get(gpio)
            wanted = fw['stick'][axis]
            if len(caps) != 1:
                problems.append(f'stick {axis}: expected one capacitor from {adc} to ground, found {len(caps)}')
            if ain is None or ain != wanted['ain']:
                problems.append(f'stick {axis}: the board reads it on {gpio} (AIN{ain}), the firmware on AIN{wanted["ain"]}')
            if gpio_net.get(wanted['power']) != power:
                problems.append(f'stick {axis}: pots powered from {power}, firmware drives {wanted["power"]}')
            if low != ground:
                problems.append(f'stick {axis}: pot low end on {low}, not ground')
            stick_rows.append((axis, f'{resistors[0].ref} {resistors[0].value}',
                               f'{caps[0].ref} {caps[0].value}' if caps else '-', f'{gpio} (AIN{ain})', power))

    power_rows = power_path(footprints, mcu, gpio_net, ground, fw, problems)

    # Every module GPIO wired to another part must be one the firmware uses.
    used = set(fw['rows']) | set(fw['cols']) | {s['power'] for s in fw['stick'].values()}
    used |= {g for g, a in SAADC_AIN.items() if a in {s['ain'] for s in fw['stick'].values()}}
    used |= set(fw['leds'].values()) | set(fw['i2c'].values())
    pin_rows = []
    for pad, name in sorted(MODULE_PADS.items(), key=lambda kv: int(kv[0])):
        net = mcu.net(pad)
        others = sorted(on_net.get(net, set()) - {mcu.ref}) if net != ground else ['ground']
        if name.startswith('P') and others and name not in used:
            problems.append(f'module {name} is wired to {", ".join(others)} but the firmware never uses it')
        pin_rows.append((pad, name, net or '-', ', '.join(others) or '-'))

    report = {'board': stem, 'half': half, 'elements': elements, 'stick': stick_rows,
              'power': power_rows, 'pins': pin_rows}
    return problems, report


def power_path(footprints, mcu, gpio_net, ground, fw, problems):
    """Check the module's supply, the charger, battery, switch, gauge, SWD and LEDs;
    returns the report's rows."""
    rows = []

    def expect(what, ok, detail):
        rows.append((what, detail if ok else 'PROBLEM'))
        if not ok:
            problems.append(f'power: {what}: {detail}')

    def parts(kind):
        return [fp for fp in footprints if kind in fp.lib]

    def single(kind, what):
        found = parts(kind)
        if len(found) != 1:
            problems.append(f'power: expected one {what}, found {len(found)}')
        return found[0] if len(found) == 1 else None

    def between(a, b, prefix):
        return [fp for fp in footprints if fp.ref.startswith(prefix) and 'passive' in fp.lib
                and fp.nets() == {a, b}]

    module = {name: mcu.net(pad) for pad, name in MODULE_PADS.items()}
    charger = single('charger_bq24075', 'BQ24075 charger')
    gauge = single('fuel_gauge_max17048', 'MAX17048 fuel gauge')
    switch = single('power_switch', 'power switch')
    swd = single('tag_connect_tc2030', 'TC2030 pad set')
    headers = parts('conn_pico_ezmate')
    usb = next((h for h in headers if '4' in h.pads), None)
    battery = next((h for h in headers if '4' not in h.pads), None)
    if not (usb and battery):
        problems.append('power: expected a 4-pin USB header and a 2-pin battery header')
    if not (charger and gauge and switch and swd and usb and battery):
        return rows
    pin = {name: charger.net(pad) for pad, name in CHARGER_PADS.items()}
    bat, vbus, out = pin['BAT'], module['VBUS'], pin['OUT']

    expect('USB header', [usb.net(n) for n in '1234'] == [vbus, module['D-'], module['D+'], ground],
           f'pins 1 to 4 on {usb.net("1")}, {usb.net("2")}, {usb.net("3")}, {usb.net("4")}: '
           'the module\'s VBUS, D-, D+ and ground')
    expect('charger supply', pin['IN'] == vbus and out == module['VDDH'] and pin['EN1'] == out,
           f'IN on VBUS ({pin["IN"]}), OUT on the module\'s VDDH ({out}), EN1 on OUT for the 500 mA mode')
    expect('charger grounds', {pin['EN2'], pin['CE'], pin['VSS']} == {ground},
           'EN2, CE and VSS on ground')
    for name, value in CHARGER_RESISTORS.items():
        found = between(pin[name], ground, 'R')
        expect(f'charger {name}', len(found) == 1 and found[0].value == value,
               f'{len(found)} resistor(s) to ground, {", ".join(f.value for f in found) or "none"}; wanted {value}')

    # Battery: header pin 1, the P-MOSFET's drain; its source on the charger's BAT, gate on ground.
    fets = [fp for fp in parts('sot23') if fp.net('3') == battery.net('1')]
    expect('battery polarity FET', battery.net('2') == ground and len(fets) == 1
           and fets[0].net('1') == ground and fets[0].net('2') == bat,
           f'header pin 1 to the drain, source on BAT ({bat}), gate and header pin 2 on ground')

    # Switch: common on SYSOFF; on grounds it, off pulls it to the battery through 100 kΩ.
    pullup = between(switch.net('1'), bat, 'R')
    expect('power switch', switch.net('2') == pin['SYSOFF'] and switch.net('3') == ground
           and len(pullup) == 1 and pullup[0].value == '100k',
           'common on SYSOFF, ON end on ground, OFF end through 100k to BAT')
    holds = [fp for fp in parts('sot23') if fp.net('3') == pin['SYSOFF'] and fp.net('2') == ground]
    gate = holds[0].net('1') if len(holds) == 1 else None
    expect('USB holds SYSOFF low', gate is not None and len(between(vbus, gate, 'R')) == 1
           and len(between(gate, ground, 'R')) == 1,
           'an N-MOSFET from SYSOFF to ground, its gate through a resistor from VBUS and one to ground')

    g = dict(zip('12345678', ['CTG', 'CELL', 'VDD', 'GND', 'ALRT', 'QSTRT', 'SCL', 'SDA']))
    gp = {name: gauge.net(pad) for pad, name in g.items()}
    expect('fuel gauge', gp['CELL'] == bat and gp['VDD'] == bat
           and {gp['CTG'], gp['QSTRT'], gp['GND'], gauge.net('9')} == {ground}
           and gp['SDA'] == gpio_net.get(fw['i2c'].get('SDA')) and gp['SCL'] == gpio_net.get(fw['i2c'].get('SCL')),
           f'CELL and VDD on BAT, SDA and SCL on the firmware\'s {fw["i2c"].get("SDA")} and {fw["i2c"].get("SCL")}')

    expect('DC-DC inductor', len(between(module['DCCH'], module['VDD'], 'L')) == 1, 'one inductor from DCCH to VDD')
    crystals = [fp for fp in parts('crystal') if fp.nets() == {module['XL1'], module['XL2']}]
    expect('32.768 kHz crystal', len(crystals) == 1, 'across XL1 and XL2')
    expect('SWD pads', [swd.net(n) for n in '12345'] == [module['VDD'], module['SWDIO'], module['RESET'],
                                                           module['SWDCLK'], ground],
           'pins 1 to 5 on VDD, SWDIO, RESET, SWDCLK and ground')
    buttons = [fp for fp in parts('button') if fp.nets() == {module['RESET'], ground}]
    expect('reset button', len(buttons) == 1, 'from RESET to ground')

    # LEDs: anode (pad 2) to cathode (pad 1), with one resistor on either side.
    def in_series(a, b, led):
        anode, cathode = led.net('2'), led.net('1')
        return ((anode == a and len(between(cathode, b, 'R')) == 1)
                or (cathode == b and len(between(a, anode, 'R')) == 1))

    leds = parts('led_')
    for color, gpio in sorted(fw['leds'].items()):
        lit = [led for led in leds if in_series(gpio_net.get(gpio), ground, led)]
        expect(f'status LED {color}', len(lit) == 1, f'from {gpio} to ground, through a resistor')
    charging = [led for led in leds if in_series(out, pin['CHG'], led)]
    expect('charging LED', len(charging) == 1, 'from OUT to CHG, through a resistor')
    return rows


def write_report(path, problems, report):
    lines = [f'# Netlist check: {report["board"]}', '',
             f'Firmware half: {report["half"]}. Problems: {len(problems)}.', '']
    if problems:
        lines += ['## Problems', ''] + [f'- {p}' for p in problems] + ['']
    lines += ['## Matrix', '', '| Switch | Element | Position (x, y) | Diode | RC | Keymap index | Base layer |',
              '| --- | --- | --- | --- | --- | --- | --- |']
    for e in sorted(report['elements'], key=lambda e: e.get('index', 999)):
        where = f'({e["fp"].x:g}, {e["fp"].y:g})'
        label = e['label'] + (f', points {e["direction"]}' if e.get('direction', 'press') != 'press' else '')
        lines.append(f'| {e["ref"]} | {label} | {where} | {e.get("diode", "-")} | '
                     f'{e.get("rc", "-")} | {e.get("index", "-")} | `{e.get("binding", "-")}` |')
    lines += ['', '## Stick', '', '| Axis | Resistor | Capacitor | ADC pin | Pot power |', '| --- | --- | --- | --- | --- |']
    lines += [f'| {" | ".join(row)} |' for row in report['stick']]
    lines += ['', '## Power', '', '| Check | Wiring |', '| --- | --- |']
    lines += [f'| {" | ".join(row)} |' for row in report['power']]
    lines += ['', '## Module pins', '', '| Pad | Pin | Net | Also on |', '| --- | --- | --- | --- |']
    lines += [f'| {" | ".join(row)} |' for row in report['pins']]
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text('\n'.join(lines) + '\n')


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument('board', help='a generated board, such as pcbs/splitzmk_left.kicad_pcb')
    parser.add_argument('--firmware', default=str(ROOT / 'firmware'))
    parser.add_argument('--report', help='Markdown report path (default reports/netlist/<board>.md)')
    args = parser.parse_args()
    problems, report = check(args.board, args.firmware)
    report_path = Path(args.report or ROOT / 'reports/netlist' / (Path(args.board).stem + '.md'))
    if report:
        write_report(report_path, problems, report)
    placed = sum(1 for e in report.get('elements', []) if 'index' in e)
    print(f'Netlist check: {placed} switch contacts matched to the firmware, {len(problems)} problems. Report: {report_path}')
    for problem in problems:
        print(f'  {problem}', file=sys.stderr)
    return 1 if problems else 0


if __name__ == '__main__':
    sys.exit(main())
