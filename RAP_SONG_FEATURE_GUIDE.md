# 🎤 Rap Song Generation Feature Guide

## Overview

The Rap Song Generation feature transforms a merchant's transaction history into an engaging rap song, combining AI-powered lyrics generation with text-to-speech or music generation services.

## Features

✅ **Automatic Transaction Analysis**
- Analyzes last 30 days of transactions
- Calculates total sales, average order value
- Identifies busiest sales days
- Finds highest transactions

✅ **AI-Generated Rap Lyrics**
- Uses Gemini AI to create custom rap lyrics
- Incorporates real business data
- Energetic, motivational tone
- Modern hip-hop style with rhyme and rhythm

✅ **Audio Generation**
- Google Cloud Text-to-Speech (default)
- Suno AI integration (when available)
- Lyria integration (future support)

✅ **Beautiful UI**
- Modal popup with lyrics display
- Business statistics dashboard
- Built-in audio player
- Download functionality

---

## How to Use

### For Merchants

1. Navigate to the **Merchant Dashboard**
2. Click the **"🎤 Generate My Rap Song 🔥"** button
3. Wait while the AI analyzes your transactions and creates your rap
4. View your business stats and lyrics in the popup modal
5. Play the audio directly in your browser
6. Download the MP3 file for sharing on social media!

### Requirements

- At least 1 completed transaction in the last 30 days
- Google Cloud credentials configured (for AI and TTS)
- Internet connection

---

## Technical Architecture

### Backend Flow

```
[Button Click]
    ↓
[POST /api/rap/generate]
    ↓
[Fetch Transactions from DB]
    ↓
[Analyze Data: Sales, Patterns, Stats]
    ↓
[Generate Rap Lyrics via Gemini AI]
    ↓
[Generate Audio via Suno/Lyria/Google TTS]
    ↓
[Return { lyrics, audio, stats }]
```

### Backend Endpoint

**Endpoint:** `POST /api/rap/generate`

**Request Body:**
```json
{
  "merchantId": "MERCHANT_001",
  "days": 30
}
```

**Response:**
```json
{
  "success": true,
  "lyrics": "Yo, check it out...",
  "audioContent": "base64_encoded_mp3...",
  "audioUrl": "https://...",
  "musicProvider": "google-tts",
  "analysisData": {
    "totalTransactions": 15,
    "totalSales": "12450.50",
    "avgOrderValue": "830.03",
    "busiestDay": "Friday",
    "busiestDayCount": 6,
    "highestTransaction": "2500.00",
    "days": 30
  }
}
```

---

## Audio Providers

### 1. Google Cloud Text-to-Speech (Default)

**Status:** ✅ Active

**Configuration:**
- Already configured via `GOOGLE_APPLICATION_CREDENTIALS`
- Uses `en-US-Neural2-D` voice (male, good for rap)
- Modified settings: Lower pitch (-2.0), faster rate (1.15x)

**Pros:**
- Works out of the box
- No additional API keys needed
- Reliable and fast

**Cons:**
- Not real music, just speech
- No background beats
- Limited rap-like quality

### 2. Suno AI (Future Integration)

**Status:** ⏳ Pending API Access

**What is Suno AI?**
- AI music generation platform
- Creates full songs with beats and music
- Accepts lyrics and style parameters

**How to Integrate:**

1. **Get API Access**
   - Visit: https://suno.ai/
   - Sign up for API access (currently in private beta)
   - Get your API key

2. **Add API Key to Environment**
   ```bash
   # In gcp.env
   SUNO_API_KEY=your_suno_api_key_here
   ```

3. **Integration is Ready**
   - Code already has placeholder for Suno AI
   - Located in `server.js` line ~707
   - Uncomment and adjust based on Suno's actual API

**Expected API Structure:**
```javascript
const sunoResponse = await axios.post('https://api.suno.ai/v1/generate', {
  lyrics: lyrics,
  style: 'hip-hop',
  mood: 'energetic',
  tempo: 'fast',
  duration: 60 // seconds
}, {
  headers: {
    'Authorization': `Bearer ${SUNO_API_KEY}`,
    'Content-Type': 'application/json'
  }
});
```

### 3. Lyria (Future Integration)

**Status:** ⏳ Not Yet Public

**What is Lyria?**
- Google's AI music generation model
- Part of Project Lyria by Google DeepMind
- High-quality music generation

**How to Integrate When Available:**

1. **Wait for Public Release**
   - Lyria is currently not publicly available
   - Monitor Google AI announcements

2. **Add API Key**
   ```bash
   # In gcp.env
   LYRIA_API_KEY=your_lyria_api_key_here
   ```

3. **Update Code**
   - Integration point ready at line ~732 in `server.js`

---

## Customization Options

### Modify Lyrics Style

Edit the prompt in `server.js` (line ~653):

```javascript
const rapPrompt = `You are a talented rap songwriter...

Requirements:
- Write 12-16 lines of rap lyrics
- Modern hip-hop style with rhyme and rhythm
- Energetic, positive, and motivational tone
...
`;
```

**Customization Ideas:**
- Change number of lines (8-24 lines)
- Modify style: "old-school rap", "trap", "boom-bap"
- Change tone: "humorous", "serious", "boastful"
- Add specific themes: "hustle", "success", "grind"

### Modify Analysis Period

