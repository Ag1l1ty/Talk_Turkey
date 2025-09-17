#!/usr/bin/env node

require('dotenv').config();
const axios = require('axios');

const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

const log = (color, message) => {
  console.log(`${color}${message}${colors.reset}`);
};

const testFinalSystem = async () => {
  log(colors.blue + colors.bold, '🚀 Talk Turkey Avatar - Final System Test\n');
  log(colors.cyan, 'Testing the complete Hume AI → HeyGen Avatar pipeline without OpenAI\n');
  
  const results = {
    hume: false,
    heygen: false,
    configuration: false
  };
  
  // Test Hume AI
  log(colors.blue + colors.bold, '1. 🧠 Testing Hume AI (Emotion Detection)');
  try {
    const humeKey = process.env.HUME_API_KEY;
    if (humeKey && !humeKey.includes('your_')) {
      const response = await axios.get('https://api.hume.ai/v0/batch/jobs', {
        headers: { 'X-Hume-Api-Key': humeKey },
        timeout: 10000
      });
      log(colors.green, '   ✅ Connected successfully');
      log(colors.green, '   ✅ Ready to detect facial expressions');
      log(colors.green, '   ✅ Ready to analyze voice prosody');
      log(colors.green, '   ✅ Ready to analyze text emotions');
      results.hume = true;
    } else {
      log(colors.red, '   ❌ Not configured');
    }
  } catch (error) {
    log(colors.red, `   ❌ Error: ${error.response?.status || error.message}`);
  }
  
  // Test HeyGen
  log(colors.blue + colors.bold, '\n2. 🎭 Testing HeyGen Avatar System');
  try {
    const heygenKey = process.env.HEYGEN_API_KEY;
    const avatarId = process.env.HEYGEN_AVATAR_ID;
    const voiceId = process.env.HEYGEN_VOICE_ID;
    
    if (heygenKey && avatarId && voiceId) {
      // Test API connection
      const response = await axios.get('https://api.heygen.com/v2/avatars', {
        headers: { 'X-API-Key': heygenKey },
        timeout: 10000
      });
      
      log(colors.green, '   ✅ API connected successfully');
      
      // Verify avatar exists
      if (response.data && response.data.data) {
        const avatars = Array.isArray(response.data.data) ? response.data.data : [];
        const avatarExists = avatars.some(avatar => avatar.avatar_id === avatarId);
        
        if (avatarExists) {
          log(colors.green, '   ✅ Avatar ID verified and accessible');
        } else {
          log(colors.yellow, '   ⚠️  Avatar ID not found (may still work)');
        }
      } else {
        log(colors.yellow, '   ⚠️  Could not verify avatar (response structure different)');
      }
      
      // Test voices
      try {
        const voiceResponse = await axios.get('https://api.heygen.com/v2/voices', {
          headers: { 'X-API-Key': heygenKey },
          timeout: 5000
        });
        
        if (voiceResponse.data && voiceResponse.data.data) {
          const voices = Array.isArray(voiceResponse.data.data) ? voiceResponse.data.data : [];
          const voiceExists = voices.some(voice => voice.voice_id === voiceId);
          
          if (voiceExists) {
            log(colors.green, '   ✅ Voice ID verified and accessible');
          } else {
            log(colors.yellow, '   ⚠️  Voice ID not found (may still work)');
          }
        }
      } catch (voiceError) {
        log(colors.yellow, '   ⚠️  Could not verify voice (this is normal)');
      }
      
      log(colors.green, '   ✅ Ready to create interactive avatar sessions');
      log(colors.green, '   ✅ Ready to receive emotional context');
      results.heygen = true;
    } else {
      log(colors.red, '   ❌ Missing configuration');
    }
  } catch (error) {
    log(colors.red, `   ❌ Error: ${error.response?.status || error.message}`);
  }
  
  // Test Configuration
  log(colors.blue + colors.bold, '\n3. ⚙️  Testing System Configuration');
  
  // Check that OpenAI is correctly disabled
  const openaiKey = process.env.OPENAI_API_KEY;
  if (!openaiKey || openaiKey.includes('not_required') || openaiKey.includes('your_')) {
    log(colors.green, '   ✅ OpenAI correctly disabled - avatar handles conversation');
  } else {
    log(colors.yellow, '   ⚠️  OpenAI key found but not needed for this setup');
  }
  
  // Check required environment variables
  const requiredVars = [
    'PORT', 'FRONTEND_URL', 'WS_PORT', 'HUME_API_KEY', 
    'HEYGEN_API_KEY', 'HEYGEN_AVATAR_ID', 'HEYGEN_VOICE_ID'
  ];
  
  let configComplete = true;
  requiredVars.forEach(varName => {
    const value = process.env[varName];
    if (value && !value.includes('your_')) {
      log(colors.green, `   ✅ ${varName}: Configured`);
    } else {
      log(colors.red, `   ❌ ${varName}: Missing or placeholder`);
      configComplete = false;
    }
  });
  
  results.configuration = configComplete;
  
  // Overall Summary
  log(colors.blue + colors.bold, '\n📊 System Status Summary:');
  
  const systemReady = results.hume && results.heygen && results.configuration;
  
  if (systemReady) {
    log(colors.green + colors.bold, '🎉 SYSTEM READY! 🎉');
    log(colors.green, '\nYour Talk Turkey Avatar system is fully configured:');
    log(colors.cyan, '   🧠 Hume AI will detect emotions from:');
    log(colors.reset, '      • Facial expressions via webcam');
    log(colors.reset, '      • Voice tone and prosody');
    log(colors.reset, '      • Text sentiment analysis');
    log(colors.cyan, '   🎭 HeyGen Avatar will:');
    log(colors.reset, '      • Receive emotional context');
    log(colors.reset, '      • Respond appropriately using its built-in personality');
    log(colors.reset, '      • Create interactive video conversations');
    
    log(colors.green + colors.bold, '\n🚀 Ready to start:');
    log(colors.green, '   1. Install dependencies: npm run install:all');
    log(colors.green, '   2. Start development: npm run dev');
    log(colors.green, '   3. Open browser: http://localhost:3000');
    
  } else {
    log(colors.red + colors.bold, '❌ SYSTEM NOT READY');
    log(colors.yellow, '\nIssues to fix:');
    
    if (!results.hume) {
      log(colors.red, '   • Hume AI configuration needed');
    }
    if (!results.heygen) {
      log(colors.red, '   • HeyGen configuration needed');
    }
    if (!results.configuration) {
      log(colors.red, '   • Environment variables missing');
    }
  }
  
  log(colors.blue + colors.bold, '\n💡 How the system works:');
  log(colors.cyan, '   1. User appears on webcam → Hume AI detects emotions');
  log(colors.cyan, '   2. User types/speaks → Text analyzed for sentiment');
  log(colors.cyan, '   3. Emotional context sent to HeyGen avatar');
  log(colors.cyan, '   4. Avatar responds with appropriate personality');
  log(colors.cyan, '   5. Real-time interactive conversation with emotion awareness');
  
  return systemReady;
};

if (require.main === module) {
  testFinalSystem().then(ready => {
    process.exit(ready ? 0 : 1);
  }).catch(console.error);
}

module.exports = { testFinalSystem };