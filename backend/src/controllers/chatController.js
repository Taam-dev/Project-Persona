// src/controllers/chatController.js
const Message = require('../models/Message');

// Import cả 2 services
const openaiService = require('../services/openaiService');
const geminiService = require('../services/geminiService');

const aiService = process.env.USE_GEMINI === 'true' ? geminiService : openaiService;

async function handleChatMessage(io, socket, data) {
  try {
    const { conversationId, message,  personaId = 'friendly' } = data;
    
    // Lưu tin nhắn của user
    const userMessage = new Message({
      conversationId,
      sender: 'user',
      content: message
    });
    await userMessage.save();

    // Gửi xác nhận đã nhận tin nhắn
    socket.emit('messageReceived', {
      id: userMessage._id,
      status: 'received'
    });

    // Lấy lịch sử chat (10 tin nhắn gần nhất)
    const history = await Message.find({ conversationId })
      .sort({ timestamp: -1 })
      .limit(10);
    
    // Chuẩn bị context cho AI
    const messages = history.reverse().map(msg => ({
      role: msg.sender === 'user' ? 'user' : 'assistant',
      content: msg.content
    }));

    // Gọi AI để tạo response
    socket.emit('aiTyping', { status: 'typing' });
    const aiResponse = await aiService.generateAIResponse(messages, personaId);
    
    // Lưu response của AI
    const aiMessage = new Message({
      conversationId,
      sender: 'ai',
      content: aiResponse
    });
    await aiMessage.save();

    // Gửi response về cho client
    socket.emit('aiMessage', {
      id: aiMessage._id,
      content: aiResponse,
      timestamp: aiMessage.timestamp
    });

  } catch (error) {
    console.error('Chat error:', error);
    socket.emit('error', {
      message: 'Failed to process message'
    });
  }
}

module.exports = { handleChatMessage };