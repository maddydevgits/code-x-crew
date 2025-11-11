# Troubleshooting: ESP32 Tag Not Found

## Issue: Tag works manually but not from ESP32

If a tag works when you manually enter it in scan.html but shows "not found" when sent from ESP32, follow these steps:

## Step 1: Check Server Logs

When ESP32 sends a tag, check your server console. You should see:

```
RFID scan received from ESP32:
  Original: "A1B2C3D4E5F6" (length: 12)
  Cleaned: "A1B2C3D4E5F6" (length: 12)
  Trying partial/flexible match...
  Found 3 certificates with RFID tags
    Checking stored tag: "A1B2C3D4E5" (length: 10)
    ✓ First 10 chars match!
  ✓ Certificate found: 507f1f77bcf86cd799439011
  Stored RFID Tag ID: "A1B2C3D4E5"
```

## Step 2: Check ESP32 Serial Monitor

Check what tag ID the ESP32 is actually sending:

```
--- RFID Tag Detected ---
Tag ID: A1B2C3D4E5F6
Sending RFID tag to server: http://172.20.10.2:3000/api/rfid/scan
Tag ID (cleaned): A1B2C3D4E5F6
Tag ID length: 12
JSON Payload: {"tagId":"A1B2C3D4E5F6"}
HTTP Response code: 200
✓ Tag sent successfully!
Response: {"success":true,"tagId":"A1B2C3D4E5F6","found":true,...}
```

## Step 3: List All Registered RFID Tags

Visit this URL in your browser to see all registered RFID tags:

```
http://localhost:3000/api/rfid/debug/tags
```

This will show:
- All registered RFID tag IDs
- Their exact format and length
- Associated certificate titles

**Compare:**
- What ESP32 is sending (from Serial Monitor)
- What's stored in database (from debug endpoint)
- What you manually enter (that works)

## Step 4: Common Issues and Fixes

### Issue 1: Tag Length Mismatch

**Problem:** ESP32 sends 12 characters, but stored tag is 10 characters

**Solution:** The code now tries multiple matching strategies:
- Exact match
- First 10 characters
- Prefix matching
- Flexible matching

**Check:** Look at server logs to see which matching strategy worked (or why it failed)

### Issue 2: Extra Characters

**Problem:** ESP32 might be sending extra characters (newlines, spaces, etc.)

**Solution:** The code automatically cleans the tag:
- Removes non-hexadecimal characters
- Converts to uppercase
- Trims whitespace

**Check:** Compare "Original" vs "Cleaned" in server logs

### Issue 3: Case Sensitivity

**Problem:** Tag stored as lowercase but ESP32 sends uppercase (or vice versa)

**Solution:** Code converts everything to uppercase automatically

**Check:** Both stored and received tags should be uppercase after cleaning

### Issue 4: Tag Not Registered

**Problem:** The RFID tag ID was never registered with a certificate

**Solution:** 
1. Register the certificate with the exact RFID tag ID
2. Use the debug endpoint to verify it's stored correctly
3. Make sure the tag ID matches exactly (after cleaning)

## Step 5: Manual Testing

### Test 1: Check What's Stored

```bash
curl http://localhost:3000/api/rfid/debug/tags
```

### Test 2: Test ESP32 Endpoint Manually

```bash
curl -X POST http://localhost:3000/api/rfid/scan \
  -H "Content-Type: application/json" \
  -d '{"tagId":"YOUR_TAG_ID_HERE"}'
```

Replace `YOUR_TAG_ID_HERE` with the actual tag ID from ESP32 Serial Monitor.

### Test 3: Compare with Manual Entry

1. Copy the exact tag ID from ESP32 Serial Monitor
2. Paste it into scan.html's manual tag input
3. If it works manually but not from ESP32, check server logs for differences

## Step 6: Debugging Checklist

- [ ] ESP32 Serial Monitor shows tag ID being sent
- [ ] Server logs show tag being received
- [ ] Server logs show cleaning process
- [ ] Server logs show matching attempts
- [ ] Debug endpoint shows registered tags
- [ ] Tag ID format matches between ESP32 and database
- [ ] Tag length is correct (usually 10-12 characters)
- [ ] No extra characters in tag ID

## Step 7: Still Not Working?

If it still doesn't work after checking all above:

1. **Check server console logs** - Look for the detailed matching process
2. **Compare tag formats:**
   - ESP32 sends: `A1B2C3D4E5F6` (12 chars)
   - Database has: `A1B2C3D4E5` (10 chars)
   - Manual entry: `A1B2C3D4E5F6` (12 chars) - works
   
3. **Try re-registering the certificate** with the exact tag ID from ESP32 Serial Monitor

4. **Check for special characters** - Some EM18 modules send start/end bytes (0x02, 0x03) that need to be stripped

5. **Verify WiFi connection** - ESP32 must be on same network as server

## Example: Working Flow

```
ESP32 Serial Monitor:
  Tag ID: A1B2C3D4E5F6
  
Server Console:
  RFID scan received from ESP32:
    Original: "A1B2C3D4E5F6" (length: 12)
    Cleaned: "A1B2C3D4E5F6" (length: 12)
    Trying short version: "A1B2C3D4E5"
    Found with short version!
    ✓ Certificate found: 507f1f77bcf86cd799439011
    Stored RFID Tag ID: "A1B2C3D4E5"

ESP32 Serial Monitor:
  ✓ Certificate found on server!
```

## Quick Fix: Re-register Certificate

If nothing works, try re-registering the certificate:

1. Go to register-certificate.html
2. Enter all certificate details
3. **Copy the exact tag ID from ESP32 Serial Monitor** (not from the tag itself)
4. Paste it into the RFID Tag ID field
5. Register the certificate
6. Test again with ESP32

