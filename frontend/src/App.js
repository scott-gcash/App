import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';
import axios from 'axios';
import MerchantDashboard from './components/MerchantDashboard';
import WalletInterface from './components/WalletInterface';
import ChatBot from './components/ChatBot';
import PaymentAnnouncement from './components/PaymentAnnouncement';
import { SOCKET_URL } from './config';

function App() {
  const [currentView, setCurrentView] = useState('merchant');
  const [socket, setSocket] = useState(null);
  const [paymentAnnouncement, setPaymentAnnouncement] = useState(null);

  useEffect(() => {
    // Check URL parameters to determine initial view
    const urlParams = new URLSearchParams(window.location.search);
    const amount = urlParams.get('amount');
    const merchantId = urlParams.get('merchantId');
    const transactionId = urlParams.get('transactionId');

    // If URL contains payment parameters, switch to wallet view
    if (amount && merchantId && transactionId) {
      setCurrentView('wallet');
    }

    // Initialize socket connection
    const newSocket = io(SOCKET_URL);
    setSocket(newSocket);

    // Listen for payment confirmations
    newSocket.on('payment-confirmed', (data) => {
      setPaymentAnnouncement(data);
      
      // Auto-hide announcement after 5 seconds
      setTimeout(() => {
        setPaymentAnnouncement(null);
      }, 5000);
    });

    return () => {
      newSocket.close();
    };
  }, []);

  const handleViewChange = (view) => {
    setCurrentView(view);
  };

  return (
    <div className="App">
      <div className="container">
        <header style={{ textAlign: 'center', marginBottom: '30px' }}>
          <h1 style={{ color: 'white', fontSize: '2.5rem', marginBottom: '10px' }}>
            🏪 AI Payment Soundbox System
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '1.2rem' }}>
            Secure QR Code Payments with AI Assistance
          </p>
        </header>

        <nav style={{ textAlign: 'center', marginBottom: '30px' }}>
          <button 
            className={`btn ${currentView === 'merchant' ? 'active' : ''}`}
            onClick={() => handleViewChange('merchant')}
            style={{ 
              margin: '0 10px',
              background: currentView === 'merchant' ? '#4facfe' : 'rgba(255,255,255,0.2)',
              color: currentView === 'merchant' ? 'white' : 'rgba(255,255,255,0.8)'
            }}
          >
            🏪 Merchant Dashboard
          </button>
          <button 
            className={`btn ${currentView === 'wallet' ? 'active' : ''}`}
            onClick={() => handleViewChange('wallet')}
            style={{ 
              margin: '0 10px',
              background: currentView === 'wallet' ? '#4facfe' : 'rgba(255,255,255,0.2)',
              color: currentView === 'wallet' ? 'white' : 'rgba(255,255,255,0.8)'
            }}
          >
            💳 Customer Wallet
          </button>
          <button 
            className={`btn ${currentView === 'chatbot' ? 'active' : ''}`}
            onClick={() => handleViewChange('chatbot')}
            style={{ 
              margin: '0 10px',
              background: currentView === 'chatbot' ? '#4facfe' : 'rgba(255,255,255,0.2)',
              color: currentView === 'chatbot' ? 'white' : 'rgba(255,255,255,0.8)'
            }}
          >
            🤖 AI Chatbot
          </button>
        </nav>

        {currentView === 'merchant' && (
          <MerchantDashboard socket={socket} />
        )}

        {currentView === 'wallet' && (
          <WalletInterface socket={socket} />
        )}

        {currentView === 'chatbot' && (
          <ChatBot />
        )}
        
        {paymentAnnouncement && (
          <PaymentAnnouncement 
            data={paymentAnnouncement} 
            onClose={() => setPaymentAnnouncement(null)}
          />
        )}
      </div>
    </div>
  );
}

export default App;
