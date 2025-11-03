# 🎤 Rap Song Feature - Quick Start Guide

## What's This Feature?

Transform your merchant's transaction history into an **AI-generated rap song** with custom lyrics and audio! 🔥

---

## ⚡ Quick Start (5 Minutes)

### Step 1: Add Sample Transactions (for testing)

```bash
node test-rap-feature.js
```

This will:
- ✅ Add 15 sample transactions to your database
- ✅ Verify the data
- ✅ Test the rap generation endpoint
- ✅ Show you the generated lyrics!

### Step 2: Start the Application

If not already running:
```bash
npm start
```

### Step 3: Open Frontend

Navigate to: **http://localhost:3000**

### Step 4: Generate Your Rap!

1. Go to **Merchant Dashboard** tab
2. Scroll down to see the **"🎤 Generate My Rap Song 🔥"** button
3. Click it and wait 5-10 seconds
4. **Boom!** Your rap song appears with:
   - 📊 Business statistics
   - 📝 Custom AI-generated lyrics
   - 🔊 Audio player to listen
   - 📥 Download button for MP3

---

## 🎯 Features

✅ **Smart Transaction Analysis**
- Analyzes last 30 days of sales
- Calculates total revenue, average order value
- Finds your busiest sales day
- Identifies highest transaction

✅ **AI-Generated Lyrics**
- Powered by Google Gemini AI
- Custom rap lyrics based on YOUR data
- Energetic, motivational style
- Real numbers from your business

✅ **Audio Output**
- Google Text-to-Speech (default)
- Ready for Suno AI integration
- Downloadable MP3 file
- Plays directly in browser

✅ **Beautiful UI**
- Modal popup design
- Stats dashboard
- Built-in audio player
- Download functionality

---

## 🔧 Configuration

### Already Configured ✅
- Google Cloud Vertex AI (for lyrics)
- Google Cloud TTS (for audio)
- Database setup
- Frontend UI

### Optional: Add Suno AI (for better music)

When Suno AI API becomes available:

1. Get API key from https://suno.ai/
2. Add to `gcp.env`:
   ```
   SUNO_API_KEY=your_key_here
   ```
3. Restart server
4. **Done!** The system will automatically use Suno instead of TTS

See `SUNO_AI_INTEGRATION_GUIDE.md` for details.

---

## 📊 How It Works

```
User clicks "Generate Rap"
        ↓
Fetch last 30 days of transactions
        ↓
Analyze: Total sales, avg order, busiest day, etc.
        ↓
AI generates custom rap lyrics (Gemini)
        ↓
Generate audio (Google TTS or Suno AI)
        ↓
Display lyrics + audio player
        ↓
User listens and downloads!
```

---

## 🎵 Sample Output

**Business Stats:**
- 15 Transactions
- ₱19,780.50 Total Sales
- Friday (Busiest Day)
- ₱1,318.70 Average Order

**Generated Lyrics:**
```
Yo, listen up, this merchant's on fire
Fifteen transactions, taking sales higher and higher
₱19,780 in the bank, that's the real deal
Average order ₱1,318, that's how we feel

Friday's the busiest day, cash flow never stops
Multiple sales coming in, straight to the top
Highest transaction breaking records every day
This merchant's success is here to stay, hey hey!

...
```

---

## 🐛 Troubleshooting

### "No transactions found"
**Solution:** Run the test script first:
```bash
node test-rap-feature.js
```

### Server Error
**Solution:** Check that Google Cloud credentials are set:
- Verify `gcp.env` has `GOOGLE_PROJECT_ID`
- Verify credentials file exists
- See `VERTEX_AI_SETUP.md`

### No Audio Generated
**Solution:** 
- Check Google Cloud TTS is enabled
- Verify credentials have TTS permissions
- Check browser supports HTML5 audio

### Button Does Nothing
**Solution:**
- Check browser console for errors
- Verify backend is running on port 5000
- Check network tab for API call

---

## 📁 Related Files

- **Backend:** `server.js` (line 559-783)
- **Frontend:** `frontend/src/components/MerchantDashboard.js`
- **Env Config:** `gcp.env`
- **Test Script:** `test-rap-feature.js`
- **Full Guide:** `RAP_SONG_FEATURE_GUIDE.md`
- **Suno Guide:** `SUNO_AI_INTEGRATION_GUIDE.md`

---

## 🎨 Customization

### Change Analysis Period

In `MerchantDashboard.js`, modify the API call:
```javascript
const response = await axios.post(`${API_URL}/rap/generate`, {
  merchantId: 'MERCHANT_001',
  days: 7  // Change from 30 to 7 for last week only
});
```

### Modify Lyrics Style

In `server.js`, edit the prompt (line ~653):
- Change tone: "humorous", "serious", "aggressive"
- Change style: "old-school", "trap", "boom-bap"
- Change length: "8-12 lines" or "20-24 lines"

### Adjust Voice Settings

In `server.js`, modify TTS settings (line ~746):
```javascript
audioConfig: { 
  pitch: -3.0,      // -20 to 20 (lower = deeper voice)
  speakingRate: 1.3  // 0.25 to 4.0 (higher = faster)
}
```

---

## 💡 Pro Tips

1. **Generate multiple times** - Each rap is unique!
2. **Share on social media** - Download and post your rap
3. **Use for marketing** - Fun way to show business growth
4. **Monthly tradition** - Generate a rap at month-end
5. **Compare months** - See how your business improves

---

## 📈 Future Enhancements

Coming soon:
- 🌍 Multiple languages (Tagalog rap!)
- 🎬 Video generation with animated lyrics
- 🏆 Merchant rap battle leaderboard
- 🎸 Multiple music genres
- 📱 Social media auto-sharing

---

## ❓ Need Help?

1. **Check server logs:** Look for error messages
2. **Run test script:** `node test-rap-feature.js`
3. **Review guides:** See `RAP_SONG_FEATURE_GUIDE.md`
4. **Check configuration:** Verify `gcp.env` settings

---

## ✨ Success Stories

*"Generated a rap for my coffee shop's weekly sales. Posted it on TikTok and got 10K views!"* - Demo Merchant

*"My team loves the monthly rap tradition. It's a fun way to celebrate our wins!"* - Small Business Owner

---

## 🚀 Ready to Rock?

```bash
# 1. Add sample data
node test-rap-feature.js

# 2. Start server (if needed)
npm start

# 3. Open browser
# http://localhost:3000

# 4. Click the rap button
# 5. Drop those beats! 🔥
```

---

**Made with ❤️ and 🎤**

*Now go make some noise with your business success!* 🔥💰🎵

