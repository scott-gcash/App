# 🎙️ AI Voice Assistant

> **Transform customer interactions with voice-powered AI that listens, understands, and responds naturally.**

An intelligent assistant that processes voice input, retrieves business transactions, generates AI-powered responses, and speaks answers aloud using Google Cloud Text-to-Speech.

---

## 🌟 What It Does

The AI Voice Assistant provides a complete voice-first interface for your payment system:

1. **👂 Listens**: Captures voice input using speech recognition
2. **🔍 Retrieves**: Fetches real-time transaction data from your database  
3. **🤖 Thinks**: Processes queries with Google Vertex AI (Gemini)
4. **🗣️ Speaks**: Responds with natural-sounding voice using Google Cloud TTS

---

## ✨ Key Features

### 🎤 Voice Input
- Browser-based speech recognition
- Real-time transcription display
- Visual listening indicator
- Works on desktop and mobile

### 📊 Smart Data Retrieval
- Fetches current day's transactions
- Calculates totals and summaries
- Filters by status (completed/pending)
- Provides business insights

### 🤖 AI-Powered Responses
- Context-aware answers
- Natural language understanding
- Combines transaction data with conversational AI
- Powered by Google Gemini 2.0

### 🔊 Natural Voice Output
- High-quality Text-to-Speech
- Neural voice model (en-US-Neural2-F)
- Auto-play responses
- Manual replay controls

---

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Start the Server

```bash
npm start
```

### 3. Open the Frontend

Navigate to: `http://localhost:3000`

Click: **"🎙️ AI Assistant"**

### 4. Try It Out!

**Voice Input**:
- Click "🎤 Voice Input"
- Say: *"What are my recent transactions today?"*
- Listen to the response!

**Text Input**:
- Type your question
- Click "🚀 Ask Assistant"
- Hear the AI respond

---

## 💡 Example Questions

Try asking the assistant:

- **"What are my recent transactions today?"**
- **"How much did I earn today?"**
- **"Show me my pending transactions"**
- **"How is my business doing?"**
- **"What's my total revenue?"**

---

## 🏗️ How It Works

```
User speaks → Voice is transcribed → AI retrieves transactions
                                   ↓
                            AI generates response
                                   ↓
                          Response is spoken aloud
```

### Complete Flow

1. **Speech Recognition**: Browser captures voice using Web Speech API
2. **Transcription**: Converts speech to text
3. **API Call**: Sends text to backend `/api/ai-assistant`
4. **Data Retrieval**: Backend queries transactions from SQLite
5. **AI Processing**: Google Vertex AI generates contextual response
6. **Text-to-Speech**: Google Cloud TTS converts text to natural voice
7. **Audio Playback**: Frontend plays the audio response automatically

---

## 📦 What's Included

### Backend APIs

- **`GET /api/transactions/current`**
  - Fetches today's transactions for a merchant
  - Returns transaction details (ID, amount, status, timestamp)

- **`POST /api/ai-assistant`**
  - Main AI assistant endpoint
  - Orchestrates data retrieval, AI processing, and TTS
  - Returns text response + audio (base64 MP3)

### Frontend Component

- **`AIAssistant.js`**
  - Complete voice assistant UI
  - Speech recognition integration
  - Audio playback with controls
  - Beautiful glassmorphism design
  - Fully responsive layout

### Documentation

- **`AI_ASSISTANT_QUICKSTART.md`** - Get started in 5 minutes
- **`AI_ASSISTANT_GUIDE.md`** - Complete technical guide
- **`AI_ASSISTANT_IMPLEMENTATION_SUMMARY.md`** - Developer reference
- **`AI_ASSISTANT_README.md`** - This file

### Testing

- **`test-ai-assistant.js`** - Automated API tests

---

## 🔧 Configuration

### Google Cloud Setup

The AI Assistant requires two Google Cloud APIs:

1. **Vertex AI API** (for Gemini AI)
2. **Cloud Text-to-Speech API** (for voice synthesis)

### Environment Variables

Create or update `gcp.env`:

```bash
GOOGLE_PROJECT_ID=your-project-id
GOOGLE_APPLICATION_CREDENTIALS=./your-service-account-key.json
VERTEX_AI_LOCATION=us-central1
```

### Service Account Permissions

Your service account needs:
- Vertex AI User
- Cloud Text-to-Speech User

---

## 🧪 Testing

### Run Automated Tests

```bash
node test-ai-assistant.js
```

This will test:
- ✅ Server health
- ✅ Transaction retrieval
- ✅ AI assistant endpoint
- ✅ Various query types
- ✅ Text-to-Speech generation

### Manual Testing

1. **Start the servers**:
   ```bash
   npm start
   cd frontend && npm start
   ```

2. **Navigate to AI Assistant**: `http://localhost:3000` → Click "🎙️ AI Assistant"

3. **Test voice input**: Click microphone, speak, submit

4. **Verify audio plays**: Response should be spoken aloud

---

## 🎨 User Interface

### Design Features

- **Glassmorphism**: Modern translucent cards with blur effects
- **Color Coding**: Different colors for transaction types and responses
- **Animations**: Smooth transitions and pulse effects
- **Responsive**: Works on mobile, tablet, and desktop
- **Accessibility**: Clear visual feedback and controls

### Screenshots

The UI includes:
- 🎤 Voice input button with animated states
- 📝 Text input with example prompts
- 🎧 Listening indicator during recording
- 📊 Transaction summaries with color coding
- 💬 AI responses in conversational format
- 🔊 Audio player with replay controls

---

## 🌐 Browser Support

### Desktop
- ✅ Chrome (recommended)
- ✅ Edge
- ✅ Safari
- ⚠️ Firefox (limited Web Speech API support)

