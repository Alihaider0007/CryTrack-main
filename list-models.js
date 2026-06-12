// List available Gemini models
require('dotenv').config();
const axios = require('axios');

const listModels = async () => {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    console.error('GEMINI_API_KEY not found');
    return;
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
  
  try {
    console.log('Fetching available models...\n');
    const response = await axios.get(url);
    
    if (response.data && response.data.models) {
      console.log('✅ Available models:\n');
      response.data.models.forEach(model => {
        console.log(`Name: ${model.name}`);
        console.log(`Display Name: ${model.displayName}`);
        console.log(`Supported Methods: ${model.supportedGenerationMethods?.join(', ')}`);
        console.log('---');
      });
    }
  } catch (error) {
    console.error('❌ Error listing models:');
    console.error('Status:', error.response?.status);
    console.error('Error:', JSON.stringify(error.response?.data, null, 2));
  }
};

listModels();
