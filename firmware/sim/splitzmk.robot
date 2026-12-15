*** Comments ***
The left half's real firmware on a simulated XIAO nRF52840 (splitzmk.resc).
Keys are pressed through the key matrix model, and the stick and battery are set
through the ADC model. Expected values are worked out by hand in
docs/renode.md.

*** Variables ***
${ELF}                        ${EMPTY}
${UART}                       sysbus.uart0
${MATRIX}                     gpio0.matrix
@{ROW_PINS}                   28    29    4    5    9

*** Keywords ***
Load Left Half
    Execute Command           path add @${CURDIR}
    Execute Command           $elf=@${ELF}
    Execute Command           include @splitzmk.resc
    Create Terminal Tester    ${UART}    defaultPauseEmulation=True

Start Left Half
    Load Left Half
    Start Emulation

Register Should Be
    [Arguments]               ${address}    ${mask}    ${expected}
    ${value}=                 Execute Command    sysbus ReadDoubleWord ${address}
    ${masked}=                Evaluate    int('''${value}'''.strip(), 16) & ${mask}
    Should Be Equal As Integers    ${masked}    ${expected}

Wait For Boot
    Wait For Line On Uart     Welcome to ZMK!

Tap And Expect Keycode
    [Arguments]               ${row}    ${column}    ${keycode}
    Execute Command           ${MATRIX} Press ${row} ${column}
    Wait For Line On Uart     hid_listener_keycode_pressed: usage_page 0x07 keycode ${keycode}
    Execute Command           ${MATRIX} Release ${row} ${column}
    Wait For Line On Uart     hid_listener_keycode_released: usage_page 0x07 keycode ${keycode}

Wait For Stick Calibration
    Wait For Line On Uart     ch 0 calibrated: avg:2048
    Wait For Line On Uart     ch 1 calibrated: avg:2048

*** Test Cases ***
Boots With Settings, Bluetooth And The Battery
    Start Left Half
    Wait For Line On Uart     fs_nvs: 8 Sectors of 4096 bytes
    Wait For Boot
    Wait For Line On Uart     bt_hci_core: Identity:
    Wait For Line On Uart     start_scanning: Scanning successfully started
    # 3.9 V through the 1 MOhm and 510 kOhm divider, which P0.14 switches on.
    Wait For Line On Uart     bvd_sample_fetch: ADC raw 1499 ~ 1317 mV => 3899 mV
    Wait For Line On Uart     Setting BAS GATT battery level to 60.

Types From The Matrix
    Start Left Half
    Wait For Boot
    Tap And Expect Keycode    0    0    0x14
    Tap And Expect Keycode    2    1    0x1B

Five-Way On The NFC Row
    Start Left Half
    Wait For Boot
    Tap And Expect Keycode    4    1    0x52
    Tap And Expect Keycode    4    0    0x50
    Tap And Expect Keycode    4    4    0x28

Stick Calibrates With Its Pots Powered
    Start Left Half
    Wait For Stick Calibration
    Should Not Be On Uart     Mouse scroll set to    timeout=0.5

Stick Scrolls
    Start Left Half
    Wait For Stick Calibration
    Execute Command           saadc SetStick 0.95 0.5
    Wait For Line On Uart     Mouse scroll set to 1/0
    Execute Command           saadc SetStick 0.5 0.95
    Wait For Line On Uart     Mouse scroll set to 0/-1

Sleeps On Battery With Every Key Able To Wake It
    Load Left Half
    # Renode's clock model always reports USB power, and ZMK never sleeps on USB.
    Execute Command           sysbus SetHookAfterPeripheralRead clock "if offset in (0x11C, 0x124, 0x438): value = 0"
    Create Log Tester         5
    Start Emulation
    Wait For Boot
    # sim.conf puts it to sleep after 20 idle seconds: POWER's SYSTEMOFF, which
    # Renode's clock model logs, since it doesn't model System OFF.
    Execute Command           emulation RunFor "25"
    Wait For Log Entry        offset 0x500 (PowerUsbRegisterStatus+0xc8), value 0x1.
    # In System OFF a pin's DETECT wakes the chip. Each row is an input with its
    # pull-down, sensing high (PIN_CNF 0x20004), and each column drives high
    # (P1.11 to P1.15), so any key raises its row.
    FOR    ${pin}    IN    @{ROW_PINS}
        ${address}=           Evaluate    hex(0x50000700 + 4 * ${pin})
        Register Should Be    ${address}    0x3000F    0x20004
    END
    Register Should Be        0x50000804    0xF800    0xF800
    Register Should Be        0x50000814    0xF800    0xF800
    Execute Command           ${MATRIX} Press 0 0
    Register Should Be        0x50000510    0x10000000    0x10000000
