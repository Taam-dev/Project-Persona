// src/routes/messages.js
const express = require('express');
const router = express.Router();
const Message = require('../models/Message');

// GET: Lấy lịch sử chat theo conversationId
router.get('/conversation/:conversationId', async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { limit = 50, skip = 0 } = req.query;
    
    const messages = await Message.find({ conversationId })
      .sort({ timestamp: 1 }) // Sắp xếp theo thời gian tăng dần
      .limit(parseInt(limit))
      .skip(parseInt(skip));
    
    res.json({
      success: true,
      messages,
      count: messages.length
    });
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch messages' 
    });
  }
});

// DELETE: Xóa lịch sử chat
router.delete('/conversation/:conversationId', async (req, res) => {
  try {
    const { conversationId } = req.params;
    
    await Message.deleteMany({ conversationId });
    
    res.json({
      success: true,
      message: 'Conversation deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting conversation:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to delete conversation' 
    });
  }
});

// GET: Lấy danh sách conversations của user
router.get('/conversations/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Tìm tất cả conversations unique
    const conversations = await Message.aggregate([
      { $match: { userId } }, // Nếu có userId trong Message model
      { $group: {
        _id: '$conversationId',
        lastMessage: { $last: '$content' },
        lastTimestamp: { $last: '$timestamp' },
        messageCount: { $sum: 1 }
      }},
      { $sort: { lastTimestamp: -1 } }
    ]);
    
    res.json({
      success: true,
      conversations
    });
  } catch (error) {
    console.error('Error fetching conversations:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch conversations' 
    });
  }
});

module.exports = router;