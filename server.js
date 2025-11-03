const express = require('express');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
const qrcode = require('qrcode');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const sqlite3 = require('sqlite3').verbose();
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');
const axios = require('axios');
const { VertexAI } = require('@google-cloud/vertexai');
const textToSpeech = require('@google-cloud/text-to-speech');
const util = require('util');
require('dotenv').config();

// Load GCP-specific environment variables BEFORE requiring config
require('dotenv').config({ path: './gcp.env' });

// Now require config to get the updated environment variables
const config = require('./config');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'frontend/build')));

// Database setup
const db = new sqlite3.Database('./database.sqlite');

// Initialize database tables
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS merchants (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    merchantId TEXT UNIQUE,
    name TEXT,
    email TEXT,
    password TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customerId TEXT UNIQUE,
    name TEXT,
    email TEXT,
    password TEXT,
    balance REAL DEFAULT 10000,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    transactionId TEXT UNIQUE,
    merchantId TEXT,
    customerId TEXT,
    amount REAL,
    status TEXT DEFAULT 'pending',
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Insert default merchant
  db.run(`INSERT OR IGNORE INTO merchants (merchantId, name, email, password) 
    VALUES ('MERCHANT_001', 'Demo Store', 'merchant@demo.com', ?)`, 
    [bcrypt.hashSync('password123', 10)]);

  // Insert default customer
  db.run(`INSERT OR IGNORE INTO customers (customerId, name, email, password, balance) 
    VALUES ('CUSTOMER_001', 'Demo Customer', 'customer@demo.com', ?, 10000)`, 
    [bcrypt.hashSync('password123', 10)]);
});

// JWT Secret
const JWT_SECRET = config.JWT_SECRET;

// Helper function to get local IP
function getLocalIP() {
  const os = require('os');
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

const localIP = getLocalIP();

// Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Generate QR code with payment information
app.post('/api/generate-qr', async (req, res) => {
  try {
    const { amount, merchantId } = req.body;
    
    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Invalid amount' });
    }

    const transactionId = uuidv4();
    const walletURL = `http://${localIP}:3000/?amount=${amount}&merchantId=${merchantId}&transactionId=${transactionId}`;
    
    // Generate QR code
    const qrCodeDataURL = await qrcode.toDataURL(walletURL);
    
    // Store transaction in database
    db.run(
      `INSERT INTO transactions (transactionId, merchantId, amount, status) VALUES (?, ?, ?, 'pending')`,
      [transactionId, merchantId, amount],
      function(err) {
        if (err) {
          console.error('Database error:', err);
          return res.status(500).json({ error: 'Failed to create transaction' });
        }
        
        res.json({
          qrCode: qrCodeDataURL,
          transactionId,
          walletURL,
          amount,
          merchantId
        });
      }
    );
  } catch (error) {
    console.error('QR generation error:', error);
    res.status(500).json({ error: 'Failed to generate QR code' });
  }
});

// Get wallet balance
app.get('/api/wallet/:customerId', (req, res) => {
  const { customerId } = req.params;
  
  db.get(
    `SELECT balance FROM customers WHERE customerId = ?`,
    [customerId],
    (err, row) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Database error' });
      }
      
      if (!row) {
        return res.status(404).json({ error: 'Customer not found' });
      }
      
      res.json({ balance: row.balance });
    }
  );
});

// Get transaction history
app.get('/api/transactions/:customerId', (req, res) => {
  const { customerId } = req.params;
  
  db.all(
    `SELECT * FROM transactions WHERE customerId = ? ORDER BY timestamp DESC LIMIT 10`,
    [customerId],
    (err, rows) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Database error' });
      }
      
      res.json(rows);
    }
  );
});

// Get current/today's transactions for the business
app.get('/api/transactions/current', (req, res) => {
  const { merchantId = 'MERCHANT_001' } = req.query;
  
  // Get today's date range
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = today.toISOString();
  
  db.all(
    `SELECT transactionId as id, amount, status, timestamp 
     FROM transactions 
     WHERE merchantId = ? AND timestamp >= ? 
     ORDER BY timestamp DESC`,
    [merchantId, todayStr],
    (err, rows) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Database error' });
      }
      
      res.json(rows || []);
    }
  );
});

