// src/components/Chat.tsx - PHIÊN BẢN ĐƠN GIẢN
import React, { useState, useEffect, useRef } from 'react';
import io, { Socket } from 'socket.io-client';
import { v4 as uuidv4 } from 'uuid';
import { PaperAirplaneIcon } from '@heroicons/react/24/solid';
import PersonaSelector from './PersonaSelector';

// ĐỊNH NGHĨA TYPES TRỰC TIẾP
interface Message {
  id: string;
  sender: 'user' | 'ai';
  content: string;
  timestamp: Date;
}

interface ChatProps {
  user: any;
  onLogout: () => void;
}

const Chat: React.FC<ChatProps> = ({ user, onLogout }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [conversationId] = useState(uuidv4());
  const [currentPersona, setCurrentPersona] = useState('friendly');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Kết nối Socket.io
    const newSocket = io('http://localhost:5000');
    setSocket(newSocket);

    // Lắng nghe events
    newSocket.on('aiMessage', (data) => {
      const newMessage: Message = {
        id: data.id,
        sender: 'ai',
        content: data.content,
        timestamp: new Date(data.timestamp)
      };
      setMessages(prev => [...prev, newMessage]);
      setIsTyping(false);
    });

    newSocket.on('aiTyping', () => {
      setIsTyping(true);
    });

    newSocket.on('error', (error) => {
      console.error('Socket error:', error);
      setIsTyping(false);
    });

    return () => {
      newSocket.close();
    };
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || !socket) return;

    const newMessage: Message = {
      id: uuidv4(),
      sender: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, newMessage]);
    
    socket.emit('sendMessage', {
      conversationId,
      message: inputMessage,
      personaId: currentPersona
    });

    setInputMessage('');
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-4 shadow-lg">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Mini Janitor AI</h1>
            <p className="text-sm opacity-90">Hello, {user?.username}!</p>
          </div>
          <button
            onClick={onLogout}
            className="px-4 py-2 bg-white/20 rounded-lg hover:bg-white/30 transition-colors"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Persona Selector */}
      <div className="p-4 bg-gray-50 border-b">
        <PersonaSelector onPersonaChange={setCurrentPersona} />
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                message.sender === 'user'
                  ? 'bg-blue-500 text-white'
                  : 'bg-white text-gray-800 shadow'
              }`}
            >
              <p className="text-sm">{message.content}</p>
              <p className="text-xs opacity-70 mt-1">
                {new Date(message.timestamp).toLocaleTimeString()}
              </p>
            </div>
          </div>
        ))}
        
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white text-gray-800 shadow max-w-xs lg:max-w-md px-4 py-2 rounded-lg">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <form onSubmit={sendMessage} className="p-4 bg-white border-t">
        <div className="flex space-x-4">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center space-x-2"
          >
            <span>Send</span>
            <PaperAirplaneIcon className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};

export default Chat;