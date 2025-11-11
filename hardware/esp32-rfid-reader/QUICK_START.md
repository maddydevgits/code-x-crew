# Quick Start Guide - ESP32 RFID Reader

## Step 1: Hardware Setup (5 minutes)

1. **Connect EM18 to ESP32:**
   ```
   EM18 VCC  → ESP32 5V
   EM18 GND  → ESP32 GND
   EM18 TX   → ESP32 GPIO 16 (via 1K-2K resistor recommended)
   ```
   
   **Optional but recommended:** Add a 1K-2K resistor between EM18 TX and ESP32 GPIO 16 for voltage protection.

2. **Connect ESP32 to computer via USB**

## Step 2: Software Setup (10 minutes)

1. **Install Arduino IDE:**
   - Download from: https://www.arduino.cc/en/software
   - Install and open Arduino IDE

2. **Add ESP32 Board Support:**
   - File → Preferences
   - Add to "Additional Board Manager URLs":
     ```
     https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json
     ```
   - Tools → Board → Boards Manager
   - Search "ESP32" and install "esp32 by Espressif Systems"

3. **No Additional Libraries Needed:**
   - EM18 uses UART/Serial communication
   - ESP32's built-in HardwareSerial is used
   - No special RFID library required!

## Step 3: Configure Code (2 minutes)

1. **Open `esp32_rfid_reader.ino`**

2. **Update WiFi credentials:**
   ```cpp
   const char* ssid = "YOUR_WIFI_SSID";
   const char* password = "YOUR_WIFI_PASSWORD";
   ```

3. **Update server URL:**
   - Find your computer's IP address:
     - Windows: `ipconfig` in Command Prompt
     - Mac/Linux: `ifconfig` in Terminal
   - Update the URL:
     ```cpp
     const char* serverUrl = "http://192.168.1.100:3000/api/rfid/scan";
     ```
     (Replace 192.168.1.100 with your actual IP)

## Step 4: Upload & Test (3 minutes)

1. **Select Board:**
   - Tools → Board → ESP32 Arduino → ESP32 Dev Module

2. **Select Port:**
   - Tools → Port → [Your ESP32 Port]

3. **Upload:**
   - Click Upload button (→) or Ctrl+U

4. **Open Serial Monitor:**
   - Tools → Serial Monitor
   - Set baud rate to 115200

5. **Test:**
   - Place RFID tag near reader
   - Watch Serial Monitor for tag ID and server response

## Expected Output

```
=== ESP32 RFID Reader for VerifyChain (EM18) ===
✓ EM18 RFID Reader initialized
Listening on UART2 (GPIO 16) at 9600 baud
Connecting to WiFi: YourNetwork
✓ WiFi connected!
IP address: 192.168.1.50
Signal strength (RSSI): -45 dBm

=== Ready to read RFID tags ===
Place an RFID tag near the reader...

--- RFID Tag Detected ---
Tag ID: A1B2C3D4E5F6
Sending RFID tag to server: http://192.168.1.100:3000/api/rfid/scan
Tag ID: A1B2C3D4E5F6
HTTP Response code: 200
✓ Tag sent successfully!
```

## Troubleshooting

**WiFi won't connect:**
- Check SSID and password
- Ensure WiFi is 2.4GHz (ESP32 doesn't support 5GHz)

**Can't find ESP32 port:**
- Install USB drivers for your ESP32 board
- Try different USB cable/port

**Server not responding:**
- Check server is running: `npm start` in backend folder
- Verify IP address is correct
- Ensure ESP32 and server are on same network
- Test URL in browser first

**No tags detected:**
- Check all wiring connections
- Verify EM18 is powered with 5V (not 3.3V!)
- Check EM18 TX is connected to ESP32 GPIO 16
- Verify baud rate is 9600
- Check Serial Monitor for any data from EM18
- Try different RFID tags
- Verify voltage protection (resistor) if using

## Next Steps

Once working, you can:
- Integrate with web interface
- Add LED/buzzer for feedback
- Make it portable with battery
- Add multiple readers

For detailed information, see README.md