// Process payment
app.post('/api/process-payment', (req, res) => {
  const { transactionId, customerId } = req.body;
  
  if (!transactionId || !customerId) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  // Get transaction details
  db.get(
    `SELECT * FROM transactions WHERE transactionId = ? AND status = 'pending'`,
    [transactionId],
    (err, transaction) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Database error' });
      }
      
      if (!transaction) {
        return res.status(404).json({ error: 'Transaction not found or already processed' });
      }

      // Get customer balance
      db.get(
        `SELECT balance FROM customers WHERE customerId = ?`,
        [customerId],
        (err, customer) => {
          if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ error: 'Database error' });
          }
          
          if (!customer) {
            return res.status(404).json({ error: 'Customer not found' });
          }
          
          if (customer.balance < transaction.amount) {
            return res.status(400).json({ error: 'Insufficient funds' });
          }

          // Process payment
          const newBalance = customer.balance - transaction.amount;
          
          db.run(
            `UPDATE customers SET balance = ? WHERE customerId = ?`,
            [newBalance, customerId],
            (err) => {
              if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ error: 'Database error' });
              }
              
              // Update transaction status
              db.run(
                `UPDATE transactions SET status = 'completed', customerId = ?, timestamp = ? WHERE transactionId = ?`,
                [customerId, new Date().toISOString(), transactionId],
                (err) => {
                  if (err) {
                    console.error('Database error:', err);
                    return res.status(500).json({ error: 'Database error' });
                  }
                  
                  // Emit payment confirmation via WebSocket
                  io.emit('payment-confirmed', {
                    transactionId,
                    amount: transaction.amount,
                    merchantId: transaction.merchantId,
                    customerId,
                    timestamp: new Date().toISOString()
                  });
                  
                  res.json({
                    success: true,
                    transactionId,
                    amount: transaction.amount,
                    newBalance,
                    message: 'Payment processed successfully'
                  });
                }
              );
            }
          );
        }
      );
    }
  );
});

// Reset customer balance endpoint
app.post('/api/reset-balance', (req, res) => {
  const { customerId } = req.body;
  
  if (!customerId) {
    return res.status(400).json({ error: 'Customer ID required' });
  }

  db.run(
    `UPDATE customers SET balance = 10000 WHERE customerId = ?`,
    [customerId],
    function(err) {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Database error' });
      }
      
      res.json({ 
        success: true, 
        message: 'Balance reset to ₱10,000',
        newBalance: 10000
      });
    }
  );
});

