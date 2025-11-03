# 🔔 Suno AI Callback Implementation

## ✅ Callback System Implemented!

Based on: https://docs.sunoapi.org/suno-api/generate-music-callbacks

---

## 🎯 How It Works Now

### Hybrid Approach: Callback + Polling Backup

```
User clicks "Generate Rap"
        ↓
Send request to Suno AI with callBackUrl
        ↓
Get taskId from response
        ↓
Wait for EITHER:
  1. 🔔 Webhook callback (FAST - instant when ready)
     OR
  2. ⏳ Polling (BACKUP - checks every 2 seconds)
        ↓
Whichever responds first wins!
        ↓
Get audio URL and return to user
```

### Why Hybrid?
- ✅ **Callbacks work** when deployed (instant notification)
- ✅ **Polling works** on localhost (when callbacks can't reach you)
- ✅ **Faster overall** (callback is instant, polling is backup)
- ✅ **Reliable** (works in all environments)

---

## 📊 Callback Payload Structure

### What Suno Sends to Your Webhook

```json
{
  "code": 200,
  "msg": "All generated successfully.",
  "data": {
    "callbackType": "complete",
    "task_id": "8266ff23d61f494a878ec8d9584fc52f",
    "data": [
      {
        "id": "8551****662c",
        "audio_url": "https://cdn.suno.ai/8266ff23d61f494a878ec8d9584fc52f.mp3",
        "video_url": "https://cdn.suno.ai/8266ff23d61f494a878ec8d9584fc52f.mp4",
        "image_url": "https://cdn.suno.ai/8266ff23d61f494a878ec8d9584fc52f.jpg",
        "title": "Business Success Rap - ₱19,780.50 Sales",
        "tags": "hip-hop rap business energetic",
        "prompt": "Your lyrics...",
        "duration": 45.5,
        "status": "complete",
        "created_at": "2025-10-29T12:00:00Z"
      }
    ]
  }
}
```

### Callback Types
- `complete` - Music generation successful
- `error` - Generation failed
- `failed` - Generation failed
- `processing` - Still working (status update)

---

## 🔧 Implementation Details

### 1. Callback Endpoint (`/api/suno/callback`)

```javascript
POST http://localhost:5000/api/suno/callback
```

**What it does:**
1. Receives POST from Suno API
2. Extracts `task_id` and `callbackType`
3. Finds matching pending request
4. Resolves promise with music data
5. Stops polling (no longer needed)

**Example log:**
```
🔔 Suno AI callback received: { ... }
   Callback Type: complete
   Task ID: 8266ff23d61f494a878ec8d9584fc52f
   ✓ Found matching pending request
   ✓ Music ready: https://cdn.suno.ai/...mp3
```

### 2. Promise-Based Waiting

```javascript
const waitForCompletion = new Promise(async (resolve) => {
  // Store resolver for callback
  sunoCallbacks.set(taskId, resolve);
  
  // Start polling as backup
  setInterval(() => {
    // Check status every 2 seconds
  }, 2000);
});

// Wait for EITHER callback OR polling to complete
const result = await waitForCompletion;
```

### 3. Race Condition Handling

Whichever finishes first (callback or polling):
- ✅ Stops the interval
- ✅ Removes from callbacks map
- ✅ Returns the result
- ✅ Other method is ignored

---

## 🧪 Testing

### On Localhost (Polling Wins)

```
✓ Suno AI generation started. Task ID: xxx
✓ Callback URL configured: http://localhost:5000/api/suno/callback
⏳ Waiting for Suno AI callback or polling for completion...
⏳ Polling attempt 1/60...
   Status: queued
⏳ Polling attempt 5/60...
   Status: generating
⏳ Polling attempt 15/60...
   Status: complete
✅ Music found via polling!
✅ Audio URL: https://cdn.suno.ai/xxx.mp3
```

### With ngrok or Production (Callback Wins)

```
✓ Suno AI generation started. Task ID: xxx
✓ Callback URL configured: https://your-domain.com/api/suno/callback
⏳ Waiting for Suno AI callback or polling for completion...
⏳ Polling attempt 1/60...
   Status: queued
🔔 Suno AI callback received!
   Callback Type: complete
   Task ID: xxx
   ✓ Found matching pending request
   ✓ Music ready: https://cdn.suno.ai/xxx.mp3
✅ Music generated successfully with Suno AI!
✅ Audio URL: https://cdn.suno.ai/xxx.mp3
```

---

## 🌐 Using ngrok for Real Callbacks

### Why ngrok?
- Makes localhost publicly accessible
- Allows Suno to send callbacks
- Great for testing production behavior

### Setup Steps

#### 1. Install ngrok
```bash
# Download from https://ngrok.com/download
# Or install via npm
npm install -g ngrok
```

#### 2. Start Your App
```bash
npm start
# App runs on localhost:5000
```

#### 3. Start ngrok
```bash
# In a new terminal
ngrok http 5000
```

You'll see:
```
Session Status                online
Forwarding                    https://abc123.ngrok.io -> http://localhost:5000
```

#### 4. Update Environment
In `gcp.env`:
```bash
SUNO_CALLBACK_URL=https://abc123.ngrok.io/api/suno/callback
```

#### 5. Restart Server
```bash
# Stop and restart to load new env var
npm start
```

#### 6. Test!
Now when you generate a rap:
- Suno can actually reach your callback URL
- You'll see the callback in real-time
- Much faster than polling!

---

## 📊 Performance Comparison

| Method | Speed | Works On | Reliability |
|--------|-------|----------|-------------|
| **Callback** | ⚡ Instant | Production, ngrok | ⭐⭐⭐⭐⭐ |
| **Polling** | 🐢 2-120s | Everywhere | ⭐⭐⭐⭐ |
| **Hybrid** | ⚡ Best of both | Everywhere | ⭐⭐⭐⭐⭐ |

### Timing Examples

**With Callback (Production):**
- Submit: 0s
- Callback received: 25s
- **Total: 25 seconds** ✨

**With Polling Only (Localhost):**
- Submit: 0s
- Poll 1-10: 0-20s (queued/generating)
- Poll 15: 30s (complete found)
- **Total: 30 seconds**

**Hybrid (Localhost):**
- Uses polling (callback can't reach)
- **Total: 30 seconds** (same as polling)

**Hybrid (Production/ngrok):**
- Callback arrives at 25s
- Polling stops immediately
- **Total: 25 seconds** (callback wins!)

---

## 🔒 Security Considerations

### Validate Callbacks

Add signature verification (recommended for production):

```javascript
app.post('/api/suno/callback', (req, res) => {
  // Verify Suno signature
  const signature = req.headers['x-suno-signature'];
  const isValid = verifySignature(signature, req.body);
  
  if (!isValid) {
    console.error('❌ Invalid signature');
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  // Process callback...
});
```

### Rate Limiting

Prevent abuse of callback endpoint:

```javascript
const rateLimit = require('express-rate-limit');

const callbackLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 100 // Max 100 requests per minute
});

app.post('/api/suno/callback', callbackLimiter, (req, res) => {
  // Handle callback...
});
```

---

## 🎨 Customization

### Increase Timeout

In `server.js` line 797:
```javascript
const maxAttempts = 60; // 60 * 2s = 120 seconds

// Change to:
const maxAttempts = 90; // 90 * 2s = 180 seconds (3 minutes)
```

### Change Poll Interval

In `server.js` line 843:
```javascript
}, 2000); // Poll every 2 seconds

// Change to:
}, 3000); // Poll every 3 seconds
```

### Add More Logging

In `server.js` line 815:
```javascript
console.log(`   Status: ${task.status || 'unknown'}`);

// Add:
console.log(`   Progress: ${task.progress || 'N/A'}%`);
console.log(`   Queue position: ${task.queue_position || 'N/A'}`);
```

---

## 🐛 Troubleshooting

### Callback Never Received (Localhost)
✅ **Expected!** This is normal on localhost.
✅ **Polling works** as backup automatically.
✅ **Use ngrok** if you want real callbacks.

### Both Callback and Polling Complete
✅ **Normal!** Whichever finishes first wins.
✅ The other is safely ignored.

### Timeout After 120 Seconds
- Generation is taking very long
- Increase `maxAttempts`
- Check Suno API status
- Try again

### Callback Received, No Matching Request
- Request might have timed out
- Check task_id format
- Verify callbacks map is working

---

## ✅ Status Check

### What's Working Now

- ✅ Callback endpoint active
- ✅ Promise-based waiting
- ✅ Polling as backup
- ✅ Hybrid approach
- ✅ Works on localhost
- ✅ Ready for production
- ✅ Extended to 120s timeout

### Expected Behavior

**Localhost:**
- Callback URL sent (satisfies API)
- Polling finds completion
- Works reliably

**With ngrok:**
- Callback URL accessible
- Webhook received instantly
- Very fast!

**Production:**
- Callback URL public
- Webhook works perfectly
- Optimal performance

---

## 🎉 Summary

### Before (Polling Only)
- ⏳ Poll every 2 seconds
- 🐢 Takes 30-90 seconds
- ✅ Works everywhere

### After (Callback + Polling)
- 🔔 Callback arrives instantly (when possible)
- ⏳ Polling as backup
- ⚡ Much faster on production
- ✅ Still works on localhost

### Benefits
1. **Faster** - Instant on production
2. **Reliable** - Polling backup
3. **Flexible** - Works everywhere
4. **Scalable** - No constant polling
5. **Production-ready** - Best practices

---

## 🚀 Ready to Test!

```bash
# 1. Restart server
npm start

# 2. Generate rap
node test-rap-feature.js

# 3. Watch the logs!
```

### What You'll See

**On Localhost (Polling):**
```
⏳ Waiting for Suno AI callback or polling for completion...
⏳ Polling attempt 5/60...
✅ Music found via polling!
```

**With ngrok (Callback):**
```
⏳ Waiting for Suno AI callback or polling for completion...
🔔 Suno AI callback received!
✅ Music generated successfully!
```

---

**🔔 Callback system is now fully implemented!**

Your app will automatically use callbacks when available (production/ngrok) and fall back to polling when needed (localhost). Best of both worlds! 🎵✨

---

*Updated: October 29, 2025*
*Status: Hybrid Callback + Polling System Active*
*Timeout: 120 seconds*


