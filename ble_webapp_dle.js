/**
 * Connects to a Bluetooth device.
 * The background color shows if a Bluetooth device is connected (green) or
 * disconnected (red).
 * Allows to interact with the characteristics of the micro:bit Bluetooth UART
 * service.
 */

var bluetoothDevice;



/**
 * Object containing the Bluetooth UUIDs of all the services and
 * characteristics of the micro:bit.
 */
microbitUuid = {
    /**
     * Services
     */
    genericAccess:                              ["00001800-0000-1000-8000-00805f9b34fb", "Generic Access"],
    genericAttribute:                           ["00001801-0000-1000-8000-00805f9b34fb", "Generic Attribute"],
    deviceInformation:                          ["0000180a-0000-1000-8000-00805f9b34fb", "Device Information"],
    accelerometerService:                       ["e95d0753-251d-470a-a062-fa1922dfa9a8", "Accelerometer Service"],
    magnetometerService:                        ["e95df2d8-251d-470a-a062-fa1922dfa9a8", "Magnetometer Service"],
    buttonService:                              ["e95d9882-251d-470a-a062-fa1922dfa9a8", "Button Service"],
    ioPinService:                               ["e95d127b-251d-470a-a062-fa1922dfa9a8", "IO Pin Service"],
    ledService:                                 ["e95dd91d-251d-470a-a062-fa1922dfa9a8", "LED Service"],
    eventService:                               ["e95d93af-251d-470a-a062-fa1922dfa9a8", "Event Service"],
    dfuControlService:                          ["e95d93b0-251d-470a-a062-fa1922dfa9a8", "DFU Control Service"],
    temperatureService:                         ["e95d6100-251d-470a-a062-fa1922dfa9a8", "Temperature Service"],
    uartService:                                ["6e400001-b5a3-f393-e0a9-e50e24dcca9e", "UART Service"],
    /**
     * Characteristics
     */
    deviceName:                                 ["00002a00-0000-1000-8000-00805f9b34fb", "Device Name"],
    appearance:                                 ["00002a01-0000-1000-8000-00805f9b34fb", "Appearance"],
    peripheralPreferredConnectionParameters:    ["00002a04-0000-1000-8000-00805f9b34fb", "Peripheral Preferred Connection Parameters"],
    serviceChanged:                             ["00002a05-0000-1000-8000-00805f9b34fb", "Service Changed"],
    modelNumberString:                          ["00002a24-0000-1000-8000-00805f9b34fb", "Model Number String"],
    serialNumberString:                         ["00002a25-0000-1000-8000-00805f9b34fb", "Serial Number String"],
    hardwareRevisionString:                     ["00002a27-0000-1000-8000-00805f9b34fb", "Hardware Revision String"],
    firmwareRevisionString:                     ["00002a26-0000-1000-8000-00805f9b34fb", "Firmware Revision String"],
    manufacturerNameString:                     ["00002a29-0000-1000-8000-00805f9b34fb", "Manufacturer Name String"],
    accelerometerData:                          ["e95dca4b-251d-470a-a062-fa1922dfa9a8", "Accelerometer Data"],
    accelerometerPeriod:                        ["e95dfb24-251d-470a-a062-fa1922dfa9a8", "Accelerometer Period"],
    magnetometerData:                           ["e95dfb11-251d-470a-a062-fa1922dfa9a8", "Magnetometer Data"],
    magnetometerPeriod:                         ["e95d386c-251d-470a-a062-fa1922dfa9a8", "Magnetometer Period"],
    magnetometerBearing:                        ["e95d9715-251d-470a-a062-fa1922dfa9a8", "Magnetometer Bearing"],
    magnetometerCalibration:                    ["e95db358-251d-470a-a062-fa1922dfa9a8", "Magnetometer Calibration"],
    buttonAState:                               ["e95dda90-251d-470a-a062-fa1922dfa9a8", "Button A State"],
    buttonBState:                               ["e95dda91-251d-470a-a062-fa1922dfa9a8", "Button B State"],
    pinData:                                    ["e95d8d00-251d-470a-a062-fa1922dfa9a8", "Pin Data"],
    pinADConfiguration:                         ["e95d5899-251d-470a-a062-fa1922dfa9a8", "Pin AD Configuration"],
    pinIOConfiguration:                         ["e95db9fe-251d-470a-a062-fa1922dfa9a8", "Pin IO Configuration"],
    pwmControl:                                 ["e95dd822-251d-470a-a062-fa1922dfa9a8", "PWM Control"],
    ledMatrixState:                             ["e95d7b77-251d-470a-a062-fa1922dfa9a8", "LED Matrix State"],
    ledText:                                    ["e95d93ee-251d-470a-a062-fa1922dfa9a8", "LED Text"],
    scrollingDelay:                             ["e95d0d2d-251d-470a-a062-fa1922dfa9a8", "Scrolling Delay"],
    microbitRequirements:                       ["e95db84c-251d-470a-a062-fa1922dfa9a8", "MicroBit Requirements"],
    microbitEvent:                              ["e95d9775-251d-470a-a062-fa1922dfa9a8", "MicroBit Event"],
    clientRequirements:                         ["e95d23c4-251d-470a-a062-fa1922dfa9a8", "Client Requirements"],
    clientEvent:                                ["e95d5404-251d-470a-a062-fa1922dfa9a8", "Client Event"],
    dfuControl:                                 ["e95d93b1-251d-470a-a062-fa1922dfa9a8", "DFU Control"],
    temperature:                                ["e95d9250-251d-470a-a062-fa1922dfa9a8", "Temperature"],
    temperaturePeriod:                          ["e95d1b25-251d-470a-a062-fa1922dfa9a8", "Temperature Period"],
    txCharacteristic:                           ["6e400003-b5a3-f393-e0a9-e50e24dcca9e", "Tx Characteristic"],
    rxCharacteristic:                           ["6e400002-b5a3-f393-e0a9-e50e24dcca9e", "Rx Characteristic"],
    /**
     * Method that searches an UUID among the UUIDs of all the services and
     * characteristics and returns:
     * - in HTML blue color the name of the service/characteristic found.
     * - in HTML red color a message if the UUID has not been found.
     * @param uuid The service or characteristic UUID.
     * @param serviceOrCharacteristic True (or 1) if it is a service, and false
     * (or 0) if it is a characteristic.
     */
    searchUuid(uuid, serviceOrCharacteristic) {
        for (const key in microbitUuid) {
            if (uuid === microbitUuid[key][0]) {
                return "<font color='blue'>" + microbitUuid[key][1] + "</font>";
            }
        }
        if (serviceOrCharacteristic) {
            return "<font color='red'>Unknown Micro:Bit Service</font>";
        } else {
            return "<font color='red'>Unknown Micro:Bit Characteristic</font>";
        }
    },
}