// AI Assistant endpoint with transaction retrieval and TTS
app.post('/api/ai-assistant', async (req, res) => {
  try {
    const { inputText, merchantId = 'MERCHANT_001' } = req.body;
    
    if (!inputText || !inputText.trim()) {
      return res.status(400).json({ error: 'Input text is required' });
    }

    console.log(`AI Assistant processing: "${inputText}"`);

    // Step 1: Retrieve current transactions
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayStr = today.toISOString();
    
    const transactions = await new Promise((resolve, reject) => {
      db.all(
        `SELECT transactionId as id, amount, status, timestamp 
         FROM transactions 
         WHERE merchantId = ? AND timestamp >= ? 
         ORDER BY timestamp DESC`,
        [merchantId, todayStr],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows || []);
        }
      );
    });

    console.log(`Found ${transactions.length} transaction(s) today`);

    // Step 2: Generate transaction summary
    let transactionSummary = '';
    if (transactions.length === 0) {
      transactionSummary = 'No transactions today yet.';
    } else {
      const completed = transactions.filter(t => t.status === 'completed');
      const pending = transactions.filter(t => t.status === 'pending');
      const totalCompleted = completed.reduce((sum, t) => sum + t.amount, 0);
      const totalPending = pending.reduce((sum, t) => sum + t.amount, 0);
      
      transactionSummary = `You have ${transactions.length} transaction(s) today. `;
      if (completed.length > 0) {
        transactionSummary += `${completed.length} completed worth ₱${totalCompleted.toFixed(2)}. `;
      }
      if (pending.length > 0) {
        transactionSummary += `${pending.length} pending worth ₱${totalPending.toFixed(2)}.`;
      }
    }

    // Step 3: Generate AI response
    let aiResponse = '';
    
    if (!config.GOOGLE_PROJECT_ID) {
      // Fallback response without AI
      console.log('⚠️ No AI configured, using fallback response');
      aiResponse = `${transactionSummary}\n\nHow can I help you further with your business?`;
    } else {
      try {
        const vertexAI = new VertexAI({
          project: config.GOOGLE_PROJECT_ID,
          location: config.VERTEX_AI_LOCATION || 'us-central1'
        });

        const model = vertexAI.preview.getGenerativeModel({
          model: 'gemini-2.0-flash-001'
        });

        const systemPrompt = `You are an AI assistant for a payment system helping merchants understand their business.

Current transaction data: ${transactionSummary}
Transaction details: ${JSON.stringify(transactions)}

Customer question: "${inputText}"

Provide a helpful, concise response that addresses the customer's question and incorporates the transaction data when relevant. Keep responses conversational and under 3 sentences.`;

        const request = {
          contents: [{ role: 'user', parts: [{ text: systemPrompt }] }]
        };

        const streamingResp = await model.generateContent(request);
        aiResponse = streamingResp.response.candidates[0].content.parts[0].text;
        
        console.log('✓ AI response generated');
      } catch (aiError) {
        console.error('AI generation error:', aiError.message);
        aiResponse = `${transactionSummary}\n\nHow can I help you further?`;
      }
    }

    // Step 4: Convert response to speech using Google Cloud TTS
    let audioContent = null;
    
    try {
      const ttsClient = new textToSpeech.TextToSpeechClient();
      
      const [response] = await ttsClient.synthesizeSpeech({
        input: { text: aiResponse },
        voice: { 
          languageCode: 'en-US', 
          name: 'en-US-Neural2-F'
          // Note: ssmlGender is not needed when using a specific voice name
        },
        audioConfig: { 
          audioEncoding: 'MP3',
          pitch: 0,
          speakingRate: 1.0
        },
      });

      // Convert audio to base64 for easy transmission
      audioContent = response.audioContent.toString('base64');
      console.log('✓ Text-to-speech generated');
      
    } catch (ttsError) {
      console.error('TTS error:', ttsError.message);
      // Continue without audio if TTS fails
    }

    // Step 5: Return response
    res.json({
      success: true,
      inputText,
      transactions,
      transactionSummary,
      aiResponse,
      audioContent, // base64 encoded MP3
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('AI Assistant error:', error);
    res.status(500).json({ 
      error: 'AI Assistant encountered an error',
      message: error.message 
    });
  }
});

