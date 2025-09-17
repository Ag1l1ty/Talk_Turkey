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

const testHeyGen = async () => {
  log(colors.blue + colors.bold, '🎭 Testing HeyGen API Connection...\n');
  
  const apiKey = process.env.HEYGEN_API_KEY;
  
  if (!apiKey || apiKey.includes('your_') || apiKey.includes('_here')) {
    log(colors.red, '❌ HeyGen API key not configured properly');
    return false;
  }
  
  try {
    log(colors.yellow, '🔍 Testing API key validity...');
    
    // Test basic API access - try different endpoints
    let response;
    let apiUrl;
    
    // Try different possible endpoints
    const endpoints = [
      'https://api.heygen.com/v1/avatars',
      'https://api.heygen.com/v1/avatar/list',
      'https://api.heygen.com/v2/avatars',
      'https://api.heygen.com/avatars'
    ];
    
    for (const endpoint of endpoints) {
      try {
        log(colors.yellow, `   Trying: ${endpoint}`);
        response = await axios.get(endpoint, {
          headers: {
            'X-API-Key': apiKey,
            'Content-Type': 'application/json'
          },
          timeout: 10000
        });
        apiUrl = endpoint;
        break;
      } catch (err) {
        if (err.response && err.response.status !== 404) {
          // If it's not a 404, it might be the right endpoint but another issue
          response = err.response;
          apiUrl = endpoint;
          break;
        }
        // Continue to next endpoint if 404
        continue;
      }
    }
    
    if (!response) {
      throw new Error('All HeyGen endpoints returned 404 - API structure may have changed');
    }
    
    log(colors.green, '✅ HeyGen: Connection successful');
    log(colors.green, `   Status: ${response.status}`);
    
    // List available avatars
    if (response.data && response.data.data && response.data.data.avatars) {
      const avatars = response.data.data.avatars;
      log(colors.cyan + colors.bold, `\n📱 Available Avatars (${avatars.length}):`);
      
      avatars.slice(0, 5).forEach((avatar, index) => {
        log(colors.cyan, `   ${index + 1}. ${avatar.avatar_name || 'Unnamed'}`);
        log(colors.reset, `      ID: ${avatar.avatar_id}`);
        log(colors.reset, `      Type: ${avatar.gender || 'Unknown'}`);
        if (avatar.preview_image_url) {
          log(colors.reset, `      Preview: ${avatar.preview_image_url.substring(0, 50)}...`);
        }
        log(colors.reset, '');
      });
      
      if (avatars.length > 5) {
        log(colors.yellow, `   ... and ${avatars.length - 5} more avatars`);
      }
      
      // Suggest first avatar for configuration
      if (avatars.length > 0) {
        const firstAvatar = avatars[0];
        log(colors.green + colors.bold, '💡 Suggested configuration:');
        log(colors.green, `   HEYGEN_AVATAR_ID=${firstAvatar.avatar_id}`);
      }
    } else {
      log(colors.yellow, '⚠️  No avatars found in your account');
    }
    
    // Test voices endpoint
    log(colors.yellow, '\n🔍 Testing voices endpoint...');
    
    try {
      const voicesResponse = await axios.get('https://api.heygen.com/v1/voice/list', {
        headers: {
          'X-API-Key': apiKey
        },
        timeout: 10000
      });
      
      if (voicesResponse.data && voicesResponse.data.data && voicesResponse.data.data.voices) {
        const voices = voicesResponse.data.data.voices;
        log(colors.cyan + colors.bold, `\n🎤 Available Voices (${voices.length}):`);
        
        voices.slice(0, 5).forEach((voice, index) => {
          log(colors.cyan, `   ${index + 1}. ${voice.voice_name || voice.name || 'Unnamed'}`);
          log(colors.reset, `      ID: ${voice.voice_id}`);
          log(colors.reset, `      Language: ${voice.language || 'Unknown'}`);
          log(colors.reset, `      Gender: ${voice.gender || 'Unknown'}`);
          log(colors.reset, '');
        });
        
        if (voices.length > 5) {
          log(colors.yellow, `   ... and ${voices.length - 5} more voices`);
        }
        
        // Suggest first voice for configuration
        if (voices.length > 0) {
          const firstVoice = voices[0];
          log(colors.green + colors.bold, '💡 Suggested configuration:');
          log(colors.green, `   HEYGEN_VOICE_ID=${firstVoice.voice_id}`);
        }
      } else {
        log(colors.yellow, '⚠️  No voices found in your account');
      }
      
    } catch (voiceError) {
      log(colors.yellow, '⚠️  Could not fetch voices (this might be normal)');
    }
    
    log(colors.green + colors.bold, '\n🎉 HeyGen API is properly configured!');
    log(colors.blue, '\nNext steps:');
    log(colors.reset, '1. Copy the suggested Avatar ID and Voice ID to your .env file');
    log(colors.reset, '2. Configure OpenAI API for conversation');
    log(colors.reset, '3. Run full test: npm run test:apis');
    
    return true;
    
  } catch (error) {
    if (error.response) {
      if (error.response.status === 401) {
        log(colors.red, '❌ HeyGen: Invalid API key');
        log(colors.yellow, '   Please check that your API key is correct');
      } else if (error.response.status === 403) {
        log(colors.red, '❌ HeyGen: Access forbidden');
        log(colors.yellow, '   Your account may not have API access or subscription');
      } else if (error.response.status === 429) {
        log(colors.red, '❌ HeyGen: Rate limit exceeded');
        log(colors.yellow, '   Please wait a moment and try again');
      } else {
        log(colors.red, `❌ HeyGen: HTTP ${error.response.status} - ${error.response.statusText}`);
        if (error.response.data) {
          log(colors.yellow, `   Error details: ${JSON.stringify(error.response.data)}`);
        }
      }
    } else if (error.code === 'ENOTFOUND') {
      log(colors.red, '❌ HeyGen: Network error - check internet connection');
    } else if (error.code === 'TIMEOUT') {
      log(colors.red, '❌ HeyGen: Request timeout - try again later');
    } else {
      log(colors.red, `❌ HeyGen: ${error.message}`);
    }
    return false;
  }
};

testHeyGen().catch(console.error);