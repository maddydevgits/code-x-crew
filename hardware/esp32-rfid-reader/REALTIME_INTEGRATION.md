# Real-Time RFID Integration with scan.html

## How It Works

When you scan an RFID tag with the ESP32, the results automatically appear on `scan.html` in real-time! Here's how the system works:

### Flow Diagram

```
ESP32 (RFID Reader)
    ↓
    Reads Tag ID
    ↓
POST /api/rfid/scan
    ↓
Backend Server
    ↓
    Finds Certificate by RFID Tag ID
    ↓
    Broadcasts via Server-Sent Events (SSE)
    ↓
scan.html (Connected via SSE)
    ↓
    Automatically Displays Results
```

## Components

### 1. ESP32 RFID Reader
- Reads RFID tags using RC522 module
- Sends tag ID to server via HTTP POST
- Endpoint: `POST /api/rfid/scan`
- Payload: `{"tagId": "A1B2C3D4E5F6"}`

### 2. Backend Server
- **Endpoint:** `POST /api/rfid/scan`
  - Receives tag ID from ESP32
  - Searches for certificate by RFID tag ID
  - Returns verification data to ESP32
  - Broadcasts to all connected SSE clients

- **SSE Endpoint:** `GET /api/rfid/stream`
  - Server-Sent Events stream
  - `scan.html` connects to this
  - Receives real-time scan updates

### 3. scan.html
- Automatically connects to SSE stream on page load
- Listens for RFID scan events
- Displays verification results automatically
- Shows connection status notification
- Switches to NFC tab when tag is scanned

## Setup Instructions

### Step 1: Configure ESP32

1. Update WiFi credentials in `esp32_rfid_reader.ino`:
   ```cpp
   const char* ssid = "YOUR_WIFI_SSID";
   const char* password = "YOUR_WIFI_PASSWORD";
   ```

2. Update server URL with your computer's IP:
   ```cpp
   const char* serverUrl = "http://192.168.1.100:3000/api/rfid/scan";
   ```

3. Upload sketch to ESP32

### Step 2: Start Backend Server

```bash
cd background-verification-system
npm start
```

Server should be running on `http://localhost:3000`

### Step 3: Open scan.html

1. Open `http://localhost:3000/scan.html` in your browser
2. You should see "ESP32 RFID Scanner Connected" notification
3. The page is now listening for RFID scans

### Step 4: Test

1. Place an RFID tag near the ESP32 reader
2. Watch `scan.html` - results will appear automatically!
3. No need to click anything - it's fully automatic

## Features

✅ **Real-Time Updates:** Results appear instantly on scan.html  
✅ **Automatic Display:** No manual refresh needed  
✅ **Connection Status:** Visual indicator when ESP32 is connected  
✅ **Auto-Switch Tab:** Automatically switches to NFC tab when tag scanned  
✅ **Notifications:** Shows success notification when tag is detected  
✅ **Error Handling:** Automatic reconnection if connection drops  

## Troubleshooting

### Results Not Appearing on scan.html

1. **Check ESP32 Serial Monitor:**
   - Should show "Tag sent successfully!"
   - HTTP Response code should be 200

2. **Check Browser Console:**
   - Open Developer Tools (F12)
   - Look for "Connected to RFID scanner stream"
   - Check for any errors

3. **Verify Server is Running:**
   - Check `http://localhost:3000/api/health`
   - Should return `{"status":"ok"}`

4. **Check Network:**
   - ESP32 and server must be on same WiFi network
   - Verify server IP address is correct

5. **Check Certificate Registration:**
   - Certificate must be registered with RFID tag ID
   - Tag ID must match exactly (case-insensitive)

### ESP32 Can't Connect to Server

1. **Check WiFi Connection:**
   - ESP32 Serial Monitor should show "WiFi connected!"
   - Verify SSID and password are correct

2. **Check Server IP:**
   - Find your computer's IP: `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
   - Update `serverUrl` in ESP32 code

3. **Check Firewall:**
   - Ensure port 3000 is not blocked
   - Try accessing server URL in browser from another device

### SSE Connection Issues

1. **Browser Compatibility:**
   - Modern browsers support SSE (Chrome, Firefox, Safari, Edge)
   - If using old browser, update it

2. **CORS Issues:**
   - Server has CORS enabled
   - If issues persist, check server logs

3. **Reconnection:**
   - SSE automatically reconnects if connection drops
   - Check browser console for reconnection messages

## API Endpoints

### POST /api/rfid/scan
**Request:**
```json
{
  "tagId": "A1B2C3D4E5F6"
}
```

**Response:**
```json
{
  "success": true,
  "tagId": "A1B2C3D4E5F6",
  "found": true,
  "message": "Certificate found",
  "verificationData": {
    "certificate": {...},
    "blockchainData": {...},
    "verification": {...}
  }
}
```

### GET /api/rfid/stream
**Server-Sent Events Stream**

**Events:**
- `connected`: Initial connection established
- `scan`: New RFID tag scanned (contains verification data)

**Example Event:**
```
data: {"type":"scan","tagId":"A1B2C3D4E5F6","timestamp":"2024-01-01T12:00:00Z","verificationData":{...}}
```

## Advanced Usage

### Multiple ESP32 Readers

You can connect multiple ESP32 readers to the same server. All scans will be broadcast to all connected `scan.html` pages.

### Custom Notifications

Modify the `showNotification()` function in `scan.html` to customize notification appearance and behavior.

### Polling Fallback

If SSE doesn't work, you can use polling:
```javascript
setInterval(async () => {
  const response = await fetch(`${API_BASE_URL}/rfid/last-scan`);
  const data = await response.json();
  // Handle last scan
}, 2000); // Poll every 2 seconds
```

## Security Notes

- The RFID scan endpoint is public (no authentication required)
- Consider adding rate limiting for production
- SSE endpoint is also public
- For production, add authentication and HTTPS