/**
 * Function that adds string to the log. If newLine is true, it adds a new line
 * at the end of the string.
 * @param string String to print to the log.
 * @param newLine Boolean that specifies whether to start a new line or not.
 */
function addLog(string, newLine) {
    const htmlStr = newLine ? (string + "<br>") : string;
    document.getElementById("log").insertAdjacentHTML("beforeend", htmlStr);
}

/**
 * Function that adds string (and newline) to the log in bold and red color.
 * @param string String to print to the log.
 */
function addLogError(string) {
    addLog("<b><font color='red'>" + string + "</font></b>", true);
}

/**
 * Function that empties the log.
 */
function clearLog() {
    document.getElementById("log").innerHTML = "";
}

/**
 * Function that empties the App Rx field.
 */
function clearRx() {
    document.getElementById("rx").innerHTML = "";
}



/**
 * Function that turns the background color red.
 */
function onDisconnected() {
    document.getElementById("body").style = "background-color:#FFD0D0";
    if (isTransferring) {
        abortRequested = true;
        clearAckTimeout();
        if (transferResolve) {
            let res = transferResolve;
            transferResolve = null;
            res(false);
        }
    }
}



var txCharacteristic;
var rxCharacteristic;
let isRxListenerAttached = false;

/**
 * Function that updates the HTML element according to the UART characteristic.
 * Displays received data with CMD (Hex) and LEN (Decimal) headers, followed by hexadecimal payload.
 */
function readRx(event) {
    let value = new Uint8Array(event.target.value.buffer);
    
    // Check if the packet is long enough to contain CMD (2 bytes) and LEN (1 byte)
    if (value.length < 3) {
        addLogError("Received data too short!");
        return;
    }

    // Extract CMD (High and Low) in Hex format
    let cmdH = "0x" + value[0].toString(16).padStart(2, '0').toUpperCase();
    let cmdL = "0x" + value[1].toString(16).padStart(2, '0').toUpperCase();
    
    // Extract LEN in Decimal format (base 10)
    let lenDec = value[2].toString(10);

    // Build the formatted header string with decimal length
    let outputHtml = `CMD: (${cmdH} ${cmdL}) LEN: (${lenDec})<br>`;
    
    // Extract the actual payload and build the hex string
    let payloadBytes = value.subarray(3);
    for (let i = 0; i < payloadBytes.length; i++) {
        outputHtml += "0x" + payloadBytes[i].toString(16).padStart(2, '0').toUpperCase() + "&nbsp;";
        
        // Add a line break every 8 bytes
        if ((i + 1) % 8 === 0) {
            outputHtml += "<br>";
        }
    }
    
    // Add a final line break if it didn't end exactly on a 16-byte boundary
    if (payloadBytes.length > 0 && payloadBytes.length % 16 !== 0) {
        outputHtml += "<br>";
    }
    
    // Append to the App Rx display area with an extra line break for spacing between packets
    document.getElementById("rx").insertAdjacentHTML("beforeend", outputHtml + "<br>");
}

/**
 * Function that updates the TX using the corresponding Bluetooth characteristic.
 * Uses parsePayload to send actual hex binary and dynamically prepends the SPI command and payload length.
 */
function writeTx() {
    addLog("Writing App Tx... ", false);
    if (!bluetoothDevice) {
        addLogError("There is no device connected.");
    } else {
        if (bluetoothDevice.gatt.connected) {
            if (!rxCharacteristic) {
                addLogError("There is no RX characteristic (Device side).");
            } else {
                if (!("TextEncoder" in window)) {
                    addLogError("Sorry, this browser does not support TextEncoder...");
                } else {
                    // Get input and parse into binary Uint8Array
                    let exactText = document.getElementById("txText").value;
                    let payloadBytes = parsePayload(exactText);
                    
                    if (payloadBytes.length === 0) {
                        addLogError("Payload is empty.");
                        return;
                    }
                    
                    // --- Build a new array containing Command, Length, and Payload ---
                    let cmd = 0x0082;
                    
                    // Total length = Payload Length + 2 bytes Command + 1 byte Length
                    let blePacket = new Uint8Array(payloadBytes.length + 3);
                    
                    // Byte 0-1: Insert 2 bytes Command (High byte, Low byte)
                    blePacket[0] = (cmd >> 8) & 0xFF;
                    blePacket[1] = cmd & 0xFF;
                    
                    // Byte 2: Insert 1 byte for Data Length
                    blePacket[2] = payloadBytes.length & 0xFF;
                    
                    // Byte 3+: Copy the actual Payload starting at index 3
                    blePacket.set(payloadBytes, 3);

                    // Send the complete packet over BLE
                    rxCharacteristic.writeValue(blePacket)
                    .then(_ => {
                        addLog("<font color='green'>OK</font>", true);
                    })
                    .catch(error => {
                        addLogError(error);
                    });
                };
            };
        } else {
            addLogError("There is no device connected.");
        };
    };
}

/**
 * Function that connects to a Bluetooth device, and saves the characteristics
 * associated with the UART service.
 * Includes a robust, seamless auto-retry mechanism for Web Bluetooth DLE.
 */
