/*
 * Mirrors the digital inputs to the outputs, and the first analog input
 * (0-20 mA) to the first analog output (0-10 V).
 *
 * Everything goes through NodeUioAPI, which is the same surface the OpenPLC
 * blocks use.
 */

#include <NodeUioAPI.h>

void setup() {
  Serial.begin(115200);

  if (uio().begin() != UIO_OK) {
    Serial.println("board did not come up");
  }

  // The range only sets the scaling. It has to match the channel's solder
  // bridge, shown here as the board ships; see docs/HARDWARE.md.
  uio().setInputRange(0, UIO_CURRENT);   // AI01 reads 0..20 mA
  uio().setOutputRange(0, UIO_VOLTAGE);  // AO01 drives 0..10 V
  uio().setHatPower(true);
}

void loop() {
  uio().update();

  for (uint8_t channel = 0; channel < UIO_DIGITAL_INPUTS; channel++) {
    bool on = false;
    if (uio().digitalIn(channel, on) == UIO_OK) {
      uio().setDigitalOut(channel, on);
    }
  }

  float milliamps = 0.0f;
  if (uio().analogIn(0, milliamps) == UIO_OK) {
    uio().setAnalogOut(0, milliamps / 2.0f);
  }
}