// AI Chat endpoint with Vertex AI
app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body;
    
    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Check if we have project ID for Vertex AI
    if (!config.GOOGLE_PROJECT_ID) {
      console.log('⚠️ Project ID not configured, falling back to simple responses');
      return res.json({ response: generateSimpleResponse(message) });
    }

    console.log('Using Vertex AI with Project:', config.GOOGLE_PROJECT_ID);
    
    // Check if credentials file exists
    const credentialsPath = config.GOOGLE_APPLICATION_CREDENTIALS;
    if (credentialsPath && !fs.existsSync(credentialsPath)) {
      console.error(`⚠️ Credentials file not found: ${credentialsPath}`);
      return res.json({ 
        response: generateSimpleResponse(message) + ' (Credentials file not found)'
      });
    }

    // Initialize Vertex AI
    const vertexAI = new VertexAI({
      project: config.GOOGLE_PROJECT_ID,
      location: config.VERTEX_AI_LOCATION || 'us-central1'
    });

    const model = vertexAI.preview.getGenerativeModel({
      model: 'gemini-2.0-flash-001'
    });

    // Create system prompt for payment assistant with business growth focus
    const systemPrompt = `You are an intelligent AI assistant for a payment system. You help both customers and merchants with:

**Payment System:**
- Understanding payment processes
- Explaining how to use QR code payments
- Checking wallet balances and transaction history
- Troubleshooting payment issues
- Explaining merchant tools and features

**Business Growth (Merchants):**
- Marketing strategies to attract more customers
- Customer retention techniques
- Business expansion ideas
- Sales improvement tips
- Social media and digital marketing advice
- E-commerce and online presence optimization
- Customer experience enhancement
- Financial management for small businesses

Keep your responses concise, friendly, and helpful. Provide actionable advice that merchants can implement to grow their business and attract more customers.`;

    const fullPrompt = `${systemPrompt}\n\nUser: ${message}\n\nAssistant:`;

    // Generate content using Vertex AI
    console.log('Generating response with Vertex AI (Gemini Pro)...');
    const request = {
      contents: [{ role: 'user', parts: [{ text: fullPrompt }] }]
    };

    const streamingResp = await model.generateContent(request);
    const aiResponse = streamingResp.response.candidates[0].content.parts[0].text;
    
    console.log('✓ Successfully got response from Vertex AI');
    
    return res.json({ response: aiResponse });

  } catch (error) {
    console.error('Gemini AI error:', error.message);
    if (error.response) {
      console.error('API Error Details:', JSON.stringify(error.response.data, null, 2));
    }
    
    // Return fallback response with helpful message
    const fallbackMessage = generateSimpleResponse(req.body.message);
    
    res.json({ 
      response: `⚠️ AI service is currently unavailable. ${fallbackMessage} Please check the server logs for API configuration details.`,
      error: 'AI service unavailable',
      debug: error.message
    });
  }
});

// Suno AI Callback endpoint (webhook)
const sunoCallbacks = new Map(); // Store pending callbacks: taskId -> resolve function

app.post('/api/suno/callback', (req, res) => {
  try {
    console.log('🔔 Suno AI callback received:', JSON.stringify(req.body, null, 2));
    
    // Extract task_id from callback payload
    const taskId = req.body.data?.task_id || req.body.task_id;
    const callbackType = req.body.data?.callbackType || req.body.callbackType;
    
    console.log(`   Callback Type: ${callbackType}`);
    console.log(`   Task ID: ${taskId}`);
    
    // Check if we're waiting for this callback
    if (taskId && sunoCallbacks.has(taskId)) {
      console.log(`   ✓ Found matching pending request for task ${taskId}`);
      
      const resolver = sunoCallbacks.get(taskId);
      
      // Resolve with the callback data
      if (callbackType === 'complete' && req.body.data?.data && req.body.data.data.length > 0) {
        const musicData = req.body.data.data[0];
        console.log(`   ✓ Music ready: ${musicData.audio_url}`);
        resolver({ success: true, data: musicData });
      } else if (callbackType === 'error' || callbackType === 'failed') {
        console.log(`   ✗ Generation failed`);
        resolver({ success: false, error: 'Generation failed' });
      } else {
        console.log(`   ℹ️ Status update: ${callbackType}`);
        resolver({ success: false, error: 'Unknown callback type' });
      }
      
      sunoCallbacks.delete(taskId);
    } else {
      console.log(`   ⚠️ No pending request found for task ${taskId}`);
    }
    
    // Always respond successfully to Suno
    res.json({ success: true, message: 'Callback received and processed' });
  } catch (error) {
    console.error('❌ Callback processing error:', error);
    res.status(500).json({ error: 'Callback processing failed' });
  }
});

