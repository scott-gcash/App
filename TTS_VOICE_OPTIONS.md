# 🔊 Google Cloud TTS - Voice Options

## ✅ Error Fixed!

**Issue**: `Gender neutral voices are not supported`

**Cause**: We were specifying a female voice (`en-US-Neural2-F`) but incorrectly setting `ssmlGender: 'NEUTRAL'`

**Fix**: Removed the `ssmlGender` parameter since it's not needed when using a specific voice name.

---

## 🎙️ Available Voice Options

### Current Configuration (Female Neural Voice)

```javascript
voice: { 
  languageCode: 'en-US', 
  name: 'en-US-Neural2-F'
}
```

### Other Popular English Voices

#### **Female Voices** (Natural, Professional)
```javascript
// Option 1: Neural2-F (Current - Warm, friendly)
name: 'en-US-Neural2-F'

// Option 2: Neural2-A (Clear, articulate)
name: 'en-US-Neural2-A'

// Option 3: Neural2-C (Soft, gentle)
name: 'en-US-Neural2-C'

// Option 4: Neural2-E (Energetic, upbeat)
name: 'en-US-Neural2-E'

// Option 5: Neural2-G (Professional, mature)
name: 'en-US-Neural2-G'
```

#### **Male Voices** (Deep, Authoritative)
```javascript
// Option 1: Neural2-D (Deep, confident)
name: 'en-US-Neural2-D'

// Option 2: Neural2-I (Friendly, approachable)
name: 'en-US-Neural2-I'

// Option 3: Neural2-J (Professional, clear)
name: 'en-US-Neural2-J'

// Option 4: Standard-B (Classic male)
name: 'en-US-Standard-B'

// Option 5: Wavenet-D (High quality male)
name: 'en-US-Wavenet-D'
```

---

## 🌍 Other Languages

### Spanish (Latin American)
```javascript
voice: { 
  languageCode: 'es-US', 
  name: 'es-US-Neural2-A'  // Female
}
```

### Filipino (Tagalog)
```javascript
voice: { 
  languageCode: 'fil-PH', 
  name: 'fil-PH-Standard-A'  // Female
}
```

### British English
```javascript
voice: { 
  languageCode: 'en-GB', 
  name: 'en-GB-Neural2-B'  // Male
}
```

---

## 🎛️ How to Change Voice

Edit `server.js` around line 428-432:

```javascript
const [response] = await ttsClient.synthesizeSpeech({
  input: { text: aiResponse },
  voice: { 
    languageCode: 'en-US',     // Change language here
    name: 'en-US-Neural2-F'    // Change voice here
  },
  audioConfig: { 
    audioEncoding: 'MP3',
    pitch: 0,                   // -20.0 to 20.0
    speakingRate: 1.0          // 0.25 to 4.0
  },
});
```

### Voice Quality Levels

1. **Neural2** (Best) - Most natural, human-like
2. **Wavenet** (Good) - High quality, smooth
3. **Standard** (Basic) - Clear but less natural

---

## 🎚️ Audio Customization

### Pitch Adjustment
```javascript
pitch: 0      // Default
pitch: -5     // Slightly lower pitch
pitch: 5      // Slightly higher pitch
pitch: -20    // Very deep voice
pitch: 20     // Very high voice
```

### Speed Adjustment
```javascript
speakingRate: 1.0    // Normal speed (default)
speakingRate: 0.75   // Slower (good for clarity)
speakingRate: 1.25   // Faster (more energetic)
speakingRate: 0.5    // Very slow
speakingRate: 2.0    // Very fast
```

---

## 🧪 Test Different Voices

After changing the voice in `server.js`, restart the server:

```bash
# Stop the server (Ctrl+C)
# Restart it
npm start
```

Then test in the AI Assistant:
1. Ask any question
2. Listen to the new voice!

---

## 💡 Recommendations by Use Case

### For Business/Professional
- **Female**: `en-US-Neural2-A` (Clear, professional)
- **Male**: `en-US-Neural2-J` (Authoritative, clear)

### For Friendly/Conversational
- **Female**: `en-US-Neural2-F` (Current - Warm, friendly)
- **Male**: `en-US-Neural2-I` (Approachable, friendly)

### For Customer Service
- **Female**: `en-US-Neural2-C` (Soft, gentle)
- **Male**: `en-US-Neural2-D` (Deep, reassuring)

### For High Energy/Excitement
- **Female**: `en-US-Neural2-E` (Energetic)
- **Male**: `en-US-Wavenet-A` (Dynamic)

---

## 🔧 Current Configuration

Your AI Assistant is now using:
- ✅ **Voice**: en-US-Neural2-F (Female, Natural, Friendly)
- ✅ **Language**: English (US)
- ✅ **Format**: MP3
- ✅ **Pitch**: 0 (Normal)
- ✅ **Speed**: 1.0 (Normal)

**The TTS error is fixed and ready to use!** 🎉

---

## 📚 More Information

Full voice catalog: https://cloud.google.com/text-to-speech/docs/voices

Try different voices to find the perfect one for your brand! 🎙️



