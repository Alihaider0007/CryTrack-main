// ============================================
// chatbotController.js
// Baby Health Chatbot with Controlled Environment
// ============================================

const axios = require('axios');

// Emergency keywords that trigger immediate warning
const EMERGENCY_KEYWORDS = [
  'seizure',
  'not breathing',
  'unconscious',
  'blue lips',
  'high fever 104',
  'convulsions',
  'choking',
  'severe bleeding',
  'unresponsive'
];

// System prompt for Gemini API
const SYSTEM_PROMPT = `You are a pediatric health assistant specialized in babies aged 0-3 years.
Only provide general baby health guidance.
Do not provide medicine dosages.
If the situation sounds serious, advise consulting a doctor.
If question is unrelated to baby health, politely refuse.`;

// Disclaimer appended to all responses
const DISCLAIMER = '\n\nThis information is for educational purposes only and is not a substitute for professional medical advice.';

// Off-topic response
const OFF_TOPIC_RESPONSE = 'This assistant only answers baby health related questions.';

// Emergency response
const EMERGENCY_RESPONSE = 'This may be a medical emergency. Please seek immediate medical attention.';

/**
 * Check if message contains emergency keywords
 */
const containsEmergencyKeywords = (message) => {
  const lowerMessage = message.toLowerCase();
  return EMERGENCY_KEYWORDS.some(keyword => lowerMessage.includes(keyword));
};

/**
 * Check if message is related to baby health (basic check)
 */
const isBabyHealthRelated = (message) => {
  const babyHealthKeywords = [
    'baby', 'infant', 'newborn', 'child', 'toddler',
    'feeding', 'breastfeeding', 'formula', 'bottle',
    'sleep', 'crying', 'diaper', 'rash', 'fever',
    'vaccine', 'vaccination', 'pediatric', 'development',
    'milestone', 'teething', 'colic', 'constipation',
    'diarrhea', 'vomiting', 'cough', 'cold'
  ];
  
  const lowerMessage = message.toLowerCase();
  
  // Check if message contains at least one baby health keyword
  const hasKeyword = babyHealthKeywords.some(keyword => lowerMessage.includes(keyword));
  
  // Also check for question words to allow general baby health questions
  const hasQuestionWords = /what|how|when|why|should|can|is|does|will|are/i.test(message);
  
  return hasKeyword || (hasQuestionWords && message.length > 10);
};

/**
 * Call Gemini API
 */
const callGeminiAPI = async (userMessage) => {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY not configured in environment variables');
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
  
  const requestBody = {
    contents: [
      {
        parts: [
          {
            text: `${SYSTEM_PROMPT}\n\nUser question: ${userMessage}`
          }
        ]
      }
    ],
    generationConfig: {
      temperature: 0.5,
      topK: 40,
      topP: 0.95,
      maxOutputTokens: 1024,
    },
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE'
      },
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE'
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_ONLY_HIGH'
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE'
      }
    ]
  };

  try {
    const response = await axios.post(url, requestBody, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    // Extract the text from Gemini response
    if (response.data && response.data.candidates && response.data.candidates[0]) {
      const aiText = response.data.candidates[0].content.parts[0].text;
      return aiText;
    } else {
      throw new Error('Invalid response from Gemini API');
    }
  } catch (error) {
    console.error('Gemini API Error:', error.response?.data || error.message);
    throw new Error('Failed to get response from AI service');
  }
};

/**
 * Main chatbot handler
 */
exports.handleChatbot = async (req, res) => {
  try {
    const { message } = req.body;

    // Validate input
    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid message'
      });
    }

    const userMessage = message.trim();

    // Check for emergency keywords first
    if (containsEmergencyKeywords(userMessage)) {
      return res.json({
        success: true,
        reply: EMERGENCY_RESPONSE
      });
    }

    // Check if topic is related to baby health
    if (!isBabyHealthRelated(userMessage)) {
      return res.json({
        success: true,
        reply: OFF_TOPIC_RESPONSE
      });
    }

    // Call Gemini API
    const aiResponse = await callGeminiAPI(userMessage);

    // Append disclaimer
    const finalResponse = aiResponse + DISCLAIMER;

    return res.json({
      success: true,
      reply: finalResponse
    });

  } catch (error) {
    console.error('Chatbot Controller Error:', error);
    return res.status(500).json({
      success: false,
      message: 'An error occurred while processing your request',
      reply: 'Sorry, I encountered an issue. Please try again.'
    });
  }
};
