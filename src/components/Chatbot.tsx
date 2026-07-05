import React, { useState, useEffect, useRef } from 'react';
import { IonButton, IonIcon, IonInput, IonItem, IonChip, IonPopover, IonContent, IonHeader, IonTitle, IonToolbar, IonBadge } from '@ionic/react';
import {send, close, scale} from 'ionicons/icons';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import './Chatbot.css';

interface Message {
  text: string;
  isUser: boolean;
  timestamp?: Date;
}

const Chatbot: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { 
      text: '👋 Welcome to LegalBot AI!\n\nI\'m your intelligent legal assistant, powered by advanced AI. I can help you with:\n\n• Case information & status updates\n• Hearing schedules & reminders\n• Payment tracking & summaries\n• Legal guidance & advice\n• Document management tips\n\nWhat would you like to know today?', 
      isUser: false, 
      timestamp: new Date() 
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [hasNewMessage, setHasNewMessage] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Force-close popover immediately on logout (IonPopover is a portal, survives parent unmount)
  useEffect(() => {
    if (!isAuthenticated) {
      setIsOpen(false);
    }
  }, [isAuthenticated]);

  // Scroll to bottom when new messages are added
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load suggestions when chatbot opens
  useEffect(() => {
    if (isOpen && suggestions.length === 0) {
      loadSuggestions();
    }
    // No other dependencies needed
  }, [isOpen, suggestions.length]);

  const loadSuggestions = async () => {
    try {
      const response = await api.get('/chatbot/suggestions');
      setSuggestions(response.data.suggestions);
    } catch (error) {
      console.error('Failed to load suggestions:', error);
    }
  };

  const sendMessage = async (messageText?: string) => {
    const textToSend = messageText || inputText;
    if (!textToSend.trim()) return;

    const userMessage = { text: textToSend, isUser: true, timestamp: new Date() };
    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    try {
      const response = await api.post('/chatbot/chat', { message: textToSend });
      setMessages(prev => [...prev, { 
        text: response.data.reply, 
        isUser: false, 
        timestamp: new Date() 
      }]);
      
      // Set notification if chat is closed
      if (!isOpen) {
        setHasNewMessage(true);
      }
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, { 
        text: 'Sorry, I encountered an error. Please check your connection and try again.', 
        isUser: false, 
        timestamp: new Date() 
      }]);
    }
    setIsLoading(false);
  };

  const handleSuggestionClick = (suggestion: string) => {
    sendMessage(suggestion);
  };

  const openChat = () => {
    setIsOpen(true);
    setHasNewMessage(false);
  };

  return (
    <>
      <div style={{ position: 'relative' }}>
        <IonButton
          id="chatbot-trigger"
          className="chatbot-fab"
          fill="solid"
          shape="round"
          onClick={openChat}
        >
          <IonIcon icon={scale} />
        </IonButton>
        
        {hasNewMessage && (
          <IonBadge 
            color="danger" 
            style={{
              position: 'absolute',
              top: '8px',
              right: '8px',
              animation: 'pulse 2s infinite',
              zIndex: 1001
            }}
          >
            !
          </IonBadge>
        )}
      </div>

      <IonPopover
        trigger="chatbot-trigger"
        isOpen={isOpen}
        onDidDismiss={() => setIsOpen(false)}
        showBackdrop={false}
        side="top"
        alignment="end"
        className="chatbot-popover"
      >
        <IonContent className="chatbot-content">
          <IonHeader>
            <IonToolbar className="chat-header">
              <div style={{ display: 'flex', alignItems: 'center', marginLeft: '16px' }}>
                <IonIcon icon={scale} style={{ fontSize: '20px', marginRight: '8px' }} />
                <div>
                  <IonTitle size="small" style={{ fontSize: '16px', fontWeight: 'bold' }}>
                    LegalBot AI
                  </IonTitle>
                  <div style={{ fontSize: '11px', opacity: 0.8, marginTop: '-2px' }}>
                    Your Legal Assistant
                  </div>
                </div>
              </div>
              <IonButton
                slot="end"
                fill="clear"
                onClick={() => setIsOpen(false)}
                style={{ '--color': 'white' }}
              >
                <IonIcon icon={close} />
              </IonButton>
            </IonToolbar>
          </IonHeader>

          {/* Chat Suggestions */}
          {messages.length <= 1 && (
            <div className="chat-suggestions">
              {suggestions.length > 0 ? (
                suggestions.slice(0, 4).map((suggestion, idx) => (
                  <IonChip 
                    key={idx} 
                    className="suggestion-chip"
                    onClick={() => handleSuggestionClick(suggestion)}
                  >
                    {suggestion}
                  </IonChip>
                ))
              ) : (
                <div style={{ 
                  display: 'flex', 
                  gap: '8px', 
                  flexWrap: 'wrap',
                  fontSize: '12px',
                  color: '#64748b'
                }}>
                  <span>💡 Try asking: "What are my cases?" or "Upcoming hearings?"</span>
                </div>
              )}
            </div>
          )}

          <div className="chat-messages">
            {messages.map((msg, idx) => (
              <div key={idx} className={`message ${msg.isUser ? 'user' : 'bot'}`}>
                <div style={{ 
                  lineHeight: '1.5', 
                  fontSize: '14px',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word'
                }}>
                  {msg.text}
                </div>
                {msg.timestamp && (
                  <div className="message-timestamp">
                    {msg.timestamp.toLocaleTimeString([], { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </div>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="typing-indicator">
                <span>AI is thinking</span>
                <div className="typing-dots">
                  <div className="typing-dot"></div>
                  <div className="typing-dot"></div>
                  <div className="typing-dot"></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="chat-input">
            <IonItem>
              <IonInput
                value={inputText}
                onIonInput={(e) => setInputText(e.detail.value!)}
                placeholder="Ask me about your cases, hearings, or legal questions..."
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
              />
              <IonButton
                slot="end"
                fill="clear"
                onClick={() => sendMessage()}
                disabled={!inputText.trim() || isLoading}
              >
                <IonIcon icon={send} />
              </IonButton>
            </IonItem>
          </div>
        </IonContent>
      </IonPopover>
    </>
  );
};

export default Chatbot;
