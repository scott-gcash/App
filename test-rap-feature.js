/**
 * Test Script for Rap Song Generation Feature
 * 
 * This script:
 * 1. Adds sample transactions to the database
 * 2. Tests the rap generation endpoint
 * 3. Verifies the output
 * 
 * Usage: node test-rap-feature.js
 */

const sqlite3 = require('sqlite3').verbose();
const axios = require('axios');

const db = new sqlite3.Database('./database.sqlite');

console.log('🎤 Rap Song Feature Test Script\n');
console.log('=' .repeat(50));

// Sample transactions with varying amounts and timestamps
const sampleTransactions = [
  { amount: 500.00, daysAgo: 1, status: 'completed' },
  { amount: 1250.50, daysAgo: 2, status: 'completed' },
  { amount: 750.00, daysAgo: 3, status: 'completed' },
  { amount: 2500.00, daysAgo: 5, status: 'completed' },
  { amount: 890.00, daysAgo: 6, status: 'completed' },
  { amount: 1100.00, daysAgo: 8, status: 'completed' },
  { amount: 650.00, daysAgo: 10, status: 'completed' },
  { amount: 3200.00, daysAgo: 12, status: 'completed' },
  { amount: 450.00, daysAgo: 14, status: 'completed' },
  { amount: 1800.00, daysAgo: 15, status: 'completed' },
  { amount: 920.00, daysAgo: 18, status: 'completed' },
  { amount: 1500.00, daysAgo: 20, status: 'completed' },
  { amount: 680.00, daysAgo: 22, status: 'completed' },
  { amount: 2100.00, daysAgo: 25, status: 'completed' },
  { amount: 990.00, daysAgo: 28, status: 'completed' }
];

// Function to generate transaction ID
function generateTransactionId() {
  return 'TEST_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// Function to add sample transactions
async function addSampleTransactions() {
  console.log('\n📝 Step 1: Adding sample transactions...\n');
  
  for (const tx of sampleTransactions) {
    const timestamp = new Date();
    timestamp.setDate(timestamp.getDate() - tx.daysAgo);
    
    const transactionId = generateTransactionId();
    
    await new Promise((resolve, reject) => {
      db.run(
        `INSERT INTO transactions (transactionId, merchantId, customerId, amount, status, timestamp, createdAt) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [transactionId, 'MERCHANT_001', 'CUSTOMER_001', tx.amount, tx.status, timestamp.toISOString(), timestamp.toISOString()],
        (err) => {
          if (err) {
            console.error(`   ❌ Failed to add transaction: ${err.message}`);
            reject(err);
          } else {
            console.log(`   ✓ Added transaction: ₱${tx.amount} (${tx.daysAgo} days ago)`);
            resolve();
          }
        }
      );
    });
  }
  
  console.log(`\n✅ Added ${sampleTransactions.length} sample transactions!\n`);
}

// Function to verify transactions
async function verifyTransactions() {
  console.log('\n🔍 Step 2: Verifying transactions in database...\n');
  
  return new Promise((resolve, reject) => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    db.all(
      `SELECT COUNT(*) as count, SUM(amount) as total 
       FROM transactions 
       WHERE merchantId = ? AND timestamp >= ? AND status = ?`,
      ['MERCHANT_001', thirtyDaysAgo.toISOString(), 'completed'],
      (err, rows) => {
        if (err) {
          console.error(`   ❌ Database error: ${err.message}`);
          reject(err);
        } else {
          const result = rows[0];
          console.log(`   ✓ Total transactions: ${result.count}`);
          console.log(`   ✓ Total sales: ₱${result.total.toFixed(2)}`);
          console.log(`   ✓ Average order: ₱${(result.total / result.count).toFixed(2)}`);
          resolve(result);
        }
      }
    );
  });
}

// Function to test rap generation endpoint
async function testRapEndpoint() {
  console.log('\n🎤 Step 3: Testing rap generation endpoint...\n');
  
  try {
    const response = await axios.post('http://localhost:5000/api/rap/generate', {
      merchantId: 'MERCHANT_001',
      days: 30
    });
    
    if (response.data.success) {
      console.log('   ✅ Rap generation SUCCESSFUL!\n');
      console.log('   📊 Analysis Data:');
      console.log(`      - Total Transactions: ${response.data.analysisData.totalTransactions}`);
      console.log(`      - Total Sales: ₱${response.data.analysisData.totalSales}`);
      console.log(`      - Avg Order: ₱${response.data.analysisData.avgOrderValue}`);
      console.log(`      - Busiest Day: ${response.data.analysisData.busiestDay}`);
      console.log(`      - Highest Sale: ₱${response.data.analysisData.highestTransaction}`);
      
      console.log('\n   🎵 Generated Lyrics:');
      console.log('   ' + '─'.repeat(50));
      console.log(response.data.lyrics.split('\n').map(line => '   ' + line).join('\n'));
      console.log('   ' + '─'.repeat(50));
      
      console.log('\n   🔊 Audio Provider:', response.data.musicProvider);
      
      if (response.data.audioContent) {
        console.log('   ✓ Audio generated (base64 MP3)');
        console.log(`   ✓ Audio size: ${response.data.audioContent.length} bytes`);
      } else if (response.data.audioUrl) {
        console.log('   ✓ Audio URL:', response.data.audioUrl);
      } else {
        console.log('   ⚠️  No audio generated');
      }
      
      return true;
    } else {
      console.log('   ❌ Rap generation failed:', response.data.message);
      return false;
    }
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      console.log('   ❌ Cannot connect to server!');
      console.log('   💡 Make sure the server is running: npm start');
    } else {
      console.log('   ❌ Error:', error.response?.data?.message || error.message);
    }
    return false;
  }
}

// Function to show instructions
function showInstructions() {
  console.log('\n📖 Next Steps:\n');
  console.log('1. Start the server if not already running:');
  console.log('   npm start\n');
  console.log('2. Open the frontend:');
  console.log('   http://localhost:3000\n');
  console.log('3. Navigate to Merchant Dashboard\n');
  console.log('4. Click "🎤 Generate My Rap Song 🔥"\n');
  console.log('5. Enjoy your custom rap!\n');
  console.log('=' .repeat(50));
}

// Main execution
async function main() {
  try {
    // Step 1: Add sample transactions
    await addSampleTransactions();
    
    // Step 2: Verify transactions
    await verifyTransactions();
    
    // Step 3: Test rap endpoint
    const success = await testRapEndpoint();
    
    // Show next steps
    if (success) {
      console.log('\n✅ ALL TESTS PASSED!\n');
      showInstructions();
    } else {
      console.log('\n⚠️  Endpoint test failed, but sample data was added.');
      console.log('   You can still test via the frontend!\n');
      showInstructions();
    }
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
  } finally {
    db.close();
  }
}

// Run the tests
main();

