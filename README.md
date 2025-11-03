# 🏪 AI-Powered Payment Soundbox System

A full-stack payment system featuring QR code payments, AI chatbot assistance, and Text-to-Speech announcements. Built with React.js frontend and Node.js/Express backend.

## ✨ Features

- **Merchant Dashboard**: Generate dynamic QR codes for payments
- **Customer Wallet**: Simulate GCash wallet with balance and transaction history
- **Real-time Communication**: WebSocket integration for instant updates
- **AI Chatbot**: Interactive AI assistant for payment guidance
- **Text-to-Speech**: Audio announcements for successful payments
- **🎤 Rap Song Generator**: Turn transaction history into AI-generated rap songs! (NEW)
- **Mobile-Friendly**: QR code scanning works on mobile devices
- **Secure**: JWT authentication and HTTPS support

## 🚀 Quick Start

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Clone and install dependencies:**
   ```bash
   npm run install-all
   ```

2. **Start the backend server:**
   ```bash
   npm run server
   ```
   The backend will run on `http://localhost:5000`

3. **Start the frontend (in a new terminal):**
   ```bash
   npm run client
   ```
   The frontend will run on `http://localhost:3000`

4. **Access the application:**
   - Open `http://localhost:3000` in your browser
   - For mobile testing, use your computer's IP address (e.g., `http://192.168.1.100:3000`)

## 📱 Mobile QR Code Flow

1. **Merchant generates QR code** with payment amount
2. **Customer scans QR code** using mobile device
3. **Wallet page opens automatically** with payment details
4. **Customer confirms payment** in wallet interface
5. **Payment announced** via Text-to-Speech

## 🛠 Configuration

### Environment Variables

#### Basic Configuration (`.env`)
Create a `.env` file in the root directory:

```env
JWT_SECRET=your-secret-key
PORT=5000
NODE_ENV=development
```

#### Google Cloud Platform Configuration (`.gcp.env`)
For AI features with Vertex AI, create a `gcp.env` file:

```env
# Your Google Cloud Project ID
GOOGLE_PROJECT_ID=your-project-id

# Your Google Cloud API Key (for Vertex AI)
GOOGLE_API_KEY=your-api-key-here

# Optional: Vertex AI Location (default: us-central1)
VERTEX_AI_LOCATION=us-central1
```

**To set up Google Cloud:**
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing project
3. Enable the **Vertex AI API** in your project
4. Go to **APIs & Services** > **Credentials**
5. Click **Create Credentials** > **API Key**
6. Copy your API key and paste it in `gcp.env`
7. Update `GOOGLE_PROJECT_ID` with your project ID

**Note:** If you don't configure Vertex AI, the chatbot will use a fallback simple response system.

### Frontend Configuration

Update `frontend/src/config.js` for different environments:

```javascript
export const API_URL = 'http://your-ip:5000/api';
export const SOCKET_URL = 'http://your-ip:5000';
```

## 🏗 Architecture

```
├── server.js              # Express backend server
├── database.sqlite        # SQLite database
├── frontend/              # React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   │   ├── MerchantDashboard.js
│   │   │   ├── WalletInterface.js
│   │   │   ├── ChatBot.js
│   │   │   └── PaymentAnnouncement.js
│   │   ├── App.js         # Main app component
│   │   └── config.js      # Configuration
│   └── package.json
└── package.json           # Root package.json
```

## 🔧 API Endpoints

- `POST /api/generate-qr` - Generate QR code with payment info
- `GET /api/wallet/:customerId` - Get customer balance
- `GET /api/transactions/:customerId` - Get transaction history
- `POST /api/process-payment` - Process payment transaction
- `POST /api/chat` - AI chatbot endpoint
- `POST /api/rap/generate` - Generate rap song from transaction history (NEW!)

## 🎯 Usage

### For Merchants:
1. Navigate to "Merchant Dashboard"
2. Enter payment amount
3. Click "Generate QR Code"
4. Customer scans QR code
5. Listen for payment confirmation announcement

### For Customers:
1. Navigate to "Customer Wallet"
2. Scan QR code from merchant
3. Review payment details
4. Confirm payment
5. View updated balance and transaction history

## 🤖 AI Chatbot

The AI chatbot is powered by Google Vertex AI (Gemini Pro) and provides intelligent assistance with:
- Balance inquiries
- Payment guidance
- Transaction history
- General payment system help
- Merchant tools and features
- Troubleshooting payment issues

