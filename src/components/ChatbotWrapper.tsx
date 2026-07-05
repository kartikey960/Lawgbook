import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import Chatbot from './Chatbot';

const ChatbotWrapper: React.FC = () => {
  const { isAuthenticated } = useAuth();
  
  return isAuthenticated ? <Chatbot /> : null;
};

export default ChatbotWrapper;
