import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../config';

const MerchantDashboard = ({ socket }) => {
  const [amount, setAmount] = useState('');
  const [qrCode, setQrCode] = useState(null);
  const [transactionId, setTransactionId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [recentTransactions, setRecentTransactions] = useState([]);
  
  // Rap song generation states
  const [isGeneratingRap, setIsGeneratingRap] = useState(false);
  const [rapLyrics, setRapLyrics] = useState(null);
  const [rapAudio, setRapAudio] = useState(null);
  const [showRapModal, setShowRapModal] = useState(false);
  const [rapAnalysis, setRapAnalysis] = useState(null);

  const generateQR = async () => {
    if (!amount || amount <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.post(`${API_URL}/generate-qr`, {
        amount: parseFloat(amount),
        merchantId: 'MERCHANT_001'
      });

      setQrCode(response.data.qrCode);
      setTransactionId(response.data.transactionId);

    } catch (error) {
      console.error('Error generating QR:', error);
      alert('Failed to generate QR code');
    } finally {
      setIsLoading(false);
    }
  };

  const clearQR = () => {
    setQrCode(null);
    setTransactionId(null);
    setAmount('');
  };

  const generateRapSong = async () => {
    setIsGeneratingRap(true);
    try {
      const response = await axios.post(`${API_URL}/rap/generate`, {
        merchantId: 'MERCHANT_001',
        days: 30
      });

      if (response.data.success) {
        setRapLyrics(response.data.lyrics);
        setRapAnalysis(response.data.analysisData);
        
        // Handle audio based on provider
        if (response.data.audioContent) {
          // Convert base64 to blob URL
          const audioBlob = base64ToBlob(response.data.audioContent, 'audio/mpeg');
          const audioUrl = URL.createObjectURL(audioBlob);
          setRapAudio(audioUrl);
        } else if (response.data.audioUrl) {
          setRapAudio(response.data.audioUrl);
        }
        
        setShowRapModal(true);
      } else {
        alert(response.data.message || 'No transactions to generate rap song');
      }
    } catch (error) {
      console.error('Error generating rap:', error);
      alert('Failed to generate rap song. Please try again.');
    } finally {
      setIsGeneratingRap(false);
    }
  };

  // Helper function to convert base64 to blob
  const base64ToBlob = (base64, contentType) => {
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type: contentType });
  };

  const closeRapModal = () => {
    setShowRapModal(false);
    if (rapAudio) {
      URL.revokeObjectURL(rapAudio);
    }
  };

  const downloadRapAudio = () => {
    if (rapAudio) {
      const link = document.createElement('a');
      link.href = rapAudio;
      link.download = 'merchant-rap-song.mp3';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <>
      <div className="card">
        <h2 style={{ textAlign: 'center', marginBottom: '30px', color: '#333' }}>
          🏪 Merchant Payment Dashboard
        </h2>
        
        <div style={{ maxWidth: '500px', margin: '0 auto' }}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '10px', fontWeight: '600', color: '#333' }}>
              Payment Amount (₱)
            </label>
            <input
              type="number"
              className="input"
              placeholder="Enter amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min="0"
              step="0.01"
            />
          </div>

          <div style={{ textAlign: 'center', marginBottom: '30px' }}>
            <button 
              className="btn" 
              onClick={generateQR}
              disabled={isLoading}
              style={{ marginRight: '10px' }}
            >
              {isLoading ? 'Generating...' : 'Generate QR Code'}
            </button>
            
            {qrCode && (
              <button 
                className="btn" 
                onClick={clearQR}
                style={{ background: '#e74c3c' }}
              >
                Clear QR
              </button>
            )}
          </div>

          {/* Rap Song Generation Button */}
          <div style={{ textAlign: 'center', marginBottom: '30px', paddingTop: '20px', borderTop: '2px solid #eee' }}>
            <button 
              className="btn" 
              onClick={generateRapSong}
              disabled={isGeneratingRap}
              style={{ 
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                fontSize: '16px',
                padding: '15px 30px',
                boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)'
              }}
            >
              {isGeneratingRap ? '🎤 Cooking up bars 🔥...' : '🎤 Generate My Rap Song 🔥'}
            </button>
            <p style={{ marginTop: '10px', color: '#666', fontSize: '13px' }}>
              Turn your transaction history into a rap song!
            </p>
          </div>

          {qrCode && (
            <div className="qr-container">
              <h3 style={{ marginBottom: '20px', color: '#333' }}>
                📱 Scan QR Code to Pay
              </h3>
              <div className="qr-code">
                <img 
                  src={qrCode} 
                  alt="Payment QR Code" 
                  style={{ maxWidth: '100%', height: 'auto' }}
                />
              </div>
              <p style={{ marginTop: '15px', color: '#666', fontSize: '14px' }}>
                Amount: ₱{amount} | Transaction ID: {transactionId}
              </p>
              <p style={{ color: '#666', fontSize: '12px', marginTop: '5px' }}>
                Customer should scan this QR code with their mobile device
              </p>
            </div>
          )}

          {!qrCode && (
            <div style={{ textAlign: 'center', color: '#666', fontStyle: 'italic' }}>
              Enter an amount and generate QR code to start accepting payments
            </div>
          )}
        </div>
      </div>

      {/* Rap Song Modal */}
      {showRapModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000,
          padding: '20px',
          overflow: 'auto'
        }}>
          <div style={{
            backgroundColor: '#fff',
            borderRadius: '15px',
            padding: '30px',
            maxWidth: '700px',
            width: '100%',
            maxHeight: '90vh',
            overflow: 'auto',
            position: 'relative',
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)'
          }}>
            {/* Close Button */}
            <button 
              onClick={closeRapModal}
              style={{
                position: 'absolute',
                top: '15px',
                right: '15px',
                background: '#e74c3c',
                color: 'white',
                border: 'none',
                borderRadius: '50%',
                width: '35px',
                height: '35px',
                fontSize: '20px',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center'
              }}
            >
              ×
            </button>

            {/* Header */}
            <h2 style={{ 
              textAlign: 'center', 
              marginBottom: '20px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              fontSize: '28px',
              fontWeight: 'bold'
            }}>
              🎤 Your Business Rap Song 🔥
            </h2>

            {/* Business Stats */}
            {rapAnalysis && (
              <div style={{
                backgroundColor: '#f8f9fa',
                borderRadius: '10px',
                padding: '15px',
                marginBottom: '20px',
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '10px'
              }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#667eea' }}>
                    {rapAnalysis.totalTransactions}
                  </div>
                  <div style={{ fontSize: '12px', color: '#666' }}>Transactions</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#764ba2' }}>
                    ₱{rapAnalysis.totalSales}
                  </div>
                  <div style={{ fontSize: '12px', color: '#666' }}>Total Sales</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#e74c3c' }}>
                    {rapAnalysis.busiestDay}
                  </div>
                  <div style={{ fontSize: '12px', color: '#666' }}>Busiest Day</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#f39c12' }}>
                    ₱{rapAnalysis.avgOrderValue}
                  </div>
                  <div style={{ fontSize: '12px', color: '#666' }}>Avg Order</div>
                </div>
              </div>
            )}

            {/* Lyrics */}
            <div style={{
              backgroundColor: '#fff',
              border: '2px solid #667eea',
              borderRadius: '10px',
              padding: '20px',
              marginBottom: '20px',
              fontFamily: 'monospace',
              whiteSpace: 'pre-wrap',
              fontSize: '14px',
              lineHeight: '1.8',
              maxHeight: '300px',
              overflow: 'auto'
            }}>
              {rapLyrics}
            </div>

            {/* Audio Player */}
            {rapAudio && (
              <div style={{ 
                textAlign: 'center', 
                marginBottom: '20px',
                padding: '15px',
                backgroundColor: '#f8f9fa',
                borderRadius: '10px'
              }}>
                <p style={{ marginBottom: '10px', fontWeight: '600', color: '#333' }}>
                  🎧 Listen to Your Rap
                </p>
                <audio 
                  controls 
                  style={{ width: '100%', marginBottom: '10px' }}
                  src={rapAudio}
                >
                  Your browser does not support the audio element.
                </audio>
                <button
                  onClick={downloadRapAudio}
                  className="btn"
                  style={{
                    background: '#27ae60',
                    fontSize: '14px',
                    padding: '8px 20px'
                  }}
                >
                  📥 Download Song
                </button>
              </div>
            )}

            {/* Footer */}
            <div style={{ textAlign: 'center', color: '#999', fontSize: '12px' }}>
              <p>Generated with AI from your last {rapAnalysis?.days} days of transactions</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default MerchantDashboard;
