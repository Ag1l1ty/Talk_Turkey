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

const getHeyGenVoices = async () => {
  log(colors.blue + colors.bold, '🎤 Getting HeyGen Voices...\n');
  
  const apiKey = process.env.HEYGEN_API_KEY;
  
  if (!apiKey) {
    log(colors.red, '❌ HeyGen API key not found');
    return;
  }
  
  // Try different voice endpoints
  const voiceEndpoints = [
    'https://api.heygen.com/v1/voices',
    'https://api.heygen.com/v2/voices',
    'https://api.heygen.com/v1/voice/list',
    'https://api.heygen.com/voices'
  ];
  
  for (const endpoint of voiceEndpoints) {
    try {
      log(colors.yellow, `🔍 Trying: ${endpoint}`);
      
      const response = await axios.get(endpoint, {
        headers: {
          'X-API-Key': apiKey,
          'Content-Type': 'application/json'
        },
        timeout: 10000
      });
      
      log(colors.green, `✅ Success! Status: ${response.status}`);
      
      if (response.data) {
        // Handle different response structures
        let voices = [];
        
        if (response.data.data && response.data.data.voices) {
          voices = response.data.data.voices;
        } else if (response.data.voices) {
          voices = response.data.voices;
        } else if (Array.isArray(response.data)) {
          voices = response.data;
        } else {
          log(colors.yellow, `   Response structure: ${JSON.stringify(Object.keys(response.data))}`);
          continue;
        }
        
        if (voices.length > 0) {
          log(colors.cyan + colors.bold, `\n🎤 Available Voices (${voices.length}):`);
          
          // Show first 10 voices
          voices.slice(0, 10).forEach((voice, index) => {
            log(colors.cyan, `   ${index + 1}. ${voice.voice_name || voice.name || voice.display_name || 'Unnamed'}`);
            log(colors.reset, `      ID: ${voice.voice_id || voice.id}`);
            log(colors.reset, `      Language: ${voice.language || voice.locale || 'Unknown'}`);
            log(colors.reset, `      Gender: ${voice.gender || 'Unknown'}`);
            if (voice.preview_audio_url) {
              log(colors.reset, `      Preview: ${voice.preview_audio_url.substring(0, 50)}...`);
            }
            log(colors.reset, '');
          });
          
          if (voices.length > 10) {
            log(colors.yellow, `   ... and ${voices.length - 10} more voices`);
          }
          
          // Suggest first English voice
          const englishVoice = voices.find(v => 
            (v.language && v.language.toLowerCase().includes('en')) ||
            (v.locale && v.locale.toLowerCase().includes('en'))
          ) || voices[0];
          
          if (englishVoice) {
            log(colors.green + colors.bold, '\n💡 Suggested configuration:');
            log(colors.green, `   HEYGEN_VOICE_ID=${englishVoice.voice_id || englishVoice.id}`);
            log(colors.green, `   Voice: ${englishVoice.voice_name || englishVoice.name || 'Default'}`);
          }
          
          return true;
        } else {
          log(colors.yellow, '   No voices found in response');
        }
      }
      
    } catch (error) {
      if (error.response) {
        if (error.response.status === 404) {
          log(colors.yellow, `   404 - Endpoint not found`);
        } else {
          log(colors.red, `   Error ${error.response.status}: ${error.response.statusText}`);
        }
      } else {
        log(colors.red, `   Error: ${error.message}`);
      }
    }
  }
  
  log(colors.yellow, '\n⚠️  Could not find a working voices endpoint.');
  log(colors.blue, '\nAlternative approaches:');
  log(colors.reset, '1. Check HeyGen dashboard for voice IDs');
  log(colors.reset, '2. Use a default voice ID if available');
  log(colors.reset, '3. Contact HeyGen support for API documentation');
  
  // Try to get a default voice from streaming endpoint
  log(colors.yellow, '\n🔍 Trying to get default voice from streaming...');
  try {
    const streamResponse = await axios.get('https://api.heygen.com/v1/streaming/voices', {
      headers: {
        'X-API-Key': apiKey
      },
      timeout: 10000
    });
    
    if (streamResponse.data) {
      log(colors.green, '✅ Streaming voices endpoint works!');
      log(colors.blue, `Response: ${JSON.stringify(streamResponse.data).substring(0, 200)}...`);
    }
  } catch (streamError) {
    log(colors.yellow, '   Streaming endpoint also not available');
  }
  
  // Suggest common voice IDs
  log(colors.cyan + colors.bold, '\n🎯 Common HeyGen Voice IDs to try:');
  log(colors.cyan, '   English voices:');
  log(colors.reset, '   - d8b839e8b7b946439b93b726cfa33ad9 (Female English)');
  log(colors.reset, '   - 1bd001e7e50f421d891986aad5158bc8 (Male English)');
  log(colors.reset, '   - 40532bc5f6754e4b98b3f7d1d4c4e913 (Professional Female)');
  
  log(colors.green + colors.bold, '\n💡 Try adding one of these to your .env:');
  log(colors.green, '   HEYGEN_VOICE_ID=d8b839e8b7b946439b93b726cfa33ad9');
};

getHeyGenVoices().catch(console.error);