async function connect() {
    addLog("Requesting Bluetooth devices... ", false);
    if (!navigator.bluetooth) {
        addLogError("Bluetooth not available in this browser or computer.");
        return;
    }

    try {
        // Step 1: User selects the device
        const device = await navigator.bluetooth.requestDevice({
            acceptAllDevices: true,
            optionalServices: [microbitUuid.uartService[0]],
        });

        addLog("<font color='green'>OK</font>", true);
        bluetoothDevice = device;
        device.addEventListener('gattserverdisconnected', onDisconnected);

        // Step 2: Robust Auto-Retry Loop
        let retries = 10; // Increase to 10 retries to handle stubborn OS-level disconnections
        let connected = false;

        addLog("Establishing stable connection (this may take a few seconds)... ", true);
        document.getElementById("body").style = "background-color:#D0FFD0";

        while (retries > 0 && !connected) {
            try {
                // Connect to GATT
                const server = await device.gatt.connect();
                
                // Remove long wait, change to extremely short 200ms buffer to immediately claim Service
                await new Promise(resolve => setTimeout(resolve, 200));

                // Fetch Services and Characteristics as fast as possible
                const service = await server.getPrimaryService(microbitUuid.uartService[0]);
                txCharacteristic = await service.getCharacteristic(microbitUuid.txCharacteristic[0]);
                
                await txCharacteristic.startNotifications();
                if (!isRxListenerAttached) {
                    txCharacteristic.addEventListener('characteristicvaluechanged', readRx);
                    isRxListenerAttached = true;
                }
                
                rxCharacteristic = await service.getCharacteristic(microbitUuid.rxCharacteristic[0]);
                
                // If it reaches here without throwing an error, connection is rock solid!
                addLog("<b><font color='green'>Connection fully established!</font></b>", true);
                addLog("<b><font color='blue'>Ready for DLE Data Transfer!</font></b>", true);
                connected = true; // Break the loop

            } catch (error) {
                // Catch disconnects during PHY/DLE negotiation
                retries--;
                if (retries > 0) {
                    // Silently wait for 500ms then retry again, do not print error message to disturb user
                    await new Promise(resolve => setTimeout(resolve, 500));
                } else {
                    // Display error only if all 10 attempts fail
                    addLogError("Failed to connect after 10 attempts: " + error);
                    document.getElementById("body").style = "background-color:#FFD0D0";
                }
            }
        }
    } catch (error) {
        // Catch user cancellation
        addLogError(error);
    }
}

/**
 * Function that disconnects from the Bluetooth device (if connected).
 */
function disconnect() {
    addLog("Disconnecting... ", false);
    if (!bluetoothDevice) {
        addLogError("There is no device connected.");
    } else {
        if (bluetoothDevice.gatt.connected) {
            bluetoothDevice.gatt.disconnect();
            if (!bluetoothDevice.gatt.connected) {
                addLog("<font color='green'>OK</font>", true);
            }
        } else {
            addLogError("There is no device connected.");
        };
    };
}

/**
 * Function to dynamically calculate and display the byte length of the input text.
 * Uses the smart parsePayload to count exact bytes (Text or Hex).
 */
function updateByteCount() {
    let text = document.getElementById("txText").value;
    
    if (!("TextEncoder" in window)) {
        document.getElementById("byteCountDisplay").innerHTML = text.length + " chars";
    } else {
        // Get the parsed array and read its length
        let payloadBytes = parsePayload(text);
        document.getElementById("byteCountDisplay").innerHTML = payloadBytes.length + " bytes";
    }
}

/**
 * Function to generate a sequence of random hex bytes.
 * Validates the input length (1-242). Shows alert and clears if invalid.
 * Modified: Excludes 0x00 from the generated random bytes to prevent length parsing issues.
 */
function generateRandomHex() {
    let inputEle = document.getElementById("randomLen");
    let val = parseInt(inputEle.value, 10);
    
    // Check if input is a valid number within range
    if (isNaN(val) || val < 1 || val > 128) {
        alert("Please enter a valid number between 1 and 128.");
        inputEle.value = ""; // Clear the invalid input
        return;
    }
    
    let hexParts = [];
    for (let i = 0; i < val; i++) {
        // Generate random number between 1 and 255 to strictly avoid 0x00
        let r = Math.floor(Math.random() * 255) + 1;
        
        // Format as 0xXX and make it uppercase
        let hexString = "0x" + r.toString(16).padStart(2, '0').toUpperCase();
        hexParts.push(hexString);
    }
    
    // Join the array with spaces and update the textarea
    document.getElementById("txText").value = hexParts.join(" ");
    
    // Trigger the byte count update dynamically
    updateByteCount();
}

/**
 * Helper function to parse payload.
 * If text perfectly matches the hex pattern (e.g. "0x1A 0xFF"), return Uint8Array.
 * Otherwise, treat it as an ASCII string and encode it.
 */
function parsePayload(text) {
    let trimmedText = text.trim();
    // Regex to match "0xXX 0xXX ..."
    let hexPattern = /^(0x[0-9A-Fa-f]{2}(\s+0x[0-9A-Fa-f]{2})*)$/i;
    
    if (trimmedText.length > 0 && hexPattern.test(trimmedText)) {
        // Parse as Hex Array
        let parts = trimmedText.split(/\s+/);
        let bytes = new Uint8Array(parts.length);
        for (let i = 0; i < parts.length; i++) {
            bytes[i] = parseInt(parts[i], 16);
        }
        return bytes;
    } else {
        // Parse as ASCII text
        let enc = new TextEncoder();
        return enc.encode(text);
    }
}

/**
 * Start or reset the Timeout timer
 */
function startAckTimeout(timeoutMs) {
    if (ackTimeoutId) clearTimeout(ackTimeoutId); // Clear old timer
    currentTimeoutMs = timeoutMs;
    
    ackTimeoutId = setTimeout(() => {
        if (transferResolve) {
            addLogError("Fatal: Timeout waiting for device response.");
            let res = transferResolve;
            transferResolve = null;
            res(false); // Trigger timeout failure, release deadlock
        }
    }, timeoutMs);
}

/**
 * Stop the Timeout timer (called when the final result is received)
 */
function clearAckTimeout() {
    if (ackTimeoutId) {
        clearTimeout(ackTimeoutId);
        ackTimeoutId = null;
    }
}

/* --- Huge Data Transfer Variables --- */
let fileBuffer = null;
let totalPackets = 0;
let currentPacket = 0;
let isTransferring = false;
let abortRequested = false;
let abortCooldownTimer = null;
let lastRenderedProgress = -1;
let transferResolve = null;
let transferReject = null;
let ackQueue = [];

let isSetupFinished = false;
let lastAckedPktNo = 0;

/* --- Timer Variables --- */
let transferStartTime = 0;
let timerInterval = null;

let eraseStartTime = 0;         // Erase start time
let eraseTimeMs = 0;            // Erase elapsed time
let dataStreamingStartTime = 0; // Pure data transfer start time

