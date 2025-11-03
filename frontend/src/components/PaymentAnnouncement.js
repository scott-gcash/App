import React, { useEffect } from 'react';

const PaymentAnnouncement = ({ data, onClose }) => {
  useEffect(() => {
    // Text-to-Speech announcement
    const announcePayment = () => {
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance();
        utterance.text = `Payment successful! ${data.amount} Philippine Pesos has been received from customer ${data.customerId}`;
        utterance.rate = 0.8;
        utterance.pitch = 1;
        utterance.volume = 1;
        
        // Try to use a more natural voice if available
        const voices = speechSynthesis.getVoices();
        const englishVoice = voices.find(voice => 
          voice.lang.startsWith('en') && 
          (voice.name.includes('Google') || voice.name.includes('Microsoft'))
        );
        
        if (englishVoice) {
          utterance.voice = englishVoice;
        }
        
        speechSynthesis.speak(utterance);
      } else {
        console.log('Speech synthesis not supported');
      }
    };

    // Announce payment after a short delay
    const timer = setTimeout(announcePayment, 500);
    
    return () => {
      clearTimeout(timer);
      speechSynthesis.cancel();
    };
  }, [data]);

  return (
    <div className="payment-announcement">
      <div style={{ fontSize: '3rem', marginBottom: '20px' }}>💰</div>
      <h2 style={{ marginBottom: '10px', color: 'white' }}>
        Payment Received!
      </h2>
      <div style={{ fontSize: '1.5rem', marginBottom: '10px', fontWeight: 'bold' }}>
        ₱{data.amount}
      </div>
      <div style={{ fontSize: '1rem', marginBottom: '20px', opacity: 0.9 }}>
        From Customer: {data.customerId}
      </div>
      <div style={{ fontSize: '0.9rem', opacity: 0.8 }}>
        Transaction ID: {data.transactionId}
      </div>
      <button 
        className="btn" 
        onClick={onClose}
        style={{ 
          marginTop: '20px',
          background: 'rgba(255,255,255,0.2)',
          border: '2px solid white'
        }}
      >
        Close
      </button>
    </div>
  );
};

export default PaymentAnnouncement;