// Rap Song Generation endpoint
app.post('/api/rap/generate', async (req, res) => {
  try {
    const { merchantId = 'MERCHANT_001', days = 30 } = req.body;
    
    console.log(`🎤 Generating rap song for merchant: ${merchantId}`);

    // Step 1: Fetch transactions for the last N days
    const dateLimit = new Date();
    dateLimit.setDate(dateLimit.getDate() - days);
    const dateLimitStr = dateLimit.toISOString();
    
    const transactions = await new Promise((resolve, reject) => {
      db.all(
        `SELECT transactionId as id, amount, status, timestamp 
         FROM transactions 
         WHERE merchantId = ? AND timestamp >= ? 
         ORDER BY timestamp DESC`,
        [merchantId, dateLimitStr],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows || []);
        }
      );
    });

    console.log(`Found ${transactions.length} transaction(s) in the last ${days} days`);

    if (transactions.length === 0) {
      return res.json({
        success: false,
        message: 'No transactions found to generate rap. Make some sales first! 💰',
        lyrics: null,
        audioUrl: null
      });
    }

    // Step 2: Analyze transaction data
    const completed = transactions.filter(t => t.status === 'completed');
    const totalSales = completed.reduce((sum, t) => sum + t.amount, 0);
    const avgOrderValue = completed.length > 0 ? totalSales / completed.length : 0;
    
    // Find busiest day
    const dayStats = {};
    completed.forEach(t => {
      const day = new Date(t.timestamp).toLocaleDateString('en-US', { weekday: 'long' });
      dayStats[day] = (dayStats[day] || 0) + 1;
    });
    const busiestDay = Object.entries(dayStats).sort((a, b) => b[1] - a[1])[0];
    const busiestDayName = busiestDay ? busiestDay[0] : 'Monday';
    const busiestDayCount = busiestDay ? busiestDay[1] : 0;

    // Find highest single transaction
    const highestTransaction = completed.length > 0 
      ? Math.max(...completed.map(t => t.amount)) 
      : 0;

    const analysisData = {
      totalTransactions: completed.length,
      totalSales: totalSales.toFixed(2),
      avgOrderValue: avgOrderValue.toFixed(2),
      busiestDay: busiestDayName,
      busiestDayCount,
      highestTransaction: highestTransaction.toFixed(2),
      days
    };

    console.log('Transaction analysis:', analysisData);

    // Step 3: Generate rap lyrics using Gemini AI
    let lyrics = '';
    
    if (!config.GOOGLE_PROJECT_ID) {
      // Fallback lyrics if no AI configured
      lyrics = `Yo, check it out, this merchant's on fire
Making sales going higher and higher
${completed.length} transactions, that's the real deal
₱${totalSales.toFixed(2)} in the bank, that's how we feel

Busiest day is ${busiestDayName}, cash flow never stops
Average order ₱${avgOrderValue.toFixed(2)}, straight to the top
Highest sale was ₱${highestTransaction.toFixed(2)}, breaking records every day
This merchant's success is here to stay, hey hey!`;
    } else {
      try {
        const vertexAI = new VertexAI({
          project: config.GOOGLE_PROJECT_ID,
          location: config.VERTEX_AI_LOCATION || 'us-central1'
        });

        const model = vertexAI.preview.getGenerativeModel({
          model: 'gemini-2.0-flash-001'
        });

        const rapPrompt = `You are a talented rap songwriter. Create an energetic, catchy, motivational rap song about a merchant's business success.

Transaction Data:
- Total transactions: ${analysisData.totalTransactions}
- Total sales: ₱${analysisData.totalSales}
- Average order value: ₱${analysisData.avgOrderValue}
- Busiest day: ${analysisData.busiestDay} (${analysisData.busiestDayCount} sales)
- Highest single sale: ₱${analysisData.highestTransaction}
- Time period: Last ${analysisData.days} days

Requirements:
- Write 12-16 lines of rap lyrics
- Modern hip-hop style with rhyme and rhythm
- Energetic, positive, and motivational tone
- Include specific numbers from the data
- Make it catchy and memorable
- Use ₱ symbol for Philippine Peso
- Add some humor and wordplay
- Make the merchant feel like a boss!

Write ONLY the rap lyrics, no explanations or extra text.`;

        const request = {
          contents: [{ role: 'user', parts: [{ text: rapPrompt }] }]
        };

        const streamingResp = await model.generateContent(request);
        lyrics = streamingResp.response.candidates[0].content.parts[0].text.trim();
        
        console.log('✓ Rap lyrics generated with AI');
      } catch (aiError) {
        console.error('AI generation error:', aiError.message);
        // Use fallback lyrics
        lyrics = `Yo, check it out, this merchant's on fire
Making sales going higher and higher
${completed.length} transactions, that's the real deal
₱${totalSales.toFixed(2)} in the bank, that's how we feel

Busiest day is ${busiestDayName}, cash flow never stops
Average order ₱${avgOrderValue.toFixed(2)}, straight to the top
Highest sale was ₱${highestTransaction.toFixed(2)}, breaking records every day
This merchant's success is here to stay, hey hey!`;
      }
    }

    // Step 4: Generate audio (Suno AI or fallback to Google TTS)
    let audioUrl = null;
    let audioContent = null;
    let musicProvider = 'none';

    // Check if Suno AI API key is configured
    const sunoApiKey = process.env.SUNO_API_KEY;
    const lyriaApiKey = process.env.LYRIA_API_KEY;

    if (sunoApiKey) {
      try {
        // 🧪 TESTING MODE: Using hardcoded task ID to test polling
        const testingMode = true;
        const hardcodedTaskId = '05b7f3b69bc1f427f4891b4ae6784d6d';
        
        let taskId;
        
        if (testingMode) {
          console.log('🧪 TESTING MODE: Using hardcoded task ID');
          console.log(`📋 Task ID: ${hardcodedTaskId}`);
          taskId = hardcodedTaskId;
        } else {
          console.log('🎵 Attempting to generate music with Suno AI...');
          
          // Step 1: Submit generation request to Suno API
          // Based on official docs: https://docs.sunoapi.org/suno-api/generate-music
          
          // Determine callback URL (use ngrok, public URL, or skip for polling)
          const callbackUrl = process.env.SUNO_CALLBACK_URL || `http://localhost:${config.PORT}/api/suno/callback`;
          
          const sunoResponse = await axios.post('https://api.sunoapi.org/api/v1/generate', {
            prompt: `${lyrics}\n\nStyle: Modern hip-hop rap, energetic and motivational. Include beats and rhythm.`,
            style: "Modern hip-hop",
            title: `Business Success Rap - ${analysisData.totalSales} Sales`,
            customMode: true,
            instrumental: false,
            model: "V3_5",
            callBackUrl: callbackUrl
          }, {
            headers: {
              'Authorization': `Bearer ${sunoApiKey}`,
              'Content-Type': 'application/json'
            },
            timeout: 30000 // 30 second timeout
          });
          
          console.log('Suno AI Response:', JSON.stringify(sunoResponse.data, null, 2));
          
          // Step 2: Extract taskId from response (note: API returns "taskId" not "task_id")
          if (sunoResponse.data && sunoResponse.data.data && sunoResponse.data.data.taskId) {
            taskId = sunoResponse.data.data.taskId;
            console.log(`✓ Suno AI generation started. Task ID: ${taskId}`);
            console.log(`✓ Callback URL configured: ${callbackUrl}`);
          } else {
            console.error('⚠️ Suno AI returned unexpected response format (no taskId)');
            console.error('Response data:', JSON.stringify(sunoResponse.data, null, 2));
          }
        }
        
        // Step 3: Continue with polling/waiting logic
        if (taskId) {
          console.log(`✓ Using Task ID: ${taskId}`);
          // Wait for callback with polling as backup (max 120 seconds)
          console.log('⏳ Starting polling to check task status...');
          
          // Create a promise that resolves when callback is received OR polling finds completion
          const waitForCompletion = new Promise(async (resolve) => {
            // Store callback resolver
            sunoCallbacks.set(taskId, resolve);
            
            // Also poll as backup (in case callback fails or we're on localhost)
            let attempts = 0;
            const maxAttempts = 120; // 60 attempts * 2 seconds = 120 seconds max
            
            const pollInterval = setInterval(async () => {
              attempts++;
              
              try {
                // Query task status using the correct endpoint
                // Docs: https://docs.sunoapi.org/suno-api/get-music-generation-details
                const statusResponse = await axios.get(`https://api.sunoapi.org/api/v1/generate/record-info?taskId=${taskId}`, {
                  headers: {
                    'Authorization': `Bearer ${sunoApiKey}`
                  }
                });
                
                console.log(`⏳ Polling attempt ${attempts}/${maxAttempts}...`);
                
                // Response structure: { code, msg, data: { status, response: { sunoData: [...] } } }
                if (statusResponse.data && statusResponse.data.data) {
                  const taskData = statusResponse.data.data;
                  const status = taskData.status; // "PENDING", "SUCCESS", "FIRST_SUCCESS", etc.
                  
                  console.log(`   Task Status: ${status}`);
                  
                  // Check if we have sunoData with audio
                  if (taskData.response && taskData.response.sunoData && taskData.response.sunoData.length > 0) {
                    const musicData = taskData.response.sunoData[0];
                    const audioUrl = musicData.audioUrl;
                    
                    console.log(`   Has audioUrl: ${!!audioUrl}`);
                    console.log(`   Audio URL: ${audioUrl || 'none'}`);
                    
                    // Check if generation is complete
                    if (status === 'SUCCESS' && audioUrl) {
                      clearInterval(pollInterval);
                      sunoCallbacks.delete(taskId);
                      console.log('✅ Music generation completed successfully!');
                      
                      // Convert to expected format
                      const result = {
                        id: musicData.id,
                        audio_url: audioUrl,
                        stream_audio_url: musicData.streamAudioUrl,
                        video_url: musicData.videoUrl,
                        image_url: musicData.imageUrl,
                        title: musicData.title,
                        tags: musicData.tags,
                        duration: musicData.duration,
                        prompt: musicData.prompt,
                        model_name: musicData.modelName,
                        created_at: musicData.createTime
                      };
                      
                      resolve({ success: true, data: result });
                    } else if (status === 'FIRST_SUCCESS' && audioUrl) {
                      // First track is ready (if generating multiple)
                      clearInterval(pollInterval);
                      sunoCallbacks.delete(taskId);
                      console.log('✅ First track completed!');
                      
                      const result = {
                        id: musicData.id,
                        audio_url: audioUrl,
                        stream_audio_url: musicData.streamAudioUrl,
                        title: musicData.title,
                        duration: musicData.duration
                      };
                      
                      resolve({ success: true, data: result });
                    } else if (status === 'PENDING' || status === 'TEXT_SUCCESS') {
                      console.log(`   ⏳ Generation in progress (${status})...`);
                    } else if (status === 'CREATE_TASK_FAILED' || status === 'GENERATE_AUDIO_FAILED') {
                      clearInterval(pollInterval);
                      sunoCallbacks.delete(taskId);
                      console.error(`❌ Generation failed: ${status}`);
                      resolve({ success: false, error: taskData.errorMessage || status });
                    } else {
                      console.log(`   ℹ️ Status: ${status}, waiting for audio...`);
                    }
                  } else {
                    console.log(`   ⏳ Waiting for sunoData to be available...`);
                  }
                } else {
                  console.log(`   ⚠️ Unexpected response structure`);
                  console.log(`   Response:`, JSON.stringify(statusResponse.data, null, 2));
                }
              } catch (pollError) {
                console.error('⚠️ Error polling Suno AI status:', pollError.message);
              }
              
              // Timeout after max attempts
              if (attempts >= maxAttempts) {
                clearInterval(pollInterval);
                sunoCallbacks.delete(taskId);
                console.log('⏰ Timed out after 120 seconds');
                resolve({ success: false, error: 'Timeout' });
              }
            }, 2000); // Poll every 2 seconds
          });
          
          // Wait for either callback or polling to complete
          const result = await waitForCompletion;
          
          if (result.success && result.data) {
            audioUrl = result.data.audio_url;
            musicProvider = 'suno';
            console.log('✅ Music generated successfully with Suno AI!');
            console.log(`✅ Audio URL: ${audioUrl}`);
            console.log(`✅ Title: ${result.data.title || 'N/A'}`);
            console.log(`✅ Duration: ${result.data.duration || 'N/A'}s`);
          } else {
            console.error('❌ Failed to get music from Suno AI:', result.error);
          }
        } else {
          console.error('⚠️ Suno AI returned unexpected response format (no taskId)');
          console.error('Response data:', JSON.stringify(sunoResponse.data, null, 2));
        }
        
      } catch (sunoError) {
        console.error('❌ Suno AI error:', sunoError.message);
        if (sunoError.response) {
          console.error('Suno API Response Status:', sunoError.response.status);
          console.error('Suno API Response Data:', JSON.stringify(sunoError.response.data, null, 2));
        }
      }
    } else {
      console.log('⚠️ No Suno API key configured. Please add SUNO_API_KEY to gcp.env');
    }

    // Check if we got audio from Suno
    if (!audioUrl) {
      console.error('❌ Failed to generate music with Suno AI');
      return res.status(500).json({
        success: false,
        error: 'Music generation failed',
        message: 'Suno AI did not return audio URL. Please try again or check API status.',
        lyrics,
        analysisData
      });
    }

    // Step 5: Return response
    res.json({
      success: true,
      lyrics,
      audioContent, // base64 encoded MP3 (if using TTS)
      audioUrl, // URL to audio file (if using Suno/Lyria)
      musicProvider,
      analysisData,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Rap generation error:', error);
    res.status(500).json({ 
      error: 'Failed to generate rap song',
      message: error.message 
    });
  }
});

