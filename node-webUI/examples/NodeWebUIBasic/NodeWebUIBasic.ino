/*
 * Serves the Node UIO web interface.
 *
 * The page itself lives in the filesystem image, not the firmware. Upload it
 * once with PlatformIO's Upload Filesystem Image, or the page will 404 while
 * everything else works.
 */

#include <NodeUioAPI.h>
#include <NodeWebUI.h>

static const char* SSID = "your-network";
static const char* PASSWORD = "your-key";

NodeWebUI webui(80);

void setup() {
  Serial.begin(115200);
  uio().begin();

  // Something has to own the radio. Standalone, that is this sketch.
  uio().connect(SSID, PASSWORD);
}

void loop() {
  uio().update();
  webui.update();   // starts serving once the network is up

  if (webui.running()) {
    static uint32_t last = 0;
    if (millis() - last > 5000) {
      last = millis();
      Serial.printf("clients: %lu\n", (unsigned long)webui.clients());
    }
  }
}
