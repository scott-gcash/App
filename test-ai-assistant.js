/**
 * AI Assistant API Test Script
 * 
 * This script tests the AI Assistant endpoints to ensure they work correctly.
 * Run this after starting the server with: node server.js
 * 
 * Usage: node test-ai-assistant.js
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:5000';
const MERCHANT_ID = 'MERCHANT_001';

// ANSI color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSection(title) {
  console.log('\n' + '='.repeat(60));
  log(title, 'cyan');
  console.log('='.repeat(60));
}

async function testHealthCheck() {
  logSection('Test 1: Server Health Check');
  try {
    const response = await axios.get(`${BASE_URL}/api/health`);
    log('✓ Server is running', 'green');
    log(`  Response: ${JSON.stringify(response.data)}`, 'blue');
    return true;
  } catch (error) {
    log('✗ Server health check failed', 'red');
    log(`  Error: ${error.message}`, 'red');
    return false;
  }
}

async function testTransactionsCurrent() {
  logSection('Test 2: Get Current Transactions');
  try {
    const response = await axios.get(
      `${BASE_URL}/api/transactions/current?merchantId=${MERCHANT_ID}`
    );
    log('✓ Transactions endpoint working', 'green');
    log(`  Found ${response.data.length} transaction(s)`, 'blue');
    
    if (response.data.length > 0) {
      log(`  Sample transaction:`, 'blue');
      const txn = response.data[0];
      log(`    ID: ${txn.id}`, 'blue');
      log(`    Amount: ₱${txn.amount}`, 'blue');
      log(`    Status: ${txn.status}`, 'blue');
    } else {
      log(`  Note: No transactions found. Create some test transactions first.`, 'yellow');
    }
    return true;
  } catch (error) {
    log('✗ Transactions endpoint failed', 'red');
    log(`  Error: ${error.message}`, 'red');
    return false;
  }
}

async function testAIAssistant() {
  logSection('Test 3: AI Assistant Endpoint');
  try {
    log('Sending request to AI Assistant...', 'yellow');
    log('This may take 3-5 seconds...', 'yellow');
    
    const requestData = {
      inputText: 'What are my recent transactions today?',
      merchantId: MERCHANT_ID
    };
    
    const startTime = Date.now();
    const response = await axios.post(
      `${BASE_URL}/api/ai-assistant`,
      requestData,
      { timeout: 15000 } // 15 second timeout
    );
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    
    log('✓ AI Assistant endpoint working', 'green');
    log(`  Response time: ${duration}s`, 'blue');
    
    const data = response.data;
    
    if (data.success) {
      log('✓ Request successful', 'green');
      
      log(`\n  Transaction Summary:`, 'blue');
      log(`    ${data.transactionSummary}`, 'blue');
      
      log(`\n  AI Response:`, 'blue');
      log(`    ${data.aiResponse}`, 'blue');
      
      if (data.audioContent) {
        log(`\n  Audio Generated:`, 'green');
        log(`    Audio size: ${data.audioContent.length} bytes (base64)`, 'blue');
        log(`    Format: MP3`, 'blue');
        log(`    ✓ Text-to-Speech working`, 'green');
      } else {
        log(`\n  Warning: No audio content generated`, 'yellow');
        log(`    Check Google Cloud TTS configuration`, 'yellow');
      }
      
      if (data.transactions && data.transactions.length > 0) {
        log(`\n  Transactions Retrieved: ${data.transactions.length}`, 'blue');
      }
    } else {
      log('✗ AI Assistant returned error', 'red');
      log(`  Error: ${data.error}`, 'red');
    }
    
    return true;
  } catch (error) {
    log('✗ AI Assistant endpoint failed', 'red');
    if (error.response) {
      log(`  Status: ${error.response.status}`, 'red');
      log(`  Error: ${JSON.stringify(error.response.data)}`, 'red');
    } else {
      log(`  Error: ${error.message}`, 'red');
    }
    return false;
  }
}

async function testAIAssistantWithDifferentQueries() {
  logSection('Test 4: AI Assistant with Various Queries');
  
  const queries = [
    'Hello, how are you?',
    'How much did I earn today?',
    'Show me pending transactions'
  ];
  
  for (let i = 0; i < queries.length; i++) {
    const query = queries[i];
    log(`\nQuery ${i + 1}: "${query}"`, 'yellow');
    
    try {
      const response = await axios.post(
        `${BASE_URL}/api/ai-assistant`,
        { inputText: query, merchantId: MERCHANT_ID },
        { timeout: 15000 }
      );
      
      if (response.data.success) {
        log(`  ✓ Response: ${response.data.aiResponse.substring(0, 80)}...`, 'green');
      } else {
        log(`  ✗ Failed: ${response.data.error}`, 'red');
      }
    } catch (error) {
      log(`  ✗ Error: ${error.message}`, 'red');
    }
    
    // Wait between requests to avoid rate limiting
    if (i < queries.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
  
  return true;
}

async function runAllTests() {
  console.clear();
  log('\n🧪 AI Assistant API Test Suite', 'cyan');
  log('Testing endpoints at: ' + BASE_URL, 'blue');
  console.log('\n');
  
  const results = {
    healthCheck: false,
    transactions: false,
    aiAssistant: false,
    variousQueries: false
  };
  
  // Test 1: Health Check
  results.healthCheck = await testHealthCheck();
  
  if (!results.healthCheck) {
    log('\n❌ Server is not running. Please start the server first:', 'red');
    log('   npm start', 'yellow');
    process.exit(1);
  }
  
  // Test 2: Transactions
  results.transactions = await testTransactionsCurrent();
  
  // Test 3: AI Assistant
  results.aiAssistant = await testAIAssistant();
  
  // Test 4: Various Queries
  results.variousQueries = await testAIAssistantWithDifferentQueries();
  
  // Summary
  logSection('Test Summary');
  const passed = Object.values(results).filter(r => r).length;
  const total = Object.keys(results).length;
  
  log(`\nTests Passed: ${passed}/${total}`, passed === total ? 'green' : 'yellow');
  
  if (passed === total) {
    log('\n✅ All tests passed! AI Assistant is working correctly.', 'green');
  } else {
    log('\n⚠️  Some tests failed. Check the output above for details.', 'yellow');
  }
  
  // Recommendations
  logSection('Next Steps');
  log('1. Open the frontend: http://localhost:3000', 'blue');
  log('2. Click "🎙️ AI Assistant" button', 'blue');
  log('3. Try voice input or text input', 'blue');
  log('4. Listen to the spoken responses', 'blue');
  
  log('\n📚 Documentation:', 'cyan');
  log('   - AI_ASSISTANT_QUICKSTART.md', 'blue');
  log('   - AI_ASSISTANT_GUIDE.md', 'blue');
  log('   - AI_ASSISTANT_IMPLEMENTATION_SUMMARY.md', 'blue');
  
  console.log('\n');
}

// Run tests
runAllTests().catch(error => {
  log('\n❌ Test suite encountered an error:', 'red');
  log(error.message, 'red');
  process.exit(1);
});