// Fallback function for simple responses
function generateSimpleResponse(message) {
  const lowerMessage = message.toLowerCase();
  
  if (lowerMessage.includes('balance')) {
    return "You can check your wallet balance in the wallet section. The default balance is ₱10,000.";
  } else if (lowerMessage.includes('payment') || lowerMessage.includes('pay')) {
    return "To make a payment, scan the QR code with your wallet app. You'll see the amount and transaction details before confirming.";
  } else if (lowerMessage.includes('transaction') || lowerMessage.includes('history')) {
    return "You can view your transaction history in the wallet section. It shows all your recent payments.";
  } else if (lowerMessage.includes('merchant') || lowerMessage.includes('qr') || lowerMessage.includes('code')) {
    return "Merchants can generate QR codes for customers to scan. Enter the payment amount and generate the QR code to display.";
  } else if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
    return "Hello! I'm here to help you with the payment system. You can ask me about payments, balance, transactions, or how to use the merchant tools.";
  } else {
    return "I'm here to help with your payment system. You can ask me about payments, balance, transactions, or how to use QR codes. How can I assist you?";
  }
}

// Serve React app
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend/build', 'index.html'));
});

// WebSocket connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

const PORT = config.PORT;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Local IP: ${localIP}`);
  console.log(`Frontend should be accessible at: http://${localIP}:3000`);
  
  // Debug: Check Vertex AI configuration
  if (config.GOOGLE_PROJECT_ID) {
    console.log('✓ Vertex AI configured successfully');
    console.log(`✓ Project ID: ${config.GOOGLE_PROJECT_ID}`);
    console.log(`✓ Location: ${config.VERTEX_AI_LOCATION || 'us-central1'}`);
    
    // Check if credentials file exists
    if (config.GOOGLE_APPLICATION_CREDENTIALS) {
      if (fs.existsSync(config.GOOGLE_APPLICATION_CREDENTIALS)) {
        console.log(`✓ Credentials file found: ${config.GOOGLE_APPLICATION_CREDENTIALS}`);
      } else {
        console.log(`⚠ Credentials file NOT found: ${config.GOOGLE_APPLICATION_CREDENTIALS}`);
      }
    }
  } else {
    console.log('⚠ WARNING: No Vertex AI Project ID found in gcp.env');
    console.log('⚠ AI assistant will use fallback responses');
  }
});
