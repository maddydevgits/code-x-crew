/*
 * ESP32 RFID Reader for VerifyChain
 * 
 * This sketch reads RFID tags using EM18 module and sends the tag ID to the server
 * Hardware Required:
 * - ESP32 Development Board
 * - EM18 RFID Reader Module
 * - Jumper wires
 * 
 * Wiring:
 * EM18     -> ESP32
 * VCC      -> 5V (EM18 works with 5V)
 * GND      -> GND
 * TX       -> GPIO 16 (RX2) or any available GPIO for SoftwareSerial
 * 
 * Note: EM18 outputs 5V TTL, ESP32 GPIO pins are 5V tolerant but use a voltage divider
 * or level shifter if you want to be safe. Alternatively, use a 1K resistor between
 * EM18 TX and ESP32 GPIO pin.
 */

#include <WiFi.h>
#include <HTTPClient.h>

// WiFi credentials - UPDATE THESE
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// Server configuration
// Update this with your server's IP address
// Find your IP: Windows (ipconfig) or Mac/Linux (ifconfig)
const char* serverUrl = "http://192.168.0.103:3000/api/rfid/scan";
// Example: "http://192.168.1.100:3000/api/rfid/scan"

// EM18 RFID Reader configuration
// Using HardwareSerial (UART2) - more reliable on ESP32
#define RXD2 16  // RX2 pin on ESP32 (EM18 TX → GPIO 16)
#define TXD2 17  // TX2 pin on ESP32 (not used but needed for Serial2 begin)
#define EM18_BAUD 9600  // EM18 default baud rate

// Variables
String lastTagId = "";
unsigned long lastReadTime = 0;
const unsigned long READ_INTERVAL = 2000; // Minimum time between reads (2 seconds)

void setup() {
  Serial.begin(115200);
  delay(1000);
  
  Serial.println("\n\n=== ESP32 RFID Reader for VerifyChain (EM18) ===");
  
  // Initialize EM18 serial communication using HardwareSerial (UART2)
  // EM18 TX should be connected to GPIO 16 (RXD2)
  Serial2.begin(EM18_BAUD, SERIAL_8N1, RXD2, TXD2);
  
  Serial.println("✓ EM18 RFID Reader initialized");
  Serial.print("Listening on UART2 (GPIO ");
  Serial.print(RXD2);
  Serial.print(") at ");
  Serial.print(EM18_BAUD);
  Serial.println(" baud");
  
  // Connect to WiFi
  connectToWiFi();
  
  Serial.println("\n=== Ready to read RFID tags ===");
  Serial.println("Place an RFID tag near the reader...\n");
}

void loop() {
  // Check WiFi connection
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("WiFi disconnected! Reconnecting...");
    connectToWiFi();
  }
  
  // Read data from EM18
  if (Serial2.available() > 0) {
    String tag = "";
    
    // Read all available characters
    while (Serial2.available() > 0) {
      char c = Serial2.read();
      tag += c;
      delay(5);  // Small delay for buffer fill
    }
    
    // Clean up tag string
    tag.trim();
    tag.toUpperCase();
    
    // Remove any non-hexadecimal characters (like start/end bytes, newlines, etc.)
    String cleanTag = "";
    for (int i = 0; i < tag.length(); i++) {
      char c = tag.charAt(i);
      if ((c >= '0' && c <= '9') || (c >= 'A' && c <= 'F') || (c >= 'a' && c <= 'f')) {
        cleanTag += c;
      }
    }
    
    // Process tag if valid
    if (cleanTag.length() >= 10) {
      // EM18 typically sends 10-12 character tag IDs
      // Extract first 10 characters (standard EM18 tag length)
      String tagId = cleanTag.substring(0, 10);
      
      if (tagId.length() == 10) {
        processTag(tagId);
      }
    }
  }
  
  delay(10); // Small delay to prevent reading too fast
}

void processTag(String tagId) {
  // Check if it's a new tag
  if (tagId == lastTagId) {
    return;
  }
  
  lastTagId = tagId;
  lastReadTime = millis();
  
  Serial.println("\n--- RFID Tag Detected ---");
  Serial.print("Tag ID: ");
  Serial.println(tagId);
  
  // Send to server
  sendTagToServer(tagId);
}

void connectToWiFi() {
  Serial.print("Connecting to WiFi: ");
  Serial.println(ssid);
  
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n✓ WiFi connected!");
    Serial.print("IP address: ");
    Serial.println(WiFi.localIP());
    Serial.print("Signal strength (RSSI): ");
    Serial.print(WiFi.RSSI());
    Serial.println(" dBm");
  } else {
    Serial.println("\n✗ WiFi connection failed!");
    Serial.println("Please check your credentials and try again.");
  }
}

void sendTagToServer(String tagId) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("✗ Cannot send: WiFi not connected");
    return;
  }
  
  HTTPClient http;
  
  Serial.print("Sending RFID tag to server: ");
  Serial.println(serverUrl);
  Serial.print("Tag ID (cleaned): ");
  Serial.println(tagId);
  Serial.print("Tag ID length: ");
  Serial.println(tagId.length());
  
  http.begin(serverUrl);
  http.addHeader("Content-Type", "application/json");
  http.setTimeout(5000); // 5 second timeout
  
  // Create JSON payload - escape quotes in tagId if needed
  String jsonPayload = "{\"tagId\":\"" + tagId + "\"}";
  
  Serial.print("JSON Payload: ");
  Serial.println(jsonPayload);
  
  int httpResponseCode = http.POST(jsonPayload);
  
  if (httpResponseCode > 0) {
    Serial.print("HTTP Response code: ");
    Serial.println(httpResponseCode);
    
    String response = http.getString();
    
    if (httpResponseCode == 200) {
      Serial.println("✓ Tag sent successfully!");
      Serial.println("Response: " + response);
      
      // Parse response to check if certificate was found
      if (response.indexOf("\"found\":true") > 0) {
        Serial.println("✓ Certificate found on server!");
      } else if (response.indexOf("\"found\":false") > 0) {
        Serial.println("✗ Certificate NOT found on server");
        Serial.println("  Make sure the RFID tag ID is registered in the system");
      }
      
      // The server will broadcast this to scan.html via SSE
      // Results will appear automatically on scan.html
    } else {
      Serial.print("✗ Error: ");
      Serial.println(httpResponseCode);
      Serial.println("Response: " + response);
    }
  } else {
    Serial.print("✗ Error sending request: ");
    Serial.println(http.errorToString(httpResponseCode));
  }
  
  http.end();
  Serial.println("---\n");
}