/* --- Watchdog Timer Variables --- */
let ackTimeoutId = null;
let currentTimeoutMs = 5000;

/**
 * Format milliseconds into MM:SS.mmm string
 */
function formatTime(ms) {
    let minutes = Math.floor(ms / 60000);
    let seconds = Math.floor((ms % 60000) / 1000);
    let milliseconds = Math.floor(ms % 1000);
    
    return String(minutes).padStart(2, '0') + ":" + 
           String(seconds).padStart(2, '0') + "." + 
           String(milliseconds).padStart(3, '0');
}

/**
 * Update the UI timer without blocking the main thread heavily
 */
function updateTimerUI() {
    if (transferStartTime > 0) {
        let elapsed = performance.now() - transferStartTime;
        document.getElementById("timerDisplay").innerText = formatTime(elapsed);
    }
}

/**
 * Helper to configure the Upload button appearance (Start vs Stop vs Cooldown)
 */
function setUploadButtonMode(mode, labelText) {
    const btn = document.getElementById("btnUpload");
    const btnOpen = document.getElementById("btnOpenFile");
    const btnWrite = document.getElementById("btnWrite");

    if (mode === "STOP") {
        btn.disabled = false;
        btn.innerText = labelText || "Stop Upload";
        btn.style.color = "white";
        btn.style.backgroundColor = "#D93025";
        btn.style.fontWeight = "bold";
        if (btnOpen) btnOpen.disabled = true;
        if (btnWrite) btnWrite.disabled = true;
    } else if (mode === "COOLDOWN") {
        btn.disabled = true;
        btn.innerText = labelText || "Resetting...";
        btn.style.color = "";
        btn.style.backgroundColor = "";
        btn.style.fontWeight = "";
        if (btnOpen) btnOpen.disabled = true;
        if (btnWrite) btnWrite.disabled = true;
    } else {
        // Default "START" mode
        btn.disabled = !fileBuffer;
        btn.innerText = "Start Upload";
        btn.style.color = "";
        btn.style.backgroundColor = "";
        btn.style.fontWeight = "";
        if (btnOpen) btnOpen.disabled = false;
        if (btnWrite) btnWrite.disabled = false;
    }
}

/**
 * Toggle handler bound to #btnUpload ("Start Upload" <-> "Stop Upload")
 */
function toggleHugeDataTransfer() {
    if (isTransferring) {
        stopHugeDataTransfer();
    } else {
        startHugeDataTransfer();
    }
}

let abortAckReceived = false;

/**
 * Send a 0-length CMD_APP_HUGE_DATA_RECEIVE (0x0086) packet [0x00, 0x86, 0x00] over BLE.
 * nRF54LS05B translates this into a 2058-byte 0x0086 SPI packet with PKT_NO = 0xFFFF,
 * instructing N574F128 to abort Huge Data Receive and reply with 0xE786.
 */
async function sendHugeDataAbortPacket() {
    if (!bluetoothDevice || !bluetoothDevice.gatt.connected || !rxCharacteristic) return;

    const abortPkt = new Uint8Array([0x00, 0x86, 0x00]);
    for (let attempt = 0; attempt < 5; attempt++) {
        try {
            await new Promise(r => setTimeout(r, 15));
            if (rxCharacteristic.properties.writeWithoutResponse) {
                await rxCharacteristic.writeValueWithoutResponse(abortPkt);
            } else {
                await rxCharacteristic.writeValue(abortPkt);
            }
            addLog("<font color='#B06000'>Sent Huge Data Abort packet (0x0086, PKT_NO=0xFFFF) to device. Waiting for 0xE786...</font>", true);
            break;
        } catch (err) {
            if (attempt === 4) {
                addLogError("Warning: Failed to send 0x0086 abort packet: " + err);
            }
        }
    }
}

/**
 * Request an abort of the ongoing Huge Data Transfer:
 * - If Flash Erase is still in progress (!isSetupFinished): wait until N574 finishes erasing (0xA085)
 *   and then immediately send the PKT_NO=0xFFFF abort packet as the very first data packet.
 * - If Data Streaming is already active (isSetupFinished): stop sending file chunks and send the
 *   PKT_NO=0xFFFF abort packet immediately.
 */
function stopHugeDataTransfer() {
    if (!isTransferring || abortRequested) return;

    abortRequested = true;
    abortAckReceived = false;

    const btn = document.getElementById("btnUpload");
    btn.disabled = true;

    if (!isSetupFinished) {
        btn.innerText = "Stopping after erase...";
        addLogError("Stop Upload pressed during Flash Erase: Will send Abort (PKT_NO=0xFFFF) immediately after erase completes...");
        // Do NOT resolve sendWithAck(setupPkt) yet — let 0xA085 finish cleanly first!
        return;
    }

    btn.innerText = "Stopping...";
    clearAckTimeout();
    addLogError("Stop Upload pressed: Aborting data streaming (PKT_NO=0xFFFF)...");

    // Release pending await waitForAck() so streaming loop stops pushing file chunks immediately
    if (transferResolve) {
        let res = transferResolve;
        transferResolve = null;
        res(false);
    }

    sendHugeDataAbortPacket();
}

/**
 * Handle file selection and validation.
 */
function handleFileSelect(event) {
    lastRenderedProgress = -1;
    updateProgress(0);
    document.getElementById("timerDisplay").innerText = "00:00.000"; // Reset timer display
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }

    const file = event.target.files[0];
    if (!file) {
        fileBuffer = null;
        document.getElementById("fileInfo").innerText = "";
        setUploadButtonMode("START");
        return;
    }

    // Validate size (max 16MB = 16 * 1024 * 1024 bytes to support 8MB-16MB SPI Flash)
    if (file.size > 16777216) {
        alert("Warning: File size exceeds the maximum limit of 16 MB (16777216 bytes).");
        event.target.value = ""; // Clear selection
        fileBuffer = null;
        document.getElementById("fileInfo").innerText = "";
        setUploadButtonMode("START");
        return;
    }

    document.getElementById("fileInfo").innerText = `${file.name} (${file.size} bytes)`;
    
    // Read file as ArrayBuffer
    const reader = new FileReader();
    reader.onload = function(e) {
        fileBuffer = new Uint8Array(e.target.result);
        if (!abortCooldownTimer) {
            setUploadButtonMode("START");
        }
        addLog(`<b>File loaded: ${file.name}, Size: ${file.size} bytes</b>`, true);
    };
    reader.readAsArrayBuffer(file);
}

