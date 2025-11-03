import React, { useState } from 'react';
import axios from 'axios';
import { API_URL } from '../config';

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      type: 'bot',
      text: 'Hello! I\'m your AI assistant. How can I help you with payments today?'
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage = {
      type: 'user',
      text: inputMessage
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await axios.post(`${API_URL}/chat`, {
        message: inputMessage
      });

      const botMessage = {
        type: 'bot',
        text: response.data.response
      };

      setTimeout(() => {
        setMessages(prev => [...prev, botMessage]);
        setIsLoading(false);
      }, 1000);

    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage = {
        type: 'bot',
        text: 'Sorry, I\'m having trouble connecting. Please try again later.'
      };
      setMessages(prev => [...prev, errorMessage]);
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      sendMessage();
    }
  };

  return (
    <div className="chat-container">
      <div className="chat-header" onClick={() => setIsOpen(!isOpen)}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span>🤖 AI Assistant</span>
          <span>{isOpen ? '▼' : '▲'}</span>
        </div>
      </div>

      {isOpen && (
        <>
          <div className="chat-messages">
            {messages.map((message, index) => (
              <div
                key={index}
                style={{
                  marginBottom: '10px',
                  padding: '8px 12px',
                  borderRadius: '12px',
                  maxWidth: '80%',
                  alignSelf: message.type === 'user' ? 'flex-end' : 'flex-start',
                  background: message.type === 'user' ? '#667eea' : '#f1f3f4',
                  color: message.type === 'user' ? 'white' : '#333',
                  marginLeft: message.type === 'user' ? 'auto' : '0',
                  marginRight: message.type === 'user' ? '0' : 'auto'
                }}
              >
                {message.text}
              </div>
            ))}
            {isLoading && (
              <div style={{ color: '#666', fontStyle: 'italic' }}>
                AI is typing...
              </div>
            )}
          </div>

          <div className="chat-input">
            <input
              type="text"
              placeholder="Ask me anything about payments..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={isLoading}
            />
            <button 
              className="btn" 
              onClick={sendMessage}
              disabled={isLoading || !inputMessage.trim()}
              style={{ 
                padding: '8px 16px',
                fontSize: '14px',
                borderRadius: '20px'
              }}
            >
              Send
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default ChatBot;
