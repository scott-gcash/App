# 🎙️ AI Voice Assistant - Complete Guide

## Overview

The AI Voice Assistant is an intelligent assistant that listens to customer queries, processes them using Google Cloud AI (Vertex AI with Gemini), retrieves real-time business transaction data, and responds with both text and natural speech using Google Cloud Text-to-Speech.

---

## ✨ Features

### 1. **Speech Input Handling** 🎤
- Uses Web Speech API for voice recognition
- Converts spoken words to text transcripts
- Supports natural language queries
- Real-time transcription display

### 2. **Business Transaction Retrieval** 📊
- Fetches current day's transactions from the database
- Retrieves transaction details including:
  - Transaction IDs
  - Amounts
  - Status (completed/pending)
  - Timestamps
- Provides intelligent summaries of business performance

### 3. **AI Response Generation** 🤖
- Powered by Google Vertex AI (Gemini 2.0 Flash)
- Context-aware responses combining:
  - Customer questions
  - Real-time transaction data
  - Business insights
- Fallback responses when AI is unavailable

### 4. **Text-to-Speech Output** 🔊
- Google Cloud Text-to-Speech API integration
- Natural-sounding voice responses
- Neural voice model (en-US-Neural2-F)
- Automatic audio playback
- Built-in audio player controls

---

## 🏗️ Architecture

### Backend Flow

```
Customer Query → Speech-to-Text (Browser)
                ↓
          AI Assistant API (/api/ai-assistant)
                ↓
    1. Retrieve Today's Transactions (SQLite)
                ↓
    2. Generate Transaction Summary
                ↓
    3. Process with Vertex AI (Gemini)
                ↓
    4. Convert to Speech (Google TTS)
                ↓
    5. Return JSON Response with Audio
```

### API Endpoints

#### **POST /api/ai-assistant**
Main endpoint that orchestrates the entire AI assistant flow.

**Request:**
```json
{
  "inputText": "What are my recent transactions today?",
  "merchantId": "MERCHANT_001"
}
```

**Response:**
```json
{
  "success": true,
  "inputText": "What are my recent transactions today?",
  "transactions": [
    {
      "id": "T001",
      "amount": 350.0,
      "status": "completed",
      "timestamp": "2025-10-27T10:30:00Z"
    },
    {
      "id": "T002",
      "amount": 120.5,
      "status": "pending",
      "timestamp": "2025-10-27T11:45:00Z"
    }
  ],
  "transactionSummary": "You have 2 transaction(s) today. 1 completed worth ₱350.00. 1 pending worth ₱120.50.",
  "aiResponse": "Great news! You've had 2 transactions today with one completed payment of ₱350.00 and another pending for ₱120.50. Your business is active!",
  "audioContent": "base64_encoded_mp3_data...",
  "timestamp": "2025-10-27T12:00:00Z"
}
```

#### **GET /api/transactions/current**
Retrieves current day's transactions for a merchant.

**Query Parameters:**
- `merchantId` (optional, default: "MERCHANT_001")

**Response:**
```json
[
  {
    "id": "T001",
    "amount": 350.0,
    "status": "completed",
    "timestamp": "2025-10-27T10:30:00Z"
  }
]
```

---

## 🚀 Usage Guide

### For Merchants

1. **Navigate to AI Assistant**
   - Click the "🎙️ AI Assistant" button in the navigation bar

2. **Ask Questions Using Voice**
   - Click "🎤 Voice Input" button
   - Speak your question clearly
   - The system will transcribe your speech
   - Click "🚀 Ask Assistant" to process

3. **Ask Questions Using Text**
   - Type your question in the text area
   - Click "🚀 Ask Assistant"

4. **Listen to Responses**
   - Audio plays automatically
   - Use the built-in audio player to replay
   - Click "🔊 Play Audio" button to replay anytime

### Example Questions

- **"What are my recent transactions today?"**
  - Returns all transactions from today with summary

- **"How much did I earn today?"**
  - Calculates total completed transaction amounts

- **"Show me my pending transactions"**
  - Filters and displays pending transactions

- **"How is my business doing?"**
  - Provides AI-powered business insights

---

## 💻 Technical Implementation

### Backend (Node.js/Express)

**Dependencies:**
```json
{
  "@google-cloud/text-to-speech": "^5.0.0",
  "@google-cloud/vertexai": "^1.10.0"
}
```