/**
 * Precomputed 256-entry IEEE 802.3 CRC-32 Lookup Table for fast calculation on 8MB+ files
 */
const CRC32_TABLE = (() => {
    const table = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
        let c = i;
        for (let j = 0; j < 8; j++) {
            c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
        }
        table[i] = c >>> 0;
    }
    return table;
})();

/**
 * Calculate CRC-32 for the given data array using lookup table (~15x faster for 8MB files).
 * Standard IEEE 802.3
 */
function calculateCRC32(data) {
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < data.length; i++) {
        crc = CRC32_TABLE[(crc ^ data[i]) & 0xFF] ^ (crc >>> 8);
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
}

/**
 * Update the UI progress bar (throttled so DOM only updates when integer percentage changes).
 */
function updateProgress(percent) {
    if (percent === lastRenderedProgress) return;
    lastRenderedProgress = percent;
    document.getElementById("uploadProgress").value = percent;
    document.getElementById("progressText").innerText = `${percent}%`;
}

/**
 * Helper to format a Uint8Array packet as a readable Hex string (e.g., "0xE2 0x86 0x02 0x00 0x05")
 * for diagnostic logging when an error or unexpected ACK occurs.
 */
function formatPacketHex(bytes, maxBytes = 16) {
    let hexArr = [];
    let limit = Math.min(bytes.length, maxBytes);
    for (let i = 0; i < limit; i++) {
        hexArr.push("0x" + bytes[i].toString(16).padStart(2, '0').toUpperCase());
    }
    if (bytes.length > maxBytes) {
        hexArr.push(`... (+${bytes.length - maxBytes}B)`);
    }
    return hexArr.join(" ");
}

/**
 * Helper to decode any 0xExxx Error ACK into a clear, human-readable diagnostic message.
 */
function formatErrorAckMessage(cmd, value) {
    const cmdHex = "0x" + cmd.toString(16).padStart(4, '0').toUpperCase();
    const rspType = (cmd >>> 8) & 0xFF;
    const rawHex = formatPacketHex(value);

    if (cmd === 0xE485) {
        return `Error ACK (${cmdHex}): SPI Flash Memory Full! [Raw: ${rawHex}]`;
    } else if (cmd === 0xE585) {
        return `Error ACK (${cmdHex}): SPI Flash Erase Error! [Raw: ${rawHex}]`;
    } else if (cmd === 0xE285) {
        return `Error ACK (${cmdHex}): Huge Data SETUP Rejected (CRC-8 or Parameter Error)! [Raw: ${rawHex}]`;
    } else if (cmd === 0xE686) {
        let n574CrcStr = "N/A";
        if (value.length >= 7) {
            let n574Crc = (((value[3] << 24) | (value[4] << 16) | (value[5] << 8) | value[6]) >>> 0);
            n574CrcStr = "0x" + n574Crc.toString(16).padStart(8, '0').toUpperCase();
        }
        return `Error ACK (${cmdHex}): Final File CRC32 Mismatch! N574 Calculated CRC32=${n574CrcStr} [Raw: ${rawHex}]`;
    } else if (cmd === 0xE286) {
        let pktStr = (value.length >= 5) ? `Packet #${(value[3] << 8) | value[4]}` : "Unknown Packet";
        return `Error ACK (${cmdHex}): Huge Data Rejected by N574 (CRC-16 / Sequence Error) at ${pktStr}! [Raw: ${rawHex}]`;
    } else if (cmd === 0xE386) {
        let pktStr = (value.length >= 5) ? `Packet #${(value[3] << 8) | value[4]}` : "Unknown Packet";
        return `Retry ACK (${cmdHex}): Device Requested Retry at ${pktStr} [Raw: ${rawHex}]`;
    } else if (cmd === 0xE786) {
        let pktInfo = "";
        if (value.length >= 5) {
            let pktNo = (value[3] << 8) | value[4];
            pktInfo = (pktNo > 0) ? ` (at Packet #${pktNo})` : "";
        }
        return `Abort ACK (${cmdHex}): Huge Data Transfer Aborted${pktInfo}! [Raw: ${rawHex}]`;
    }

    let reason = "Unknown Error";
    if (rspType === 0xE1) reason = "Device Busy (CMD_RSP_BUSY)";
    else if (rspType === 0xE2) reason = "Command / CRC Error (CMD_RSP_ERROR)";
    else if (rspType === 0xE3) reason = "Retry Requested (CMD_RSP_RETRY)";
    else if (rspType === 0xE4) reason = "Memory Full (CMD_RSP_MEM_FULL)";
    else if (rspType === 0xE5) reason = "Memory Error (CMD_RSP_MEM_ERROR)";
    else if (rspType === 0xE6) reason = "Data Integrity Error (CMD_RSP_DATA_ERROR)";
    else if (rspType === 0xE7) reason = "Transfer Aborted (CMD_RSP_ABORT)";

    return `Error ACK (${cmdHex} - ${reason}) received from Device! [Raw: ${rawHex}]`;
}

/**
 * Helper to signal transfer failure when an invalid or error ACK is received.
 */
function failActiveTransfer() {
    if (transferResolve) {
        clearAckTimeout();
        let res = transferResolve;
        transferResolve = null;
        res(false);
    } else {
        ackQueue.push(false);
    }
}

/**
 * Intercept incoming BLE packets to handle ACKs and Errors for Huge Data Transfer.
 * Suppresses ONLY valid high-frequency progress ACKs (0xA185, valid 0xA085, valid sequential 0xA086)
 * from #rx/#log to maintain ~50 KB/s speed on 8MB+ files, while ALWAYS logging any Error ACK (0xExxx),
 * malformed packet, duplicate ACK, out-of-sequence ACK, or unexpected command to #log and #rx!
 */
