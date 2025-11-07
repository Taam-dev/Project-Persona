// src/services/geminiService.js
const { GoogleGenerativeAI } = require("@google/generative-ai");
const personas = require('../data/personas');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function generateAIResponse(messages, personaId = 'friendly') {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" }); 
    const persona = personas[personaId] || personas.friendly;

    let conversationContext = `System: ${persona.systemPrompt}\n\n`;
    const recentMessages = messages.slice(-5);

    recentMessages.forEach(msg => {
      conversationContext += msg.role === 'user' 
        ? `User: ${msg.content}\n` 
        : `Assistant: ${msg.content}\n`;
    });
    conversationContext += `Assistant:`;

    const result = await model.generateContent(conversationContext);

    const response = result.response;
    const responseText = response.text(); 

    if (!responseText) throw new Error("No response text from Gemini API (v2025)");

    return responseText.trim();
  } catch (error) {
    console.error('Gemini API Error (2025):', error);
    if (error.response) {
      console.error('API Response Error Details:', await error.response.text());
    }
    return "Tôi đang gặp chút sự cố kết nối Vui lòng thử lại sau!";
  }
}

module.exports = { generateAIResponse };