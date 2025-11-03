import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL, DEFAULT_CUSTOMER_ID } from '../config';

const WalletInterface = ({ socket }) => {
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [paymentData, setPaymentData] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [customerId] = useState(DEFAULT_CUSTOMER_ID);

  useEffect(() => {
    // Load wallet data from URL parameters if available
    const urlParams = new URLSearchParams(window.location.search);
    const amount = urlParams.get('amount');
    const merchantId = urlParams.get('merchantId');
    const transactionId = urlParams.get('transactionId');

    if (amount && merchantId && transactionId) {
      setPaymentData({
        amount: parseFloat(amount),
        merchantId,
        transactionId
      });
    }

    loadWalletData();
  }, []);

  const loadWalletData = async () => {
    try {
      const [balanceResponse, transactionsResponse] = await Promise.all([
        axios.get(`${API_URL}/wallet/${customerId}`),
        axios.get(`${API_URL}/transactions/${customerId}`)
      ]);

      setBalance(balanceResponse.data.balance);
      setTransactions(transactionsResponse.data);
    } catch (error) {
      console.error('Error loading wallet data:', error);
    }
  };

  const processPayment = async () => {
    if (!paymentData) return;

    setIsProcessing(true);
    try {
      const response = await axios.post(`${API_URL}/process-payment`, {
        transactionId: paymentData.transactionId,
        customerId
      });

      if (response.data.success) {
        setBalance(response.data.newBalance);
        setPaymentData(null);
        loadWalletData(); // Refresh transaction history
        
        // Clear URL parameters
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    } catch (error) {
      console.error('Payment processing error:', error);
      alert(error.response?.data?.error || 'Payment failed');
    } finally {
      setIsProcessing(false);
    }
  };

  const cancelPayment = () => {
    setPaymentData(null);
    window.history.replaceState({}, document.title, window.location.pathname);
  };

  const resetBalance = async () => {
    if (window.confirm('Reset balance to ₱10,000?')) {
      try {
        console.log('Attempting to reset balance via:', `${API_URL}/reset-balance`);
        const response = await axios.post(`${API_URL}/reset-balance`, {
          customerId
        });

        if (response.data.success) {
          setBalance(10000);
          alert('Balance reset to ₱10,000');
        }
      } catch (error) {
        console.error('Reset balance error:', error);
        console.error('Error details:', error.response?.data);
        alert(`Failed to reset balance: ${error.response?.data?.error || error.message}`);
      }
    }
  };

  return (
    <div className="card">
      <h2 style={{ textAlign: 'center', marginBottom: '30px', color: '#333' }}>
        💳 GCash Wallet Simulator
      </h2>
      
      {/* Debug info - remove in production */}
      <div style={{ 
        background: '#f8f9fa', 
        padding: '10px', 
        borderRadius: '5px', 
        marginBottom: '20px',
        fontSize: '12px',
        color: '#666'
      }}>
        <strong>Debug Info:</strong><br/>
        API URL: {API_URL}<br/>
        Current URL: {window.location.href}<br/>
        Hostname: {window.location.hostname}
      </div>

      <div className="wallet-container">
        <div className="balance-card">
          <h3 style={{ marginBottom: '10px' }}>Current Balance</h3>
          <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>
            ₱{balance.toLocaleString()}
          </div>
          <button 
            className="btn" 
            onClick={resetBalance}
            style={{ 
              marginTop: '15px',
              background: 'rgba(255,255,255,0.2)',
              border: '2px solid white',
              fontSize: '14px',
              padding: '8px 16px'
            }}
          >
            🔄 Reset to ₱10,000
          </button>
        </div>

        <div>
          <h3 style={{ marginBottom: '15px', color: '#333' }}>Transaction History</h3>
          <div className="transaction-history">
            {transactions.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#666', fontStyle: 'italic' }}>
                No transactions yet
              </p>
            ) : (
              transactions.map((transaction, index) => (
                <div key={index} className="transaction-item">
                  <div>
                    <div style={{ fontWeight: '600' }}>
                      {transaction.status === 'completed' ? '✅ Payment' : '⏳ Pending'}
                    </div>
                    <div style={{ fontSize: '12px', color: '#666' }}>
                      {new Date(transaction.timestamp).toLocaleString()}
                    </div>
                  </div>
                  <div style={{ fontWeight: 'bold', color: transaction.status === 'completed' ? '#e74c3c' : '#f39c12' }}>
                    -₱{transaction.amount}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {paymentData && (
        <div style={{ 
          marginTop: '30px', 
          padding: '20px', 
          background: '#f8f9fa', 
          borderRadius: '8px',
          border: '2px solid #e9ecef'
        }}>
          <h3 style={{ textAlign: 'center', marginBottom: '20px', color: '#333' }}>
            📱 Payment Confirmation
          </h3>
          
          <div style={{ textAlign: 'center', marginBottom: '20px' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#e74c3c', marginBottom: '10px' }}>
              ₱{paymentData.amount}
            </div>
            <div style={{ color: '#666' }}>
              Merchant: {paymentData.merchantId}
            </div>
            <div style={{ color: '#666', fontSize: '12px' }}>
              Transaction ID: {paymentData.transactionId}
            </div>
          </div>

          <div style={{ textAlign: 'center' }}>
            <button 
              className="btn" 
              onClick={processPayment}
              disabled={isProcessing || balance < paymentData.amount}
              style={{ 
                marginRight: '10px',
                background: balance < paymentData.amount ? '#95a5a6' : '#27ae60'
              }}
            >
              {isProcessing ? 'Processing...' : 'Confirm Payment'}
            </button>
            
            <button 
              className="btn" 
              onClick={cancelPayment}
              style={{ background: '#e74c3c' }}
            >
              Cancel
            </button>
          </div>

          {balance < paymentData.amount && (
            <p style={{ textAlign: 'center', color: '#e74c3c', marginTop: '10px', fontSize: '14px' }}>
              ⚠️ Insufficient funds
            </p>
          )}
        </div>
      )}

      {!paymentData && (
        <div style={{ textAlign: 'center', color: '#666', fontStyle: 'italic', marginTop: '20px' }}>
          Scan a QR code to make a payment
        </div>
      )}
    </div>
  );
};

export default WalletInterface;