const originalReadRx = readRx;
readRx = function(event) {
    let value = new Uint8Array(event.target.value.buffer);

    // 1. Check for malformed / truncated BLE packets (< 3 bytes)
    if (value.length < 3) {
        addLogError(`Invalid ACK / Packet Too Short (${value.length} bytes): [Raw: ${formatPacketHex(value)}]`);
        if (isTransferring) {
            failActiveTransfer();
        }
        return;
    }

    let cmd = (((value[0] << 8) | value[1]) >>> 0);

    // 2. Handle proactive CRC32 verify result (0x0081 CMD_APP_DATA_SEND) anytime (even when idle)
    if (cmd === 0x0081 && value.length >= 7 && value[2] === 4) {
        if (!isTransferring) {
            originalReadRx(event);
        }
        let receivedCrc = ((value[3] << 24) | (value[4] << 16) | (value[5] << 8) | value[6]) >>> 0;
        addLog(`<font color='purple'><b>TG3 Pressed: Flash CRC32 Result is 0x${receivedCrc.toString(16).padStart(8, '0').toUpperCase()}</b></font>`, true);
        return;
    }

    // 3. When NOT transferring a bin file: display packet in App Rx, and also log any 0xExxx Error/Abort ACK to Log
    if (!isTransferring) {
        originalReadRx(event);
        if ((cmd >>> 8) >= 0xE0) {
            addLogError(formatErrorAckMessage(cmd, value));
            if (cmd === 0xE786) {
                abortAckReceived = true;
                if (abortCooldownTimer) {
                    clearInterval(abortCooldownTimer);
                    abortCooldownTimer = null;
                    abortRequested = false;
                    setUploadButtonMode("START");
                    addLog("<font color='green'>Device confirmed abort (0xE786) and is ready immediately.</font>", true);
                }
            }
        }
        return;
    }

    // --- Below: Active Huge Data Transfer (isTransferring === true) ---

    // 4. Process Erasing Progress ACK (0xA185)
    if (cmd === 0xA185) {
        if (isSetupFinished) {
            originalReadRx(event);
            addLogError(`Unexpected Erase ACK (0xA185) received after SETUP already finished! [Raw: ${formatPacketHex(value)}]`);
            failActiveTransfer();
            return;
        }
        if (eraseStartTime === 0) {
            eraseStartTime = performance.now(); // First Erase ACK received, start timing
        }
        if (value.length >= 5) {
            let currentBlock = value[3];
            let totalBlocks = value[4];
            addLog(`Erasing Flash Memory: Block ${currentBlock} (${totalBlocks} blocks required)...`, true);
        } else {
            addLog(`Erasing Flash Memory...`, true);
        }
        startAckTimeout(currentTimeoutMs);
        return;
    }

    // 5. Process SETUP Final Success ACK (0xA085)
    else if (cmd === 0xA085) {
        if (isSetupFinished) {
            // Log duplicate/unexpected SETUP ACK so it is visible in Log & App Rx
            originalReadRx(event);
            addLogError(`Warning: Ignored duplicate SETUP ACK (0xA085) during data streaming. [Raw: ${formatPacketHex(value)}]`);
            return;
        }
        isSetupFinished = true;
        eraseTimeMs = (eraseStartTime !== 0) ? (performance.now() - eraseStartTime) : 0;
        dataStreamingStartTime = performance.now();

        if (transferResolve) {
            clearAckTimeout();
            let res = transferResolve;
            transferResolve = null;
            res(true);
        } else {
            ackQueue.push(true);
        }
        return;
    }

    // 6. Process Intermediate Data Success ACK (0xA086)
    else if (cmd === 0xA086) {
        if (!isSetupFinished) {
            originalReadRx(event);
            addLogError(`Wrong ACK (0xA086): Received Data ACK before SETUP completed! [Raw: ${formatPacketHex(value)}]`);
            failActiveTransfer();
            return;
        }

        if (value.length < 5) {
            originalReadRx(event);
            addLogError(`Malformed Data ACK (0xA086): Missing 2-byte packet number (LEN=${value[2]})! [Raw: ${formatPacketHex(value)}]`);
            failActiveTransfer();
            return;
        }

        let ackPktNo = (value[3] << 8) | value[4];
        let expectedPktNo = lastAckedPktNo + 1;

        // Check for duplicate ACK
        if (ackPktNo <= lastAckedPktNo) {
            originalReadRx(event);
            addLogError(`Warning: Duplicate Data ACK (0xA086) received for Packet #${ackPktNo} (last ACKed: #${lastAckedPktNo}). Ignored. [Raw: ${formatPacketHex(value)}]`);
            return;
        }

        // Check for out-of-sequence ACK (wrong packet number!)
        if (ackPktNo !== expectedPktNo) {
            originalReadRx(event);
            addLogError(`Wrong ACK Sequence (0xA086): Expected Packet #${expectedPktNo}, but received ACK for Packet #${ackPktNo}! [Raw: ${formatPacketHex(value)}]`);
            failActiveTransfer();
            return;
        }

        // Valid sequential Data ACK -> fast path (no DOM write to #rx or #log)
        lastAckedPktNo = ackPktNo;

        if (transferResolve) {
            clearAckTimeout();
            let res = transferResolve;
            transferResolve = null;
            res(true);
        } else {
            ackQueue.push(true);
        }
        return;
    }

    // 7. Process Final CRC32 Verification Success ACK (0xA286)
    else if (cmd === 0xA286) {
        originalReadRx(event);
        if (!isSetupFinished || (lastAckedPktNo + 1 !== totalPackets)) {
            addLogError(`Wrong Final ACK (0xA286): Received at Packet #${lastAckedPktNo + 1}, expected at final Packet #${totalPackets}! [Raw: ${formatPacketHex(value)}]`);
            failActiveTransfer();
            return;
        }

        lastAckedPktNo = totalPackets;
        let n574Crc = 0;
        if (value.length >= 7) {
            n574Crc = (((value[3] << 24) | (value[4] << 16) | (value[5] << 8) | value[6]) >>> 0);
        }
        addLog(`<font color='green'><b>Flash Data Verified! N574 Calculated CRC32: 0x${n574Crc.toString(16).padStart(8, '0').toUpperCase()}</b></font>`, true);

        if (transferResolve) {
            clearAckTimeout();
            let res = transferResolve;
            transferResolve = null;
            res(true);
        } else {
            ackQueue.push(true);
        }
        return;
    }

    // 8. Explicit Error / Abort ACKs starting with 0xE (including 0xE786 CMD_RSP_ABORT)
    else if ((cmd >>> 8) >= 0xE0) {
        originalReadRx(event);
        if (cmd === 0xE786) {
            abortAckReceived = true;
        }
        addLogError(formatErrorAckMessage(cmd, value));
        failActiveTransfer();
        return;
    }

    // 9. Catch-all for ANY other unexpected / corrupted / wrong ACK command during transfer!
    else {
        originalReadRx(event);
        const cmdHex = "0x" + cmd.toString(16).padStart(4, '0').toUpperCase();
        addLogError(`Unexpected / Wrong ACK (${cmdHex}, LEN=${value[2]}) received during Huge Data Transfer! [Raw: ${formatPacketHex(value)}]`);
        failActiveTransfer();
        return;
    }
};