**Key Implementation (server.js):**

```javascript
const textToSpeech = require('@google-cloud/text-to-speech');
const { VertexAI } = require('@google-cloud/vertexai');

// AI Assistant endpoint
app.post('/api/ai-assistant', async (req, res) => {
  // 1. Get transactions
  const transactions = await getTransactions(merchantId, today);
  
  // 2. Generate summary
  const summary = generateSummary(transactions);
  
  // 3. AI Response
  const aiResponse = await generateAIResponse(inputText, summary);
  
  // 4. Text-to-Speech
  const ttsClient = new textToSpeech.TextToSpeechClient();
  const [audio] = await ttsClient.synthesizeSpeech({
    input: { text: aiResponse },
    voice: { languageCode: 'en-US', name: 'en-US-Neural2-F' },
    audioConfig: { audioEncoding: 'MP3' }
  });
  
  // 5. Return everything
  res.json({
    transactions,
    transactionSummary: summary,
    aiResponse,
    audioContent: audio.audioContent.toString('base64')
  });
});
```

### Frontend (React)

**Component: AIAssistant.js**

**Key Features:**
- Web Speech API integration
- Real-time voice transcription
- Axios HTTP client for API calls
- Base64 to Blob conversion for audio
- Auto-play audio responses
- Responsive UI with glassmorphism design

**Example Usage:**

```javascript
// Voice input handling
const startListening = () => {
  const recognition = new SpeechRecognition();
  recognition.start();
  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    setInputText(transcript);
  };
};

// Submit to AI Assistant
const handleSubmit = async () => {
  const result = await axios.post('/api/ai-assistant', {
    inputText,
    merchantId: 'MERCHANT_001'
  });
  
  // Play audio response
  const audioBlob = base64ToBlob(result.data.audioContent);
  const audioUrl = URL.createObjectURL(audioBlob);
  audioRef.current.src = audioUrl;
  audioRef.current.play();
};
```

---

## 🔧 Configuration

### Google Cloud Setup

**1. Enable APIs:**
- Cloud Text-to-Speech API
- Vertex AI API

**2. Service Account:**
Create a service account with these roles:
- Cloud Text-to-Speech User
- Vertex AI User

**3. Environment Variables (gcp.env):**
```bash
GOOGLE_PROJECT_ID=your-project-id
GOOGLE_APPLICATION_CREDENTIALS=./service-account-key.json
VERTEX_AI_LOCATION=us-central1
```

**4. Voice Configuration:**
The assistant uses:
- Language: `en-US`
- Voice: `en-US-Neural2-F` (Female Neural voice)
- Audio Format: `MP3`
- Speaking Rate: `1.0`
- Pitch: `0`

You can customize these in `server.js`:

```javascript
voice: { 
  languageCode: 'en-US',  // Change language
  name: 'en-US-Neural2-F', // Change voice
  ssmlGender: 'NEUTRAL'
},
audioConfig: { 
  audioEncoding: 'MP3',
  pitch: 0,              // -20.0 to 20.0
  speakingRate: 1.0      // 0.25 to 4.0
}
```

---

## 🎨 UI Features

### Voice Assistant Interface

- **Glassmorphism Design**: Modern translucent card with blur effects
- **Voice Input Button**: Animated microphone button with pulse effect
- **Listening Indicator**: Real-time feedback when recording
- **Response Cards**: Color-coded sections for:
  - Transaction Summary (Green)
  - AI Response (Blue)
  - Transaction Details (Yellow)
- **Audio Player**: Built-in controls for replaying responses
- **Example Prompts**: Quick-access buttons for common queries

### Responsive Design

All components are fully responsive and work on:
- Desktop browsers
- Tablets
- Mobile devices (with browser speech API support)

---

## 🧪 Testing

### Manual Testing

1. **Voice Input Test:**
   ```
   Click "🎤 Voice Input"
   Say: "What are my transactions today?"
   Verify transcription appears
   Click "🚀 Ask Assistant"
   ```

2. **Text Input Test:**
   ```
   Type: "How much did I earn today?"
   Click "🚀 Ask Assistant"
   Verify response appears
   ```

3. **Audio Output Test:**
   ```
   Submit any query
   Wait for response
   Verify audio auto-plays
   Click "🔊 Play Audio" to replay
   ```

