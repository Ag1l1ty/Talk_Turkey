#!/usr/bin/env node

require('dotenv').config();
const axios = require('axios');

const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

const log = (color, message) => {
  console.log(`${color}${message}${colors.reset}`);
};

const testHumeAI = async () => {
  log(colors.blue + colors.bold, '🧠 Testing Hume AI API Connection...\n');
  
  const apiKey = process.env.HUME_API_KEY;
  
  if (!apiKey || apiKey.includes('your_') || apiKey.includes('_here')) {
    log(colors.red, '❌ Hume AI API key not configured properly');
    return false;
  }
  
  try {
    log(colors.yellow, '🔍 Testing API key validity...');
    
    const response = await axios.get('https://api.hume.ai/v0/batch/jobs', {
      headers: {
        'X-Hume-Api-Key': apiKey
      },
      timeout: 10000
    });
    
    log(colors.green, '✅ Hume AI: Connection successful');
    log(colors.green, `   Status: ${response.status}`);
    log(colors.green, `   Response: ${JSON.stringify(response.data).substring(0, 100)}...`);
    
    // Test if we can access different endpoints
    log(colors.yellow, '\n🔍 Testing available models...');
    
    try {
      const modelsResponse = await axios.get('https://api.hume.ai/v0/models', {
        headers: {
          'X-Hume-Api-Key': apiKey
        },
        timeout: 5000
      });
      
      log(colors.green, '✅ Models endpoint accessible');
      if (modelsResponse.data) {
        log(colors.blue, `   Available models: ${Object.keys(modelsResponse.data).join(', ')}`);
      }
    } catch (error) {
      log(colors.yellow, '⚠️  Models endpoint not accessible (this is normal)');
    }
    
    log(colors.green + colors.bold, '\n🎉 Hume AI is properly configured and ready to use!');
    log(colors.blue, '\nNext steps:');
    log(colors.reset, '1. Configure HeyGen API for avatar functionality');
    log(colors.reset, '2. Configure OpenAI API for conversation');
    log(colors.reset, '3. Run full test: npm run test:apis');
    
    return true;
    
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) {
        log(colors.red, '❌ Hume AI: Invalid API key');
        log(colors.yellow, '   Please check that your API key is correct');
      } else if (error.response.status === 403) {
        log(colors.red, '❌ Hume AI: Access forbidden');
        log(colors.yellow, '   Your API key may not have required permissions');
      } else {
        log(colors.red, `❌ Hume AI: HTTP ${error.response.status} - ${error.response.statusText}`);
      }
    } else if (error.code === 'ENOTFOUND') {
      log(colors.red, '❌ Hume AI: Network error - check internet connection');
    } else if (error.code === 'TIMEOUT') {
      log(colors.red, '❌ Hume AI: Request timeout - try again later');
    } else {
      log(colors.red, `❌ Hume AI: ${error.message}`);
    }
    return false;
  }
};

testHumeAI().catch(console.error);