/**
 * Start the Huge Data Transfer Process.
 */
async function startHugeDataTransfer() {
    if (!bluetoothDevice || !bluetoothDevice.gatt.connected || !txCharacteristic) {
        alert("Please connect to the BLE device first.");
        return;
    }
    if (!fileBuffer || isTransferring || abortCooldownTimer) return;

    isTransferring = true;
    abortRequested = false;
    ackQueue = [];             // Clear ACK queue
    isSetupFinished = false;   // Reset SETUP flag
    lastAckedPktNo = 0;        // Reset last acknowledged packet number
    lastRenderedProgress = -1; // Force initial 0% render

    // Switch button from "Start Upload" to "Stop Upload"
    setUploadButtonMode("STOP", "Stop Upload");
    updateProgress(0);

    // --- START TIMER (100ms interval to keep UI responsive without starving BLE promises) ---
    transferStartTime = performance.now();
    timerInterval = setInterval(updateTimerUI, 100);

    eraseStartTime = 0;
    eraseTimeMs = 0;
    dataStreamingStartTime = 0;

    const originalDataSize = fileBuffer.length;
    // Calculate total 2048-byte packets (ceiling)
    totalPackets = Math.ceil(originalDataSize / 2048); 
    
    // Pad the file with 0xFF to a multiple of 2048 to ensure the last packet triggers nRF54 transmission
    const paddedSize = totalPackets * 2048;
    const paddedBuffer = new Uint8Array(paddedSize);
    paddedBuffer.fill(0xFF); // SPI Flash blank default value
    paddedBuffer.set(fileBuffer); // Copy original file content
    
    // CRC32 calculated on padded data via fast lookup table
    const crc32 = calculateCRC32(paddedBuffer);
    
    addLog(`<b>Starting Huge Data Transfer: Original Size=${originalDataSize}, Padded Size=${paddedSize}, Pkts=${totalPackets}, CRC32=0x${crc32.toString(16).padStart(8, '0').toUpperCase()}</b>`, true);

    // --- PHASE 1: Send SETUP Command (0x0085) ---
    // Payload: Data Size (4 bytes), Total Pkts (2 bytes), CRC32 (4 bytes) = 10 bytes
    let setupPkt = new Uint8Array(13);
    setupPkt[0] = 0x00; // CMD High
    setupPkt[1] = 0x85; // CMD Low
    setupPkt[2] = 10;   // Payload Length
    
    setupPkt[3] = (paddedSize >>> 24) & 0xFF;
    setupPkt[4] = (paddedSize >>> 16) & 0xFF;
    setupPkt[5] = (paddedSize >>> 8) & 0xFF;
    setupPkt[6] = paddedSize & 0xFF;
    
    setupPkt[7] = (totalPackets >>> 8) & 0xFF;
    setupPkt[8] = totalPackets & 0xFF;
    
    setupPkt[9]  = (crc32 >>> 24) & 0xFF;
    setupPkt[10] = (crc32 >>> 16) & 0xFF;
    setupPkt[11] = (crc32 >>> 8) & 0xFF;
    setupPkt[12] = crc32 & 0xFF;

    let setupSuccess = await sendWithAck(setupPkt);
    if (!setupSuccess || abortRequested) {
        if (abortRequested) {
            if (setupSuccess) {
                // Flash erase just finished (0xA085 received); send PKT_NO=0xFFFF as the first data packet to abort!
                addLogError("Flash Erase finished: Sending Abort packet (PKT_NO=0xFFFF) as first data packet...");
                await sendHugeDataAbortPacket();
            } else {
                addLogError("Upload stopped during SETUP / Flash Erase phase.");
            }
            endTransfer(false, true);
        } else {
            addLogError("SETUP failed or rejected. Transfer aborted.");
            endTransfer(false, false);
        }
        return;
    }
    addLog("<b>SETUP accepted. Starting data streaming...</b>", true);

    // --- PHASE 2: Send Data in 2048-byte blocks ---
    let outstandingAcks = 0; 
    let packetsAcked = 0;    

    // Pre-allocate reusable BLE packet buffers (8 x 244B full chunks + 1 x 123B tail chunk per 2048B block)
    // Eliminates ~35,000 typed-array allocations & GC pauses during an 8MB transfer!
    const FULL_CHUNK_LEN = 241; // MTU(247) - ATT Header(3) - App Header(3) = 241 bytes
    const TAIL_CHUNK_LEN = 2048 % FULL_CHUNK_LEN; // 120 bytes (8 * 241 + 120 = 2048)
    const fullBlePkt = new Uint8Array(FULL_CHUNK_LEN + 3);
    fullBlePkt[0] = 0x00;
    fullBlePkt[1] = 0x86;
    fullBlePkt[2] = FULL_CHUNK_LEN;

    const tailBlePkt = new Uint8Array(TAIL_CHUNK_LEN + 3);
    tailBlePkt[0] = 0x00;
    tailBlePkt[1] = 0x86;
    tailBlePkt[2] = TAIL_CHUNK_LEN;

    const canWriteNoRsp = rxCharacteristic.properties.writeWithoutResponse;

    for (currentPacket = 1; currentPacket <= totalPackets; currentPacket++) {
        if (abortRequested) {
            addLogError(`Upload stopped by user at packet ${packetsAcked} / ${totalPackets}.`);
            endTransfer(false, true);
            return;
        }

        let offset = (currentPacket - 1) * 2048;
        let blockData = paddedBuffer.subarray(offset, offset + 2048);

        // 1. Send Chunks sequentially using pre-allocated packet buffers
        for (let i = 0; i < 2048; i += FULL_CHUNK_LEN) {
            if (abortRequested) {
                addLogError(`Upload stopped by user at packet ${packetsAcked} / ${totalPackets}.`);
                endTransfer(false, true);
                return;
            }

            let rem = 2048 - i;
            let blePacket;
            if (rem >= FULL_CHUNK_LEN) {
                fullBlePkt.set(blockData.subarray(i, i + FULL_CHUNK_LEN), 3);
                blePacket = fullBlePkt;
            } else {
                tailBlePkt.set(blockData.subarray(i, i + rem), 3);
                blePacket = tailBlePkt;
            }

            try {
                if (canWriteNoRsp) {
                    await rxCharacteristic.writeValueWithoutResponse(blePacket);
                } else {
                    await rxCharacteristic.writeValue(blePacket); 
                }
            } catch (err) {
                if (!abortRequested) {
                    addLogError("Chunk write error: " + err);
                }
                endTransfer(false, abortRequested);
                return;
            }
        }
        
        outstandingAcks++; // Successfully pushed 2048 bytes (1 Block) into OS Bluetooth send queue

        // 2. Sliding Window (Window Size = 2)
        // Ensure not to send more than 2 unacknowledged Blocks to prevent overflowing nRF54's Ping-Pong Buffer
        if (outstandingAcks >= 2) {
            let ackSuccess = await waitForAck(5000); 
            if (abortRequested) {
                addLogError(`Upload stopped by user at packet ${packetsAcked} / ${totalPackets}.`);
                endTransfer(false, true);
                return;
            }
            if (ackSuccess) {
                outstandingAcks--; 
                packetsAcked++;
                updateProgress(Math.floor((packetsAcked / totalPackets) * 100));
            } else {
                addLogError("Fatal: Data rejected by N574 (CRC/Seq Error) or Timeout. Transfer aborted.");
                endTransfer(false, false);
                return;
            }
        }        
    }

    // 3. After sending, wait for remaining ACKs over the air
    while (outstandingAcks > 0) {
        let ackSuccess = await waitForAck(5000);
        if (abortRequested) {
            addLogError(`Upload stopped by user at packet ${packetsAcked} / ${totalPackets}.`);
            endTransfer(false, true);
            return;
        }
        if (ackSuccess) {
            outstandingAcks--;
            packetsAcked++;
            updateProgress(Math.floor((packetsAcked / totalPackets) * 100));
        } else {
            addLogError("Fatal: Timeout waiting for final ACKs. Transfer aborted.");
            endTransfer(false, false);
            return;
        }
    }

    addLog("<font color='green'><b>Transfer Completed Successfully!</b></font>", true);
    endTransfer(true, false);
}

