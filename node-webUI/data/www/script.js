let ws = null;

// The board pushes its calibration with every update. The fields are filled
// from it once, and again after a save, so a value being typed is not
// overwritten by the next push.
let calibrationLoaded = false;

function initWebSocket() {
  ws = new WebSocket('ws://' + window.location.host + '/ws');
  ws.onopen = () => setText('link-state', 'connected');
  ws.onmessage = (event) => updateUI(JSON.parse(event.data));
  ws.onclose = () => {
    setText('link-state', 'disconnected, retrying');
    setTimeout(initWebSocket, 5000);
  };
}

function setText(id, text) {
  document.getElementById(id).textContent = text;
}

function onOff(value) {
  return value ? 'ON' : 'OFF';
}

function updateUI(data) {
  setText('network-mode', data.network.mode);
  setText('network-ssid', data.network.ssid);
  setText('network-ip', data.network.ip);

  for (let i = 1; i <= 8; i++) {
    setText(`di0${i}`, onOff(data.io.di[i - 1]));
    setText(`do0${i}`, onOff(data.io.do[i - 1]));
  }
  for (let i = 1; i <= 4; i++) {
    setText(`ai0${i}`, `${data.io.ai[i - 1].toFixed(3)} ${data.io.ai_unit[i - 1]}`);
  }
  for (let i = 1; i <= 2; i++) {
    setText(`ao0${i}`, data.io.ao_raw[i - 1]);
  }

  if (calibrationLoaded) return;
  calibrationLoaded = true;
  const cal = data.calibration;
  for (let i = 0; i < 4; i++) {
    document.getElementById(`adc_zero_${i}`).value = cal.adc_zero_offsets[i];
    document.getElementById(`adc_low_${i}`).value = cal.adc_low[i];
    document.getElementById(`adc_high_${i}`).value = cal.adc_high[i];
  }
  for (let i = 0; i < 2; i++) {
    document.getElementById(`dac_zero_${i}`).value = cal.dac_zero_offsets[i];
    document.getElementById(`dac_low_${i}`).value = cal.dac_low[i];
    document.getElementById(`dac_high_${i}`).value = cal.dac_high[i];
  }
}

function readField(id, parse) {
  return parse(document.getElementById(id).value);
}

function saveCalibration() {
  if (!ws || ws.readyState !== WebSocket.OPEN) {
    setText('save-status', 'not connected');
    return;
  }
  const calibration = {
    adc_zero_offsets: [],
    adc_low: [],
    adc_high: [],
    dac_zero_offsets: [],
    dac_low: [],
    dac_high: []
  };
  for (let i = 0; i < 4; i++) {
    calibration.adc_zero_offsets.push(readField(`adc_zero_${i}`, parseFloat));
    calibration.adc_low.push(readField(`adc_low_${i}`, (v) => parseInt(v, 10)));
    calibration.adc_high.push(readField(`adc_high_${i}`, (v) => parseInt(v, 10)));
  }
  for (let i = 0; i < 2; i++) {
    calibration.dac_zero_offsets.push(readField(`dac_zero_${i}`, parseFloat));
    calibration.dac_low.push(readField(`dac_low_${i}`, (v) => parseInt(v, 10)));
    calibration.dac_high.push(readField(`dac_high_${i}`, (v) => parseInt(v, 10)));
  }
  ws.send(JSON.stringify({ calibration }));
  calibrationLoaded = false;
  setText('save-status', 'sent');
}

document.getElementById('save-calibration').addEventListener('click', saveCalibration);

initWebSocket();
