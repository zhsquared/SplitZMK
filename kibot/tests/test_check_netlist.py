"""Run the netlist check on the committed boards, then break the design on purpose."""
import shutil
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import check_netlist

ROOT = Path(__file__).resolve().parents[2]
LEFT = ROOT / 'pcbs/splitzmk_left.kicad_pcb'
RIGHT = ROOT / 'pcbs/splitzmk_right.kicad_pcb'
BOARD_DTSI = 'boards/arm/splitzmk/splitzmk.dtsi'


class NetlistCheckTest(unittest.TestCase):
    def firmware(self, file, old, new):
        """A copy of the firmware with one edit, which must apply exactly once."""
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        copy = Path(temporary.name) / 'firmware'
        shutil.copytree(ROOT / 'firmware', copy)
        path = copy / file
        text = path.read_text()
        self.assertEqual(text.count(old), 1, f'{old!r} in {file}')
        path.write_text(text.replace(old, new))
        return copy

    def problems(self, board=LEFT, firmware=ROOT / 'firmware'):
        return '\n'.join(check_netlist.check(board, firmware)[0])

    def test_committed_boards_match_the_firmware(self):
        for board in (LEFT, RIGHT):
            with self.subTest(board=board.name):
                problems, report = check_netlist.check(board, ROOT / 'firmware')
                self.assertEqual(problems, [])
                self.assertEqual(sum(1 for e in report['elements'] if 'index' in e), 24)

    def test_reversed_diode(self):
        footprints = check_netlist.load_board(LEFT)
        diode = next(fp for fp in footprints if fp.ref == 'D4')
        diode.pads['1'], diode.pads['2'] = diode.pads['2'], diode.pads['1']
        with mock.patch.object(check_netlist, 'load_board', return_value=footprints):
            self.assertIn('diode D4 points the wrong way', self.problems())

    def test_swapped_rows(self):
        firmware = self.firmware(BOARD_DTSI,
                                 '= <&gpio0 2 (GPIO_ACTIVE_HIGH | GPIO_PULL_DOWN)>\n'
                                 '            , <&gpio0 3 (GPIO_ACTIVE_HIGH | GPIO_PULL_DOWN)>',
                                 '= <&gpio0 3 (GPIO_ACTIVE_HIGH | GPIO_PULL_DOWN)>\n'
                                 '            , <&gpio0 2 (GPIO_ACTIVE_HIGH | GPIO_PULL_DOWN)>')
        self.assertIn('pinky_home is row 0 but sits below pinky_top', self.problems(firmware=firmware))

    def test_swapped_transform_columns(self):
        firmware = self.firmware('boards/shields/splitzmk/splitzmk-transform.dtsi',
                                 'RC(0,0) RC(0,1)', 'RC(0,1) RC(0,0)')
        self.assertIn('keymap row 0: ring_top comes before pinky_top but sits to its right',
                      self.problems(firmware=firmware))

    def test_arrow_against_its_direction(self):
        firmware = self.firmware('splitzmk.keymap', '&kp UP             &kp DOWN      &kp LEFT',
                                 '&kp DOWN           &kp UP        &kp LEFT')
        self.assertIn('5-way B points up but types &kp DOWN', self.problems(LEFT, firmware))

    def test_stick_on_the_wrong_adc_channel(self):
        firmware = self.firmware(BOARD_DTSI, 'io-channels = <&adc 0>;', 'io-channels = <&adc 1>;')
        self.assertIn('stick X: the board reads it on P0.04 (AIN2), the firmware on AIN3',
                      self.problems(firmware=firmware))

    def test_stick_power_on_the_wrong_pin(self):
        firmware = self.firmware(BOARD_DTSI,
                                 'io-channels = <&adc 0>;\n            avdd-gpios = <&gpio1 9 GPIO_ACTIVE_HIGH>;',
                                 'io-channels = <&adc 0>;\n            avdd-gpios = <&gpio0 9 GPIO_ACTIVE_HIGH>;')
        self.assertIn('stick X: pots powered from JOY_PWR, firmware drives P0.09', self.problems(firmware=firmware))

    def test_led_on_the_wrong_pin(self):
        firmware = self.firmware(BOARD_DTSI, 'gpios = <&gpio0 13 GPIO_ACTIVE_HIGH>;',
                                 'gpios = <&gpio0 12 GPIO_ACTIVE_HIGH>;')
        self.assertIn('power: status LED green: from P0.12 to ground, through a resistor',
                      self.problems(firmware=firmware))

    def test_wrong_charge_current_resistor(self):
        footprints = check_netlist.load_board(LEFT)
        iset = next(fp for fp in footprints if fp.value == '3.9k')
        iset.value = '2.2k'
        with mock.patch.object(check_netlist, 'load_board', return_value=footprints):
            self.assertIn('power: charger ISET: 1 resistor(s) to ground, 2.2k; wanted 3.9k', self.problems())

    def test_swapped_usb_pair(self):
        footprints = check_netlist.load_board(LEFT)
        header = next(fp for fp in footprints if 'conn_pico_ezmate' in fp.lib and '4' in fp.pads)
        header.pads['2'], header.pads['3'] = header.pads['3'], header.pads['2']
        with mock.patch.object(check_netlist, 'load_board', return_value=footprints):
            self.assertIn('power: USB header: pins 1 to 4 on VBUS, USB_D+, USB_D-, GND', self.problems())


if __name__ == '__main__':
    unittest.main()
