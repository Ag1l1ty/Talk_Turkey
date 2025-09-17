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

const checkEnvVars = () => {
  log(colors.blue + colors.bold, '\n🔍 Checking environment variables...');
  
  const requiredVars = [
    'HUME_API_KEY',
    'HEYGEN_API_KEY', 
    'OPENAI_API_KEY',
    'HEYGEN_AVATAR_ID',
    'HEYGEN_VOICE_ID'
  ];
  
  const missing = [];
  const placeholder = [];
  
  requiredVars.forEach(varName => {
    const value = process.env[varName];
    if (!value) {
      missing.push(varName);
    } else if (value.includes('your_') || value.includes('_here')) {
      placeholder.push(varName);
    } else {
      log(colors.green, `✅ ${varName}: Set`);
    }
  });
  
  if (missing.length > 0) {
    log(colors.red, `❌ Missing variables: ${missing.join(', ')}`);
  }
  
  if (placeholder.length > 0) {
    log(colors.yellow, `⚠️  Placeholder values detected: ${placeholder.join(', ')}`);
  }
  
  return missing.length === 0 && placeholder.length === 0;
};

const testHumeAI = async () => {
  log(colors.blue + colors.bold, '\n🧠 Testing Hume AI API...');
  
  try {
    const response = await axios.get('https://api.hume.ai/v0/batch/jobs', {
      headers: {
        'X-Hume-Api-Key': process.env.HUME_API_KEY
      },
      timeout: 10000
    });
    
    log(colors.green, '✅ Hume AI: Connection successful');
    log(colors.green, `   Status: ${response.status}`);
    return true;
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) {
        log(colors.red, '❌ Hume AI: Invalid API key');
      } else {
        log(colors.red, `❌ Hume AI: HTTP ${error.response.status} - ${error.response.statusText}`);
      }
    } else if (error.code === 'ENOTFOUND') {
      log(colors.red, '❌ Hume AI: Network error - check internet connection');
    } else {
      log(colors.red, `❌ Hume AI: ${error.message}`);
    }
    return false;
  }
};

const testHeyGen = async () => {
  log(colors.blue + colors.bold, '\n🎭 Testing HeyGen API...');
  
  try {
    const response = await axios.get('https://api.heygen.com/v1/avatar/list', {
      headers: {
        'X-API-Key': process.env.HEYGEN_API_KEY
      },
      timeout: 10000
    });
    
    log(colors.green, '✅ HeyGen: Connection successful');
    log(colors.green, `   Status: ${response.status}`);
    
    // Check if avatar ID exists
    if (response.data.data && response.data.data.avatars) {
      const avatars = response.data.data.avatars;
      const avatarExists = avatars.some(avatar => avatar.avatar_id === process.env.HEYGEN_AVATAR_ID);
      
      if (avatarExists) {
        log(colors.green, '✅ HeyGen: Avatar ID found');
      } else {
        log(colors.yellow, '⚠️  HeyGen: Avatar ID not found in your account');
        log(colors.yellow, `   Available avatars: ${avatars.length}`);
      }
    }
    
    return true;
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) {
        log(colors.red, '❌ HeyGen: Invalid API key');
      } else {
        log(colors.red, `❌ HeyGen: HTTP ${error.response.status} - ${error.response.statusText}`);
      }
    } else if (error.code === 'ENOTFOUND') {
      log(colors.red, '❌ HeyGen: Network error - check internet connection');
    } else {
      log(colors.red, `❌ HeyGen: ${error.message}`);
    }
    return false;
  }
};

const testOpenAI = async () => {
  log(colors.blue + colors.bold, '\n🤖 Testing OpenAI API...');
  
  try {
    const response = await axios.post('https://api.openai.com/v1/chat/completions', {
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'user',
          content: 'Hello, this is a connection test.'
        }
      ],
      max_tokens: 10
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      timeout: 15000
    });
    
    log(colors.green, '✅ OpenAI: Connection successful');
    log(colors.green, `   Status: ${response.status}`);
    log(colors.green, `   Model: ${response.data.model}`);
    return true;
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) {
        log(colors.red, '❌ OpenAI: Invalid API key');
      } else if (error.response.status === 429) {
        log(colors.red, '❌ OpenAI: Rate limit exceeded');
      } else {
        log(colors.red, `❌ OpenAI: HTTP ${error.response.status} - ${error.response.statusText}`);
      }
    } else if (error.code === 'ENOTFOUND') {
      log(colors.red, '❌ OpenAI: Network error - check internet connection');
    } else {
      log(colors.red, `❌ OpenAI: ${error.message}`);
    }
    return false;
  }
};

const main = async () => {
  log(colors.blue + colors.bold, '🚀 Talk Turkey Avatar - API Configuration Test\n');
  
  const envOk = checkEnvVars();
  if (!envOk) {
    log(colors.red, '\n❌ Environment configuration issues detected. Please fix them before testing APIs.');
    process.exit(1);
  }
  
  const results = {
    hume: await testHumeAI(),
    heygen: await testHeyGen(),
    openai: await testOpenAI()
  };
  
  const allPassed = Object.values(results).every(result => result === true);
  
  log(colors.blue + colors.bold, '\n📊 Test Summary:');
  log(results.hume ? colors.green : colors.red, `   Hume AI: ${results.hume ? 'PASS' : 'FAIL'}`);
  log(results.heygen ? colors.green : colors.red, `   HeyGen: ${results.heygen ? 'PASS' : 'FAIL'}`);
  log(results.openai ? colors.green : colors.red, `   OpenAI: ${results.openai ? 'PASS' : 'FAIL'}`);
  
  if (allPassed) {
    log(colors.green + colors.bold, '\n🎉 All APIs configured correctly! Ready to start development.');
  } else {
    log(colors.red + colors.bold, '\n❌ Some APIs failed. Please check your configuration.');
    process.exit(1);
  }
};

if (require.main === module) {
  main().catch(console.error);
}

module.exports = { checkEnvVars, testHumeAI, testHeyGen, testOpenAI };