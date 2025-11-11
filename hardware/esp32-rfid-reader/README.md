# ESP32 RFID Reader for VerifyChain

This project implements an ESP32-based RFID reader that reads RFID tags using EM18 module and automatically sends them to the VerifyChain server for certificate verification.

## Hardware Requirements

- **ESP32 Development Board** (ESP32-WROOM-32 or similar)
- **EM18 RFID Reader Module**
- **Jumper wires**
- **1K-2K Resistor** (recommended for voltage protection)
- **USB cable** for programming and power
- **Breadboard** (optional, for prototyping)

## Wiring Diagram

Connect the EM18 module to ESP32 as follows:

| EM18 Pin | ESP32 Pin | Description |
|----------|-----------|-------------|
| VCC      | 5V        | Power (EM18 needs 5V) |
| GND      | GND       | Ground |
| TX       | GPIO 16   | Serial Data (via resistor recommended) |

**⚠️ Important:** 
- EM18 requires **5V power** (not 3.3V)
- EM18 outputs 5V TTL signals
- ESP32 GPIO pins are 5V tolerant, but use a 1K-2K resistor between EM18 TX and ESP32 GPIO 16 for safety

## Software Setup

### 1. Install Arduino IDE and ESP32 Board Support

1. Download and install [Arduino IDE](https://www.arduino.cc/en/software)
2. Add ESP32 board support:
   - Go to `File > Preferences`
   - Add this URL to "Additional Board Manager URLs":
     ```
     https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json
     ```
   - Go to `Tools > Board > Boards Manager`
   - Search for "ESP32" and install "esp32 by Espressif Systems"

### 2. Install Required Libraries

Install the following libraries via Arduino Library Manager (`Tools > Manage Libraries`):

- **SoftwareSerial** (usually included with ESP32 board support, or use HardwareSerial)
- **WiFi** (usually included with ESP32 board support)
- **HTTPClient** (usually included with ESP32 board support)

**Note:** EM18 uses UART/Serial communication, so no special RFID library is needed!

### 3. Configure the Sketch

1. Open `esp32_rfid_reader.ino` in Arduino IDE
2. Update the following variables in the sketch:

```cpp
const char* ssid = "YOUR_WIFI_SSID";        // Your WiFi network name
const char* password = "YOUR_WIFI_PASSWORD"; // Your WiFi password
const char* serverUrl = "http://YOUR_SERVER_IP:3000/api/rfid/scan";
```

**To find your server IP address:**
- On Windows: Open Command Prompt and run `ipconfig`
- On Mac/Linux: Open Terminal and run `ifconfig` or `ip addr`
- Look for your local IP address (usually starts with 192.168.x.x or 10.0.x.x)

**Important:** The ESP32 now sends tags to `/api/rfid/scan` which automatically broadcasts to `scan.html` in real-time!

### 4. Upload the Sketch

1. Connect ESP32 to your computer via USB
2. Select the correct board:
   - `Tools > Board > ESP32 Arduino > ESP32 Dev Module`
3. Select the correct port:
   - `Tools > Port > [Your ESP32 Port]`
4. Click the Upload button (→) or press `Ctrl+U`

### 5. Monitor Serial Output

1. Open Serial Monitor (`Tools > Serial Monitor`)
2. Set baud rate to **115200**
3. You should see:
   - WiFi connection status
   - RFID reader initialization
   - Tag readings and server responses

## Usage

1. **Power on** the ESP32 (via USB or external power supply)
2. Wait for WiFi connection (check Serial Monitor)
3. **Place an RFID tag** near the RC522 reader
4. The tag ID will be automatically sent to the server
5. Check Serial Monitor for verification results

## Features

- ✅ Automatic WiFi connection
- ✅ RFID tag detection and reading
- ✅ HTTP GET request to server
- ✅ Duplicate tag prevention (2-second cooldown)
- ✅ Serial output for debugging
- ✅ Error handling and reconnection

## Troubleshooting

### WiFi Connection Issues

- **Problem:** Cannot connect to WiFi
- **Solution:** 
  - Check SSID and password are correct
  - Ensure ESP32 is within WiFi range
  - Check if WiFi is 2.4GHz (ESP32 doesn't support 5GHz)

### RFID Reader Not Working

- **Problem:** No tags detected
- **Solution:**
  - Check all wiring connections
  - Verify EM18 is powered with 5V (not 3.3V!)
  - Check EM18 TX is connected to ESP32 GPIO 16 (or your configured RX pin)
  - Verify baud rate is 9600 (EM18 default)
  - Check Serial Monitor for any data from EM18
  - Try different RFID tags
  - Verify voltage protection (resistor/level shifter) if using

### Server Connection Issues

- **Problem:** Cannot reach server
- **Solution:**
  - Verify server IP address is correct
  - Ensure server is running (`npm start` in backend folder)
  - Check ESP32 and server are on the same network
  - Verify firewall isn't blocking port 3000
  - Test server URL in browser: `http://YOUR_IP:3000/api/certificates/verify/TEST_TAG_ID`

### Serial Monitor Shows Garbage

- **Problem:** Unreadable output
- **Solution:**
  - Set Serial Monitor baud rate to **115200**
  - Check USB cable is properly connected

## Advanced Configuration

### Change RFID Reader Pins

If you need to use different pins, modify these lines in the sketch:

```cpp
#define SS_PIN 5    // Change to your desired SDA pin
#define RST_PIN 4   // Change to your desired RST pin
```

### Change Read Interval

To adjust the minimum time between tag reads:

```cpp
const unsigned long READ_INTERVAL = 2000; // Change to desired milliseconds
```

### Add LED Indicators

You can add LEDs to show status:

```cpp
#define LED_PIN 2  // Built-in LED on most ESP32 boards

void setup() {
  pinMode(LED_PIN, OUTPUT);
  // ...
}

void loop() {
  // Blink LED when tag detected
  digitalWrite(LED_PIN, HIGH);
  delay(100);
  digitalWrite(LED_PIN, LOW);
}
```

## Integration with Web Interface

The ESP32 sends tag IDs to the same endpoint used by `scan.html`:

```
GET /api/certificates/verify/{tagId}
```

The server will:
1. Search for certificate by RFID tag ID
2. Return verification status
3. Display results (if integrated with web interface)

## Future Enhancements

- [ ] Add OLED display for status
- [ ] Add buzzer for audio feedback
- [ ] Add battery support for portable use
- [ ] Add MQTT support for real-time updates
- [ ] Add web configuration interface
- [ ] Support multiple RFID readers
- [ ] Add local caching of verified tags

## License

This project is part of the VerifyChain Background Verification System.

## Support

For issues or questions:
1. Check Serial Monitor output for error messages
2. Verify all connections and configurations
3. Test server endpoint manually
4. Review troubleshooting section above