**Configuration:** The chatbot uses **Google Vertex AI** with **Gemini Pro** for advanced AI responses. 

To set up:
1. Enable Vertex AI API in Google Cloud Console
2. Create a service account with "Vertex AI User" role
3. Download the JSON key file as `service-account-key.json`
4. Configure your project ID in `gcp.env`

Without configuration, it falls back to simple rule-based responses.

**Setup Guide:** See `VERTEX_AI_SETUP.md` for detailed instructions.

## 🔊 Text-to-Speech

Payment confirmations are announced using the Web Speech API:
- "Payment successful! [amount] Philippine Pesos has been received"
- Automatic voice selection for best quality
- Configurable speech rate and pitch

## 🎤 Rap Song Generator (NEW!)

Transform your merchant's transaction history into an epic rap song! This fun feature:

### Features:
- **Smart Analytics**: Analyzes last 30 days of transactions
- **AI Lyrics**: Generates custom rap lyrics using Google Gemini AI
- **Real Data**: Incorporates actual sales numbers, busiest days, and transaction stats
- **Audio Output**: Creates downloadable MP3 files via Google Text-to-Speech
- **Beautiful UI**: Full-screen modal with business stats and audio player
- **Suno AI Ready**: Code prepared for Suno AI/Lyria integration when available

### Quick Start:
```bash
# Add sample transactions for testing
node test-rap-feature.js

# Start the server
npm start

# Open Merchant Dashboard and click "🎤 Generate My Rap Song 🔥"
```

### Documentation:
- **Quick Start**: See `RAP_FEATURE_QUICKSTART.md` - 5-minute guide
- **Full Guide**: See `RAP_SONG_FEATURE_GUIDE.md` - Complete documentation
- **Suno Integration**: See `SUNO_AI_INTEGRATION_GUIDE.md` - Music API setup
- **Implementation**: See `RAP_FEATURE_IMPLEMENTATION.md` - Technical details

### Sample Output:
```
Yo, check it out, this merchant's on fire
Fifteen transactions, taking sales higher and higher
₱19,780 in the bank, that's the real deal
Average order ₱1,318, that's how we feel...
```

### Audio Providers:
- ✅ **Google Cloud TTS** (Active) - Rap-style voice settings
- ⏳ **Suno AI** (Ready for integration) - Full music generation
- ⏳ **Lyria** (Future) - Google's music model

## 🔒 Security Features

- JWT token authentication
- Input validation
- SQL injection protection
- CORS configuration
- Secure WebSocket connections

## 🐛 Troubleshooting

### Common Issues:

1. **QR Code not working on mobile:**
   - Ensure both devices are on the same WiFi network
   - Use computer's IP address instead of localhost
   - Check firewall settings

2. **Payment processing fails:**
   - Verify customer has sufficient balance
   - Check transaction status in database
   - Restart both frontend and backend servers

3. **No audio announcement:**
   - Check browser permissions for audio
   - Ensure Web Speech API is supported
   - Try different browsers

## 📊 Database Schema

```sql
-- Merchants table
CREATE TABLE merchants (
  id INTEGER PRIMARY KEY,
  merchantId TEXT UNIQUE,
  name TEXT,
  email TEXT,
  password TEXT,
  createdAt DATETIME
);

-- Customers table  
CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  customerId TEXT UNIQUE,
  name TEXT,
  email TEXT,
  password TEXT,
  balance REAL DEFAULT 10000,
  createdAt DATETIME
);

-- Transactions table
CREATE TABLE transactions (
  id INTEGER PRIMARY KEY,
  transactionId TEXT UNIQUE,
  merchantId TEXT,
  customerId TEXT,
  amount REAL,
  status TEXT DEFAULT 'pending',
  timestamp DATETIME,
  createdAt DATETIME
);
```

## 🚀 Deployment

### Production Setup:

1. **Build frontend:**
   ```bash
   npm run build
   ```

2. **Set environment variables:**
   ```env
   NODE_ENV=production
   JWT_SECRET=your-production-secret
   PORT=5000
   ```

3. **Start production server:**
   ```bash
   npm start
   ```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

For issues and questions:
- Check the troubleshooting section
- Review the API documentation
- Test with the provided demo data
- Ensure all dependencies are installed

---

**Happy Coding! 🎉**
