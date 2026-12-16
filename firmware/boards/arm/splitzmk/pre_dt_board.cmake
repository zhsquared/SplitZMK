# The nRF52840's I2C and SPI instances share addresses.
list(APPEND EXTRA_DTC_FLAGS "-Wno-unique_unit_address_if_enabled")
