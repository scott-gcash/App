# 🎵 Suno AI Integration Guide

## What is Suno AI?

Suno AI is an advanced AI music generation platform that can create full songs with instrumentals, vocals, and professional production quality from text descriptions and lyrics.

**Website:** https://suno.ai/

---

## Current Status

⚠️ **Suno AI's API is currently in PRIVATE BETA**

As of now:
- Suno AI offers a web interface at app.suno.ai
- Public API access is limited/invite-only
- The codebase is **ready for integration** once API access is available

---

## How to Get API Access

### Option 1: Official API (Recommended)

1. **Visit Suno AI's Website**
   - Go to https://suno.ai/
   - Look for API or Developer access

2. **Request API Access**
   - Sign up for an account
   - Request developer/API access
   - Join waitlist if necessary

3. **Get Your API Key**
   - Once approved, you'll receive an API key
   - Note the API endpoint URLs
   - Review their API documentation

### Option 2: Third-Party Services

Some services offer Suno AI API access:
- **RapidAPI** - Check for Suno AI listings
- **API marketplaces** - Search for Suno integrations

⚠️ **Note:** Third-party services may have different pricing and limitations.

---

## Integration Steps

Once you have API access, follow these steps:

### Step 1: Add API Key to Environment

Edit `gcp.env` file:

```bash
# Music Generation APIs (for Rap Song Feature)
SUNO_API_KEY=sk-your-actual-suno-api-key-here
```

### Step 2: Restart the Server

```bash
# Stop the current server (Ctrl+C)

# Restart
npm start
# or
node server.js
```

### Step 3: Update Integration Code (if needed)

The integration code is in `server.js` around line 707. Current placeholder:

```javascript
if (sunoApiKey) {
  // TODO: Integrate Suno AI when API becomes available
  // Example structure (adjust based on actual Suno API):
  /*
  try {
    const sunoResponse = await axios.post('https://api.suno.ai/v1/generate', {
      lyrics: lyrics,
      style: 'hip-hop',
      mood: 'energetic',
      tempo: 'fast'
    }, {
      headers: {
        'Authorization': `Bearer ${sunoApiKey}`,
        'Content-Type': 'application/json'
      }
    });
    
    audioUrl = sunoResponse.data.audio_url;
    musicProvider = 'suno';
    console.log('✓ Music generated with Suno AI');
  } catch (sunoError) {
    console.error('Suno AI error:', sunoError.message);
  }
  */
  console.log('⚠️ Suno AI key found but integration pending');
}
```

### Step 4: Uncomment and Adjust Based on Actual API

When you get the official API documentation, adjust the code:

```javascript
if (sunoApiKey) {
  try {
    // Adjust endpoint based on actual Suno API
    const sunoResponse = await axios.post('https://api.suno.ai/v1/create', {
      // Adjust parameters based on actual API
      prompt: `Create a hip-hop rap song with these lyrics: ${lyrics}`,
      style: 'hip-hop',
      instrumental: true,
      vocal_style: 'rap',
      duration: 60,
      // Add other parameters as per Suno's API
    }, {
      headers: {
        'Authorization': `Bearer ${sunoApiKey}`,
        'Content-Type': 'application/json'
      }
    });
    
    // Adjust based on actual response structure
    audioUrl = sunoResponse.data.audio_url || sunoResponse.data.url;
    musicProvider = 'suno';
    console.log('✓ Music generated with Suno AI');
    
  } catch (sunoError) {
    console.error('Suno AI error:', sunoError.message);
    // Fallback to Google TTS
  }
}
```

---

## Expected API Parameters

Based on Suno's web interface, the API might support:

### Input Parameters
```javascript
{
  "lyrics": "Your rap lyrics here...",
  "style": "hip-hop" | "rap" | "trap" | "boom-bap",
  "mood": "energetic" | "chill" | "aggressive" | "motivational",
  "tempo": "slow" | "medium" | "fast",
  "instrumental": true | false,
  "duration": 30-180, // seconds
  "vocals": "male" | "female" | "synthetic",
  "title": "My Business Rap"
}
```

### Expected Response
```javascript
{
  "id": "generation_id_123",
  "status": "completed" | "processing" | "failed",
  "audio_url": "https://cdn.suno.ai/audio/...",
  "duration": 60,
  "created_at": "2024-01-01T00:00:00Z",
  "expires_at": "2024-01-02T00:00:00Z"
}
```

---

## Handling Async Generation

Suno AI might use asynchronous generation (submit → poll → retrieve):

```javascript
// Step 1: Submit generation request
const submitResponse = await axios.post('https://api.suno.ai/v1/generate', {
  lyrics: lyrics,
  style: 'hip-hop'
}, {
  headers: { 'Authorization': `Bearer ${sunoApiKey}` }
});

const generationId = submitResponse.data.id;

// Step 2: Poll for completion
let attempts = 0;
const maxAttempts = 30; // 30 seconds timeout
let audioUrl = null;

while (attempts < maxAttempts) {
  const statusResponse = await axios.get(
    `https://api.suno.ai/v1/generate/${generationId}`,
    { headers: { 'Authorization': `Bearer ${sunoApiKey}` }}
  );
  
  if (statusResponse.data.status === 'completed') {
    audioUrl = statusResponse.data.audio_url;
    break;
  } else if (statusResponse.data.status === 'failed') {
    throw new Error('Suno AI generation failed');
  }
  
  // Wait 1 second before next attempt
  await new Promise(resolve => setTimeout(resolve, 1000));
  attempts++;
}