### API Testing with cURL

```bash
# Test AI Assistant endpoint
curl -X POST http://localhost:5000/api/ai-assistant \
  -H "Content-Type: application/json" \
  -d '{
    "inputText": "What are my recent transactions?",
    "merchantId": "MERCHANT_001"
  }'

# Test transactions endpoint
curl http://localhost:5000/api/transactions/current?merchantId=MERCHANT_001
```

---

## 🐛 Troubleshooting

### Common Issues

**1. Voice input not working:**
- Check browser compatibility (Chrome, Edge recommended)
- Grant microphone permissions
- Use HTTPS (required for Web Speech API in production)

**2. TTS not generating audio:**
- Verify Google Cloud credentials
- Check Text-to-Speech API is enabled
- Ensure service account has correct permissions
- Check logs for TTS errors

**3. AI responses are generic:**
- Verify Vertex AI is configured
- Check `GOOGLE_PROJECT_ID` in gcp.env
- Ensure Gemini model is available in your region
- Review console logs for AI errors

**4. No transactions returned:**
- Create test transactions first
- Check merchant ID matches
- Verify date range (only today's transactions)

### Debug Mode

Enable detailed logging in `server.js`:

```javascript
console.log('AI Assistant processing:', inputText);
console.log('Found transactions:', transactions.length);
console.log('AI response:', aiResponse);
console.log('TTS audio size:', audioContent.length);
```

---

## 📊 Database Schema

### Transactions Table

```sql
CREATE TABLE transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  transactionId TEXT UNIQUE,
  merchantId TEXT,
  customerId TEXT,
  amount REAL,
  status TEXT DEFAULT 'pending',  -- 'pending' or 'completed'
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

## 🔒 Security Considerations

1. **API Keys**: Store credentials securely in `.env` files
2. **Input Validation**: All user inputs are sanitized
3. **Rate Limiting**: Consider implementing rate limits for API calls
4. **CORS**: Configure appropriate CORS settings for production
5. **Authentication**: Add JWT authentication for merchant-specific data

---

## 🚀 Deployment

### Production Checklist

- [ ] Enable HTTPS (required for Web Speech API)
- [ ] Set up environment variables
- [ ] Configure Google Cloud credentials
- [ ] Enable required Google Cloud APIs
- [ ] Test voice input on production domain
- [ ] Configure CORS for your domain
- [ ] Set up monitoring and logging
- [ ] Implement rate limiting
- [ ] Add authentication/authorization

### Environment Variables

```bash
# Production .env
NODE_ENV=production
PORT=5000
JWT_SECRET=your-production-secret

# Google Cloud
GOOGLE_PROJECT_ID=your-project-id
GOOGLE_APPLICATION_CREDENTIALS=/path/to/credentials.json
VERTEX_AI_LOCATION=us-central1
```

---

## 📈 Future Enhancements

### Planned Features

1. **Multi-language Support**
   - Add support for multiple languages
   - Dynamic voice selection based on locale

2. **Speech-to-Text Integration**
   - Replace Web Speech API with Google Cloud Speech-to-Text
   - Better accuracy and language support

3. **Conversation History**
   - Store conversation history
   - Context-aware follow-up questions

4. **Advanced Analytics**
   - Weekly/monthly transaction summaries
   - Business growth insights
   - Predictive analytics

5. **Custom Voice Training**
   - Train custom voice models
   - Brand-specific voice personalities

6. **Real-time Streaming**
   - Stream AI responses as they're generated
   - Progressive audio playback

---

## 📚 Resources

### Documentation

- [Google Cloud Text-to-Speech](https://cloud.google.com/text-to-speech/docs)
- [Google Vertex AI](https://cloud.google.com/vertex-ai/docs)
- [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API)
- [React Hooks](https://react.dev/reference/react)

### API References

- [Text-to-Speech API Reference](https://cloud.google.com/text-to-speech/docs/reference/rest)
- [Vertex AI API Reference](https://cloud.google.com/vertex-ai/docs/reference)

---

## 🤝 Support

For issues or questions:
1. Check the troubleshooting section
2. Review console logs for errors
3. Verify Google Cloud setup
4. Test with example queries

---

## 📝 License

This AI Assistant is part of the AI Payment Soundbox System.

---

**Built with ❤️ using Google Cloud AI, React, and Node.js**


