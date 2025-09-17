#!/usr/bin/env node

require('dotenv').config();
const axios = require('axios');

const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

const log = (color, message) => {
  console.log(`${color}${message}${colors.reset}`);
};

const testConfiguredAPIs = async () => {
  log(colors.blue + colors.bold, '🚀 Testing Currently Configured APIs\n');
  
  const results = {
    hume: false,
    heygen: false,
    openai: false
  };
  
  // Test Hume AI
  log(colors.blue + colors.bold, '1. 🧠 Testing Hume AI...');
  try {
    const humeKey = process.env.HUME_API_KEY;
    if (humeKey && !humeKey.includes('your_')) {
      const response = await axios.get('https://api.hume.ai/v0/batch/jobs', {
        headers: { 'X-Hume-Api-Key': humeKey },
        timeout: 10000
      });
      log(colors.green, '   ✅ Hume AI: Connected successfully');
      results.hume = true;
    } else {
      log(colors.yellow, '   ⚠️  Hume AI: Not configured');
    }
  } catch (error) {
    log(colors.red, `   ❌ Hume AI: ${error.response?.status || error.message}`);
  }
  
  // Test HeyGen
  log(colors.blue + colors.bold, '\n2. 🎭 Testing HeyGen...');
  try {
    const heygenKey = process.env.HEYGEN_API_KEY;
    const avatarId = process.env.HEYGEN_AVATAR_ID;
    const voiceId = process.env.HEYGEN_VOICE_ID;
    
    if (heygenKey && !heygenKey.includes('your_')) {
      const response = await axios.get('https://api.heygen.com/v2/avatars', {
        headers: { 'X-API-Key': heygenKey },
        timeout: 10000
      });
      log(colors.green, '   ✅ HeyGen API: Connected successfully');
      
      if (avatarId && !avatarId.includes('your_')) {
        log(colors.green, '   ✅ Avatar ID: Configured');
      } else {
        log(colors.yellow, '   ⚠️  Avatar ID: Not configured');
      }
      
      if (voiceId && !voiceId.includes('your_')) {
        log(colors.green, '   ✅ Voice ID: Configured');
      } else {
        log(colors.yellow, '   ⚠️  Voice ID: Not configured');
      }
      
      results.heygen = true;
    } else {
      log(colors.yellow, '   ⚠️  HeyGen: Not configured');
    }
  } catch (error) {
    log(colors.red, `   ❌ HeyGen: ${error.response?.status || error.message}`);
  }
  
  // Test OpenAI
  log(colors.blue + colors.bold, '\n3. 🤖 Testing OpenAI...');
  try {
    const openaiKey = process.env.OPENAI_API_KEY;
    if (openaiKey && !openaiKey.includes('your_')) {
      const response = await axios.post('https://api.openai.com/v1/chat/completions', {
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: 'Hello' }],
        max_tokens: 5
      }, {
        headers: { 
          'Authorization': `Bearer ${openaiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 15000
      });
      log(colors.green, '   ✅ OpenAI: Connected successfully');
      results.openai = true;
    } else {
      log(colors.yellow, '   ⚠️  OpenAI: Not configured');
    }
  } catch (error) {
    if (error.response?.status === 401) {
      log(colors.red, '   ❌ OpenAI: Invalid API key');
    } else {
      log(colors.red, `   ❌ OpenAI: ${error.response?.status || error.message}`);
    }
  }
  
  // Summary
  log(colors.blue + colors.bold, '\n📊 Configuration Summary:');
  const totalConfigured = Object.values(results).filter(Boolean).length;
  log(colors.cyan, `   ${totalConfigured}/3 APIs configured and working`);
  
  if (results.hume) log(colors.green, '   ✅ Hume AI: Ready for emotion detection');
  if (results.heygen) log(colors.green, '   ✅ HeyGen: Ready for avatar interaction');
  if (results.openai) log(colors.green, '   ✅ OpenAI: Ready for conversation');
  
  // Next steps
  log(colors.blue + colors.bold, '\n🚀 Next Steps:');
  
  if (!results.openai) {
    log(colors.yellow, '   1. Configure OpenAI API key for conversation');
    log(colors.reset, '      - Go to: https://platform.openai.com');
    log(colors.reset, '      - Create account and add billing');
    log(colors.reset, '      - Generate API key');
    log(colors.reset, '      - Add to .env: OPENAI_API_KEY=sk-your_key');
  }
  
  if (totalConfigured >= 2) {
    log(colors.green, '   2. Install dependencies: npm run install:all');
    log(colors.green, '   3. Start development: npm run dev');
    log(colors.green, '   4. Open browser: http://localhost:3000');
  }
  
  if (totalConfigured === 3) {
    log(colors.green + colors.bold, '\n🎉 All APIs configured! Ready to start development!');
  } else {
    log(colors.yellow + colors.bold, `\n⚠️  ${3 - totalConfigured} API(s) still need configuration`);
  }
  
  return results;
};

if (require.main === module) {
  testConfiguredAPIs().catch(console.error);
}

module.exports = { testConfiguredAPIs };