if (!audioUrl) {
  throw new Error('Suno AI generation timeout');
}
```

---

## Testing the Integration

### 1. Check Environment Variable
```javascript
console.log('Suno API Key:', process.env.SUNO_API_KEY ? 'Set ✓' : 'Not Set ✗');
```

### 2. Test API Connection
```bash
curl -X POST https://api.suno.ai/v1/test \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json"
```

### 3. Generate Test Rap
- Use the Merchant Dashboard
- Click "Generate My Rap Song"
- Check server logs for Suno AI messages
- Verify audio plays in frontend

---

## Error Handling

### Common Errors

**1. Invalid API Key**
```
Error: Suno AI error: Unauthorized (401)
```
**Solution:** Verify API key in `gcp.env`

**2. Rate Limit Exceeded**
```
Error: Suno AI error: Too Many Requests (429)
```
**Solution:** Implement rate limiting, upgrade plan

**3. Generation Failed**
```
Error: Suno AI generation failed
```
**Solution:** Check lyrics format, style parameters, try again

**4. Timeout**
```
Error: Suno AI generation timeout
```
**Solution:** Increase timeout, check API status

### Fallback Strategy

Current implementation automatically falls back to Google TTS if Suno AI fails:

```javascript
// Fallback to Google Cloud TTS with rap-like settings
if (!audioUrl) {
  try {
    const ttsClient = new textToSpeech.TextToSpeechClient();
    // ... TTS generation
    musicProvider = 'google-tts';
  } catch (ttsError) {
    console.error('TTS error:', ttsError.message);
  }
}
```

---

## Cost Estimates

**Note:** Pricing is speculative until official API is released.

### Potential Pricing Models

**1. Per Generation**
- ~$0.05 - $0.20 per song
- Similar to other AI music services

**2. Subscription**
- Monthly plans with generation limits
- $20-$100/month for business use

**3. Credits System**
- Buy credits in bulk
- 1 generation = X credits

### Cost Optimization Tips

1. **Cache Results**
   - Store generated raps for repeated access
   - Only regenerate when data changes significantly

2. **Rate Limiting**
   - Limit generations per merchant per day
   - Prevent abuse

3. **Conditional Generation**
   - Only generate for merchants with significant transactions
   - Require minimum transaction count

---

## Alternative Services

If Suno AI is not available, consider these alternatives:

### 1. **Mubert API**
- Website: https://mubert.com/
- Real-time music generation
- Good API documentation
- Pricing: Available now

### 2. **AIVA**
- Website: https://www.aiva.ai/
- AI music composition
- API available
- Pricing: Subscription-based

### 3. **Soundraw**
- Website: https://soundraw.io/
- Customizable AI music
- API in development
- Pricing: Per track

### 4. **Amper Music (Shutterstock)**
- Website: https://www.shutterstock.com/music
- Part of Shutterstock
- Enterprise API
- Pricing: Contact sales

---

## Code Location Reference

All Suno AI integration code is in:
- **File:** `server.js`
- **Endpoint:** `/api/rap/generate`
- **Lines:** ~704-735 (Suno AI section)
- **Lines:** ~738-763 (Fallback TTS)

To find the code quickly:
```bash
grep -n "SUNO_API_KEY" server.js
```

---

## Monitoring & Logging

### Success Logs
```
🎤 Generating rap song for merchant: MERCHANT_001
Found 15 transaction(s) in the last 30 days
✓ Rap lyrics generated with AI
✓ Music generated with Suno AI
```

### Error Logs
```
🎤 Generating rap song for merchant: MERCHANT_001
Found 0 transaction(s) in the last 30 days
⚠️ No transactions to generate rap
```

### Debug Mode

Add detailed logging:
```javascript
console.log('Suno Request:', {
  lyrics: lyrics.substring(0, 50) + '...',
  style: 'hip-hop',
  apiKey: sunoApiKey.substring(0, 8) + '...'
});

console.log('Suno Response:', {
  id: sunoResponse.data.id,
  status: sunoResponse.data.status,
  audioUrl: sunoResponse.data.audio_url
});
```

---

## Security Considerations

### 1. API Key Protection
- Never expose API key in frontend
- Use environment variables only
- Rotate keys regularly

### 2. Content Filtering
- Review generated lyrics before sending to Suno
- Filter inappropriate content
- Comply with Suno's terms of service

### 3. Data Privacy
- Don't send sensitive transaction details to Suno
- Only send aggregated statistics
- Comply with GDPR/privacy regulations

---

## FAQ

**Q: When will Suno AI API be available?**
A: Check their website regularly. Sign up for their newsletter for updates.

**Q: Can I use the web interface in the meantime?**
A: Yes, merchants can manually create songs at app.suno.ai using the generated lyrics.

**Q: Will the current Google TTS be replaced?**
A: No, it remains as a fallback. Both will work simultaneously.

**Q: What if Suno AI is too expensive?**
A: Keep using Google TTS or implement conditional logic to use Suno only for premium merchants.

**Q: Can I customize the beat/instrumental?**
A: Once API is available, check their parameters for beat customization options.

**Q: How long does generation take?**
A: Estimated 10-30 seconds for a full song with instrumentals.

---

## Next Steps

1. ✅ Code is ready for integration
2. ⏳ Wait for Suno AI API access
3. ⏳ Get API key from Suno
4. ⏳ Add key to `gcp.env`
5. ⏳ Test integration
6. ⏳ Deploy to production

---

## Support

For Suno AI support:
- **Website:** https://suno.ai/
- **Email:** support@suno.ai (if available)
- **Discord:** Check for community server

For integration help:
- Check server logs: `npm start`
- Review this documentation
- Test with demo data first

---

**Status:** Ready for Integration 🚀

Once you get Suno AI API access, uncomment the code in `server.js` and you're good to go!

---

*Last Updated: October 2024*

