// Test Gemini API
require('dotenv').config();
const axios = require('axios');

const testGemini = async () => {
  const apiKey = process.env.GEMINI_API_KEY;
  
  console.log('Testing Gemini API...');
  console.log('API Key exists:', !!apiKey);
  console.log('API Key (first 10 chars):', apiKey ? apiKey.substring(0, 10) + '...' : 'MISSING');
  
  if (!apiKey) {
    console.error('❌ GEMINI_API_KEY not found in environment');
    return;
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
  
  const requestBody = {
    contents: [
      {
        parts: [
          {
            text: "You are a pediatric health assistant. Answer: How often should I feed my 3-month-old baby?"
          }
        ]
      }
    ],
    generationConfig: {
      temperature: 0.5,
      topK: 40,
      topP: 0.95,
      maxOutputTokens: 1024,
    }
  };

  try {
    console.log('\n📡 Calling Gemini API...');
    const response = await axios.post(url, requestBody, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    console.log('\n✅ Success!');
    console.log('Response:', JSON.stringify(response.data, null, 2));
    
    if (response.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
      console.log('\n📝 AI Response:');
      console.log(response.data.candidates[0].content.parts[0].text);
    }
  } catch (error) {
    console.error('\n❌ Error:');
    console.error('Status:', error.response?.status);
    console.error('Status Text:', error.response?.statusText);
    console.error('Error Data:', JSON.stringify(error.response?.data, null, 2));
    console.error('Error Message:', error.message);
  }
};

testGemini();
