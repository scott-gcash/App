# How to Enable Gemini API - Step by Step Guide

## Issue
You're getting this error:
```
Generative Language API has not been used in project 639783836439 before or it is disabled
```

## Solution

### Step 1: Go to Google Cloud Console
Click this link to enable the API for your project:
https://console.developers.google.com/apis/api/generativelanguage.googleapis.com/overview?project=639783836439

**Or follow these steps manually:**
1. Go to https://console.cloud.google.com/
2. Select your project (Project ID: 639783836439)
3. Search for "Generative Language API" in the search bar
4. Click on "Generative Language API"
5. Click the **"ENABLE"** button

### Step 2: Wait for Propagation
- After enabling, wait 2-3 minutes for the API to activate
- The API needs time to propagate through Google's systems

### Step 3: Verify API Key Has Proper Access
1. Go to: https://console.cloud.google.com/apis/credentials
2. Find your API key in the list
3. Click on it to edit
4. Under "API restrictions", make sure it's set to **"Don't restrict key"** OR
5. Check that "Generative Language API" is in the allowed APIs list
6. Click "Save"

### Step 4: Check Your API Key
Your current API key: `AIzaSyAxfp3I6iGkIgatpn46Qhe3PpCyRN7PA7E`

Make sure this key:
- Is active and not disabled
- Has Generative Language API enabled in its restrictions
- Belongs to the correct project (639783836439)

### Step 5: Alternative - Get a Fresh API Key
If the above doesn't work, create a new API key:
1. Go to: https://console.cloud.google.com/apis/credentials
2. Click "Create Credentials" > "API Key"
3. Copy the new API key
4. Update `gcp.env` with the new key:
   ```
   GOOGLE_API_KEY=your-new-api-key-here
   ```

### Step 6: Restart Your Server
After making these changes, restart your Node.js server to test again.

## Testing

Once enabled, try asking the AI assistant a question like:
- "How can I grow my business?"
- "What are some marketing strategies?"
- "How do I get more customers?"

The AI should now respond with detailed, helpful answers powered by Google's Gemini AI!

## Troubleshooting

If you still get errors:

1. **Check API Quota**: Go to https://console.cloud.google.com/apis/api/generativelanguage.googleapis.com/quotas
2. **Check Billing**: Make sure billing is enabled (required for AI APIs)
3. **Check API Status**: Visit https://status.cloud.google.com/
4. **Try a Different Endpoint**: The code now uses a simpler Gemini endpoint

## Quick Links for Your Project

- **Enable API**: https://console.developers.google.com/apis/api/generativelanguage.googleapis.com/overview?project=639783836439
- **API Credentials**: https://console.cloud.google.com/apis/credentials?project=639783836439
- **Project Dashboard**: https://console.cloud.google.com/home/dashboard?project=639783836439

---

**Note**: The Generative Language API is part of Google's Gemini (formerly Bard) AI. You may need to enable billing for your Google Cloud project to use this API.