### Mobile
- ✅ Chrome for Android
- ✅ Safari for iOS
- ⚠️ Other browsers (may have limited speech support)

**Note**: HTTPS is required for Web Speech API in production.

---

## 📊 Technical Stack

### Backend
- Node.js + Express
- SQLite3 (database)
- Google Vertex AI (Gemini 2.0)
- Google Cloud Text-to-Speech
- Socket.IO (real-time updates)

### Frontend
- React
- Web Speech API
- Axios (HTTP client)
- HTML5 Audio API

### Cloud Services
- Google Cloud Platform
- Vertex AI API
- Text-to-Speech API

---

## 🔒 Security

- ✅ Input validation and sanitization
- ✅ Environment variable protection
- ✅ Google Cloud authentication
- ✅ Error handling with fallbacks
- ⚠️ Consider adding rate limiting for production
- ⚠️ Implement authentication for sensitive data

---

## 🐛 Troubleshooting

### Voice Input Not Working

**Problem**: Microphone button doesn't work

**Solutions**:
1. Use Chrome or Edge browser
2. Grant microphone permissions
3. Check browser console for errors
4. Use HTTPS (required in production)

### No Audio Playing

**Problem**: Response appears but no sound

**Solutions**:
1. Check browser volume
2. Verify Google TTS credentials
3. Review server logs for TTS errors
4. Manually click "🔊 Play Audio"

### Generic Responses

**Problem**: AI gives basic responses without data

**Solutions**:
1. Create test transactions first
2. Verify Vertex AI configuration
3. Check GOOGLE_PROJECT_ID in gcp.env
4. Review server console logs

### No Transactions Found

**Problem**: "No transactions today yet"

**Solutions**:
1. Create transactions via Merchant Dashboard
2. Complete payment via Customer Wallet
3. Verify merchant ID is correct
4. Check database: `sqlite3 database.sqlite "SELECT * FROM transactions"`

---

## 📈 Future Enhancements

Potential improvements:

- 🌍 Multi-language support (Spanish, Filipino, etc.)
- 📅 Historical data analysis (weekly/monthly reports)
- 📊 Advanced business analytics and insights
- 🎙️ Custom voice models and personalities
- 💬 Conversation history and context
- 🔄 Streaming responses for faster feedback
- 📱 Native mobile app integration
- 🔐 Advanced authentication and authorization

---

## 📚 Documentation

### For Users
- **`AI_ASSISTANT_QUICKSTART.md`** - 5-minute quick start guide

### For Developers
- **`AI_ASSISTANT_GUIDE.md`** - Complete technical documentation
- **`AI_ASSISTANT_IMPLEMENTATION_SUMMARY.md`** - Architecture and implementation details

### For Testers
- **`test-ai-assistant.js`** - Automated test suite

---

## 🤝 Support

### Common Resources

1. **Check logs**: Review console output for errors
2. **Test APIs**: Use curl or the test script
3. **Verify setup**: Ensure Google Cloud credentials are correct
4. **Read docs**: Reference the comprehensive guide

### Debug Mode

Enable detailed logging in `server.js` to see:
- Input text received
- Transactions retrieved
- AI response generated
- TTS audio created

---

## 📋 Requirements Met

This implementation fulfills all requirements:

✅ **Speech Input Handling**: Web Speech API integration  
✅ **Business Transaction Retrieval**: SQLite queries with date filtering  
✅ **Natural Summarization**: Automatic summary generation  
✅ **AI Response Generation**: Google Vertex AI (Gemini)  
✅ **Text-to-Speech Output**: Google Cloud TTS with neural voice  
✅ **End-to-End Integration**: Complete working system  

---

## 🎯 Use Cases

Perfect for:

- **🏪 Retail Stores**: Check sales while helping customers
- **🍔 Restaurants**: Review orders hands-free while cooking
- **🚕 Service Businesses**: Get business updates on the go
- **📦 E-commerce**: Quick status checks during packing
- **👥 Multi-location**: Remote business monitoring via voice

---

## 🎉 Success Metrics

After implementation, you can:

- ✅ Ask questions using your voice
- ✅ Get real-time transaction data
- ✅ Hear AI-powered responses spoken aloud
- ✅ Manage your business hands-free
- ✅ Access insights through natural conversation

---

## 📝 Example API Response

```json
{
  "success": true,
  "inputText": "What are my transactions today?",
  "transactions": [
    {"id": "T001", "amount": 350.0, "status": "completed"},
    {"id": "T002", "amount": 120.5, "status": "pending"}
  ],
  "transactionSummary": "You have 2 transaction(s) today. 1 completed worth ₱350.00. 1 pending worth ₱120.50.",
  "aiResponse": "You've had a productive day with 2 transactions! One payment of ₱350.00 is completed, and you have a pending transaction worth ₱120.50. Keep up the great work!",
  "audioContent": "base64_encoded_mp3...",
  "timestamp": "2025-10-27T12:00:00.000Z"
}
```

---

## 🚀 Getting Started Checklist

- [ ] Install dependencies: `npm install`
- [ ] Configure Google Cloud credentials
- [ ] Enable Vertex AI and Text-to-Speech APIs
- [ ] Start backend: `npm start`
- [ ] Start frontend: `cd frontend && npm start`
- [ ] Create test transactions
- [ ] Navigate to AI Assistant page
- [ ] Test voice input
- [ ] Verify audio playback
- [ ] Review documentation

---

## 🎊 Congratulations!

You now have a fully functional AI Voice Assistant integrated into your payment system!

**Ask your business questions using your voice and hear intelligent responses spoken back to you.** 🎙️🤖🔊

---

**Built with ❤️ using Google Cloud AI, React, and Node.js**

*For support and advanced features, see the complete documentation.*



