*** Comments ***
The left half's real firmware on a simulated XIAO nRF52840 Plus (splitzmk.resc).
Keys are pressed through the key matrix model, and the stick and battery are set
through the ADC model. Expected values are worked out by hand in
docs/renode.md.

*** Variables ***
${ELF}                        ${EMPTY}
${UART}                       sysbus.uart0
${MATRIX}                     gpio0.matrix

*** Keywords ***
Start Left Half
    Execute Command           path add @${CURDIR}
    Execute Command           $elf=@${ELF}
    Execute Command           include @splitzmk.resc
    Create Terminal Tester    ${UART}    defaultPauseEmulation=True
    Start Emulation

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