Default is 30 days. Change in frontend request:

```javascript
const response = await axios.post(`${API_URL}/rap/generate`, {
  merchantId: 'MERCHANT_001',
  days: 7  // Last 7 days instead of 30
});
```

### Change Voice (Google TTS)

In `server.js` line ~746:

```javascript
voice: { 
  languageCode: 'en-US', 
  name: 'en-US-Neural2-D'  // Change this
}
```

**Available Voices:**
- `en-US-Neural2-D` - Male, deep (current)
- `en-US-Neural2-A` - Male, neutral
- `en-US-Neural2-J` - Male, young
- `en-GB-Neural2-D` - Male, British accent

### Adjust Rap Style (TTS Settings)

```javascript
audioConfig: { 
  audioEncoding: 'MP3',
  pitch: -2.0,      // -20.0 to 20.0 (lower = deeper)
  speakingRate: 1.15 // 0.25 to 4.0 (higher = faster)
}
```

**Recommended Rap Settings:**
- **Fast Rap:** `speakingRate: 1.3-1.5`, `pitch: -3.0`
- **Slow Rap:** `speakingRate: 0.9-1.0`, `pitch: -4.0`
- **High Energy:** `speakingRate: 1.2`, `pitch: -1.0`

---

## Troubleshooting

### "No transactions found" Error

**Problem:** Merchant has no transactions in the specified period.

**Solution:**
- Generate some test transactions first
- Reduce the `days` parameter
- Check database for transaction data

### AI Generation Fails

**Problem:** Gemini AI returns an error.

**Solution:**
- Verify `GOOGLE_PROJECT_ID` is set correctly
- Check credentials file exists
- Ensure Vertex AI API is enabled
- Review `gcp.env` configuration

### No Audio Generated

**Problem:** Lyrics show but no audio player appears.

**Solution:**
- Check Google Cloud TTS is enabled
- Verify credentials have TTS permissions
- Check browser console for errors
- Ensure audio format is supported by browser

### Audio Won't Download

**Problem:** Download button doesn't work.

**Solution:**
- Check browser allows downloads
- Verify blob URL is created correctly
- Try right-click → Save As on audio player

---

## API Rate Limits & Costs

### Gemini AI (Vertex AI)
- **Free Tier:** 60 requests per minute
- **Cost:** $0.00025 per 1,000 characters (input)
- **Typical Rap Generation:** ~$0.0001 per request

### Google Cloud TTS
- **Free Tier:** 1M characters per month
- **Cost:** $4.00 per 1M characters (Neural2 voices)
- **Typical Rap Audio:** ~500 characters = $0.002 per song

### Suno AI (When Available)
- Pricing TBA
- Likely charged per generation
- Estimated: $0.05 - $0.20 per song

---

## Security Best Practices

1. **Never Commit API Keys**
   - Keep `gcp.env` in `.gitignore`
   - Use environment variables
   - Rotate keys regularly

2. **Rate Limiting**
   - Consider adding rate limits per merchant
   - Prevent abuse of API quotas
   - Cache generated raps if needed

3. **Input Validation**
   - Validate merchantId
   - Sanitize user inputs
   - Handle edge cases (0 transactions, etc.)

---

## Future Enhancements

### Planned Features

🔮 **Social Media Sharing**
- Direct share to Facebook, Twitter, Instagram
- Auto-post with business stats
- Hashtag generation

🔮 **Multiple Genres**
- Rock, Pop, Country versions
- Language support (Tagalog rap!)
- Custom beat selection

🔮 **Video Generation**
- Animated lyrics video
- Business stats visualization
- TikTok-ready format

🔮 **Rap Battles**
- Compare with other merchants
- Leaderboard system
- Monthly competitions

🔮 **Voice Cloning**
- Use merchant's own voice
- AI voice training
- Celebrity voice options

---

## Sample Output

### Example Lyrics

```
Yo, listen up, this merchant's on fire
Fifteen transactions, taking sales higher and higher
₱12,450 in the bank, that's the real deal
Average order ₱830, that's how we feel

Friday's the busiest day, cash flow never stops
Six sales in one day, straight to the top
Highest transaction was ₱2,500, breaking the ceiling
This merchant's success, it's got that winning feeling

From Monday to Sunday, the hustle don't quit
Every payment coming through, every single hit
QR codes scanning, customers are loving it
This business is booming, ain't that some real sh... aww yeah!

Keep the grind going, the future's so bright
With stats like these, everything's right
This merchant's a boss, making moves every day
Success is the only word, that's what we say!
```

---

## Support & Contributing

### Need Help?

- Check existing documentation files
- Review server logs for detailed errors
- Test with demo transactions first

### Want to Contribute?

- Add more music provider integrations
- Improve lyrics generation prompts
- Enhance UI/UX
- Add more languages

---

## Changelog

### Version 1.0.0 (Current)
- ✅ Initial release
- ✅ Gemini AI lyrics generation
- ✅ Google TTS audio generation
- ✅ Transaction analysis
- ✅ UI modal with stats
- ✅ Download functionality
- ✅ Suno AI integration ready (pending API)
- ✅ Lyria integration placeholder

---

## License

Part of the AI Payment Soundbox System - MIT License

---

**Made with ❤️ and 🎤 by the AI Payment Team**

*Keep grinding, keep rapping, keep winning!* 🔥

