// src/services/chatService.ts
import axios from 'axios';
import { API_URL } from '../config/api';

export interface Message {
  _id?: string;
  conversationId: string;
  sender: 'user' | 'ai';
  content: string;
  timestamp: Date;
  personaId?: string;
}

export interface Conversation {
  _id: string;
  lastMessage: string;
  lastTimestamp: Date;
  messageCount: number;
}

class ChatService {
  private token: string | null = null;

  setToken(token: string) {
    this.token = token;
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }

  async fetchMessages(conversationId: string, limit = 50, skip = 0): Promise<Message[]> {
    try {
      const response = await axios.get(
        `${API_URL}/api/messages/conversation/${conversationId}`,
        { params: { limit, skip } }
      );
      return response.data.messages;
    } catch (error) {
      console.error('Error fetching messages:', error);
      return [];
    }
  }

  async deleteConversation(conversationId: string): Promise<boolean> {
    try {
      await axios.delete(`${API_URL}/api/messages/conversation/${conversationId}`);
      return true;
    } catch (error) {
      console.error('Error deleting conversation:', error);
      return false;
    }
  }

  async fetchConversations(userId: string): Promise<Conversation[]> {
    try {
      const response = await axios.get(
        `${API_URL}/api/messages/conversations/${userId}`
      );
      return response.data.conversations;
    } catch (error) {
      console.error('Error fetching conversations:', error);
      return [];
    }
  }

  saveToLocalStorage(conversationId: string, messages: Message[]) {
    try {
      const key = `chat_history_${conversationId}`;
      localStorage.setItem(key, JSON.stringify(messages));
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  }

  loadFromLocalStorage(conversationId: string): Message[] {
    try {
      const key = `chat_history_${conversationId}`;
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading from localStorage:', error);
      return [];
    }
  }

  clearLocalStorage(conversationId?: string) {
    if (conversationId) {
      localStorage.removeItem(`chat_history_${conversationId}`);
    } else {
      // Clear all chat histories
      Object.keys(localStorage)
        .filter(key => key.startsWith('chat_history_'))
        .forEach(key => localStorage.removeItem(key));
    }
  }
}

export default new ChatService();