/**
 * Helper to send a BLE packet and wait for the specific ACK notification.
 */
function sendWithAck(packet, timeoutMs = 5000) {
    return new Promise(async (resolve) => {
        transferResolve = resolve;
        startAckTimeout(timeoutMs); // Start global Timeout
        
        try {
            await rxCharacteristic.writeValue(packet);
        } catch (error) {
            clearAckTimeout(); // Write failed, stop timing immediately
            addLogError("Write failed: " + error);
            if (transferResolve === resolve) {
                transferResolve = null;
                resolve(false);
            }
        }
    });
}

/**
 * Helper to wait for N574 SPI ACK/Error notification with Queue support.
 */
function waitForAck(timeoutMs = 5000) {
    return new Promise((resolve) => {
        // If there is an ACK just received in the Queue, return the result directly
        if (ackQueue.length > 0) {
            let result = ackQueue.shift();
            resolve(result);
            return;
        }

        transferResolve = resolve;
        startAckTimeout(timeoutMs); // Start global Timeout
    });
}

/**
 * Handle end of transfer, stop timer, print final log with throughput, and
 * enforce a 5.2s cooldown if aborted mid-stream so N574's 5s watchdog resets cleanly.
 */
function endTransfer(isSuccess, wasAbortedByUser = false) {
    isTransferring = false;
    clearAckTimeout();
    
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    
    if (transferStartTime > 0) {
        let totalTimeMs = performance.now() - transferStartTime;
        document.getElementById("timerDisplay").innerText = formatTime(totalTimeMs);
        
        if (isSuccess && fileBuffer) {
            // Calculate pure data transfer time (from receiving 0xA085)
            let dataTransferTimeMs = performance.now() - dataStreamingStartTime;
            
            // Transfer speed based on pure data transfer time, better reflecting true Bluetooth bandwidth
            let totalBytes = fileBuffer.length;
            let bytesPerSec = ((totalBytes / dataTransferTimeMs) * 1000).toFixed(0);
            let kbPerSec = (bytesPerSec / 1024).toFixed(2);
            
            addLog(`<b><font color='blue'>=== Transfer Completed Successfully ===</font></b>`, true);
            addLog(`<b><font color='blue'>- SPI Flash Erase Time: ${(eraseTimeMs / 1000).toFixed(3)} s</font></b>`, true);
            addLog(`<b><font color='blue'>- Data Transfer Time: ${(dataTransferTimeMs / 1000).toFixed(3)} s</font></b>`, true);
            addLog(`<b><font color='blue'>- Speed (Data Only): ${bytesPerSec} Bytes/s (${kbPerSec} KB/s)</font></b>`, true);
        }
    }
    
    transferStartTime = 0;

    // When stopped by user without an MCU abort command, wait 5.2s for N574's 5s Huge Data
    // watchdog to revert g_is_huge_data_mode back to 0 before allowing a new TX/Upload.
    if (wasAbortedByUser && !abortAckReceived) {
        let remainSec = 6;
        setUploadButtonMode("COOLDOWN", `Resetting (${remainSec}s)...`);
        addLog("<font color='#B06000'>Waiting ~5.5s for N574 Huge Data watchdog to reset to normal mode...</font>", true);

        if (abortCooldownTimer) clearInterval(abortCooldownTimer);
        abortCooldownTimer = setInterval(() => {
            remainSec--;
            if (remainSec > 0) {
                setUploadButtonMode("COOLDOWN", `Resetting (${remainSec}s)...`);
            } else {
                clearInterval(abortCooldownTimer);
                abortCooldownTimer = null;
                abortRequested = false;
                setUploadButtonMode("START");
                addLog("<font color='green'>Device ready for next command / upload.</font>", true);
            }
        }, 1000);
    } else {
        abortRequested = false;
        setUploadButtonMode("START");
    }
}
