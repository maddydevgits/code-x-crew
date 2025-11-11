# ESP32 + EM18 RFID Reader Wiring Guide

## Pin Connections

### EM18 Module Pinout

```
EM18 Module:
┌─────────────┐
│   [EM18]    │
│             │
│ VCC  ───────┼─── 5V (ESP32) or External 5V
│ GND  ───────┼─── GND (ESP32)
│ TX   ───────┼─── GPIO 16 (ESP32) - via resistor or level shifter
└─────────────┘
```

## Detailed Connection Table

| EM18 Pin | ESP32 Pin | Function | Notes |
|----------|-----------|----------|-------|
| VCC      | 5V        | Power | EM18 requires 5V (ESP32 has 5V pin) |
| GND      | GND       | Ground | Common ground |
| TX       | GPIO 16   | Serial Data | EM18 TX → ESP32 RX (GPIO 16) |

**⚠️ Important:** EM18 outputs 5V TTL signals. ESP32 GPIO pins are generally 5V tolerant, but for safety:
- Use a 1K-2K resistor between EM18 TX and ESP32 GPIO pin, OR
- Use a voltage divider (2 resistors), OR
- Use a level shifter module

## Visual Wiring Diagram

```
ESP32 Dev Board                    EM18 Module
┌─────────────────┐              ┌─────────────┐
│                 │              │             │
│  GPIO 16 ───────┼──[1K Resistor]── TX        │
│  5V      ───────┼──────────────┼── VCC       │
│  GND     ───────┼──────────────┼── GND       │
│                 │              │             │
└─────────────────┘              └─────────────┘

Optional: Use HardwareSerial (UART2) instead:
ESP32 UART2 RX (GPIO 16) ←── EM18 TX
```

## Power Requirements

- **EM18 Module:** 5V @ ~50-100mA
- **ESP32:** 3.3V @ ~80-240mA (depending on WiFi usage)
- **Total:** ~130-340mA

### Power Options:

1. **USB Power (Recommended for Development)**
   - Connect ESP32 via USB cable
   - ESP32 has 5V pin that can power EM18
   - Can power both ESP32 and EM18 from USB

2. **External 5V Power Supply**
   - Use a 5V power supply (USB charger, power bank, etc.)
   - Connect to ESP32 5V pin and EM18 VCC
   - Ensure sufficient current capacity (500mA+)

3. **Battery Power (Portable)**
   - Use 5V power bank
   - Or use 3.7V LiPo with 5V boost converter

## Alternative Pin Configurations

If you need to use different pins, you can modify the sketch:

### Option 1: Different RX Pin
```cpp
#define EM18_RX_PIN 17   // Use GPIO 17 instead of GPIO 16
```

### Option 2: Use HardwareSerial (UART2)
For better performance, you can use ESP32's HardwareSerial:

```cpp
// In setup():
Serial2.begin(9600, SERIAL_8N1, 16, -1); // RX on GPIO 16, no TX

// In loop():
if (Serial2.available()) {
  char c = Serial2.read();
  // Process character
}
```

### Option 3: Use UART1 (GPIO 9)
```cpp
Serial1.begin(9600, SERIAL_8N1, 9, -1); // RX on GPIO 9
```

## Common Issues

### Issue: No Tags Detected
- **Check:** EM18 TX is connected to ESP32 RX pin (GPIO 16)
- **Check:** Power is 5V (EM18 needs 5V, not 3.3V!)
- **Check:** GND is connected
- **Check:** Baud rate is 9600 (EM18 default)
- **Check:** Use voltage divider/resistor if using 5V directly

### Issue: Garbage Characters in Serial
- **Check:** Baud rate matches (should be 9600)
- **Check:** Wiring is correct (TX to RX)
- **Check:** Power supply is stable
- **Check:** Try different GPIO pin

### Issue: Tag ID Not Complete
- **Check:** Buffer size in code
- **Check:** EM18 is sending complete 10-12 byte tag
- **Check:** Serial buffer is large enough
- **Solution:** Adjust tag reading logic based on your EM18's output format

### Issue: ESP32 Resets When Reading Tag
- **Cause:** Insufficient power supply or 5V tolerance issue
- **Solution:** Use voltage divider or level shifter between EM18 TX and ESP32 GPIO

## Testing Connections

1. **Power Test:**
   - Measure voltage at RC522 3.3V pin (should be 3.3V)
   - Measure voltage at RC522 GND pin (should be 0V)

2. **SPI Test:**
   - Upload sketch and check Serial Monitor
   - Should see "MFRC522 initialized successfully"
   - If not, check SPI connections

3. **Tag Reading Test:**
   - Place RFID tag near reader
   - Should see tag ID in Serial Monitor
   - If not, check all connections and power

## Safety Notes

⚠️ **IMPORTANT:**
- EM18 requires **5V power** (not 3.3V)
- EM18 outputs **5V TTL signals** - ESP32 GPIO pins are generally 5V tolerant but use protection
- **Recommended:** Use a 1K-2K resistor between EM18 TX and ESP32 GPIO pin for safety
- Always double-check power connections before powering on
- Use proper breadboard/prototyping board for connections
- Avoid short circuits by keeping wires organized

## Voltage Level Protection

Since EM18 outputs 5V and ESP32 GPIO is 5V tolerant, you have options:

### Option 1: Direct Connection (Simplest)
- Connect EM18 TX directly to ESP32 GPIO 16
- ESP32 GPIO pins are 5V tolerant
- Works but not recommended for long-term use

### Option 2: Resistor Protection (Recommended)
- Connect 1K-2K resistor between EM18 TX and ESP32 GPIO 16
- Provides basic protection
- Simple and effective

### Option 3: Voltage Divider
- Use two resistors (e.g., 1K and 2K) to create 3.3V from 5V
- More protection but slightly more complex

### Option 4: Level Shifter Module
- Use a dedicated 5V to 3.3V level shifter
- Best protection but requires additional component

## Additional Components (Optional)

- **1K-2K Resistor:** Protection between EM18 TX and ESP32 GPIO
- **LED:** Status indicator (connect to GPIO 2 with 220Ω resistor)
- **Buzzer:** Audio feedback (connect to GPIO 25 with transistor)
- **Level Shifter:** 5V to 3.3V level shifter module (for extra safety)

