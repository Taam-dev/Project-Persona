// src/services/openaiService.js
const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Định nghĩa personality cho AI
const personas = require('../data/personas');

async function generateAIResponse(messages, personaId = 'friendly') {
  try {
    const persona = personas[personaId] || personas.friendly;
    
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: persona.systemPrompt },
        ...messages
      ],
      temperature: 0.8,
      max_tokens: 500
    });

    return completion.choices[0].message.content;
  } catch (error) {
    console.error('OpenAI API Error:', error);
    throw new Error('Failed to generate AI response');
  }
}

module.exports = { generateAIResponse };