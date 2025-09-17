#!/usr/bin/env node

const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m',
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  underline: '\x1b[4m'
};

const log = (color, message) => {
  console.log(`${color}${message}${colors.reset}`);
};

const printHeader = () => {
  log(colors.cyan + colors.bold, '');
  log(colors.cyan + colors.bold, '╔══════════════════════════════════════════════════════════════╗');
  log(colors.cyan + colors.bold, '║                 🦃 Talk Turkey Avatar Setup                 ║');
  log(colors.cyan + colors.bold, '║                    API Configuration Guide                   ║');
  log(colors.cyan + colors.bold, '╚══════════════════════════════════════════════════════════════╝');
  log(colors.cyan, '');
};

const printStep = (number, title) => {
  log(colors.blue + colors.bold, `\n${number}. ${title}`);
  log(colors.blue, '─'.repeat(50));
};

const humeAISetup = () => {
  printStep('1', 'HUME AI SETUP 🧠');
  
  log(colors.yellow, '\n📋 Steps to get Hume AI API key:');
  log(colors.reset, '   1. Go to: https://www.hume.ai');
  log(colors.reset, '   2. Click "Sign Up" or "Get Started"');
  log(colors.reset, '   3. Create an account with your email');
  log(colors.reset, '   4. Verify your email address');
  log(colors.reset, '   5. Go to Dashboard → API Keys');
  log(colors.reset, '   6. Create a new API key');
  log(colors.reset, '   7. Copy the API key');
  
  log(colors.green, '\n✅ What you get:');
  log(colors.reset, '   • Facial emotion detection (48 emotions)');
  log(colors.reset, '   • Voice prosody analysis');
  log(colors.reset, '   • Text emotion analysis');
  log(colors.reset, '   • Real-time WebSocket streaming');
  
  log(colors.cyan, '\n💰 Pricing:');
  log(colors.reset, '   • Free tier: 1,000 API calls/month');
  log(colors.reset, '   • Paid plans start at $99/month');
  
  log(colors.magenta, '\n📝 Add to .env file:');
  log(colors.reset, '   HUME_API_KEY=your_actual_key_here');
};

const heygenSetup = () => {
  printStep('2', 'HEYGEN SETUP 🎭');
  
  log(colors.yellow, '\n📋 Steps to get HeyGen API access:');
  log(colors.reset, '   1. Go to: https://www.heygen.com');
  log(colors.reset, '   2. Click "Sign Up" → Create account');
  log(colors.reset, '   3. Go to Dashboard → API');
  log(colors.reset, '   4. Subscribe to API plan (required)');
  log(colors.reset, '   5. Generate API key in API section');
  log(colors.reset, '   6. Go to Avatars → Select/Create avatar');
  log(colors.reset, '   7. Note the Avatar ID');
  log(colors.reset, '   8. Go to Voices → Select voice');
  log(colors.reset, '   9. Note the Voice ID');
  
  log(colors.green, '\n✅ What you get:');
  log(colors.reset, '   • Interactive streaming avatars');
  log(colors.reset, '   • Real-time WebRTC video');
  log(colors.reset, '   • Custom avatar selection');
  log(colors.reset, '   • Multiple voice options');
  
  log(colors.cyan, '\n💰 Pricing:');
  log(colors.reset, '   • API plans start at $99/month');
  log(colors.reset, '   • Includes 100 credits');
  log(colors.reset, '   • Each session consumes credits');
  
  log(colors.magenta, '\n📝 Add to .env file:');
  log(colors.reset, '   HEYGEN_API_KEY=your_api_key_here');
  log(colors.reset, '   HEYGEN_AVATAR_ID=avatar_id_from_dashboard');
  log(colors.reset, '   HEYGEN_VOICE_ID=voice_id_from_dashboard');
};

const openaiSetup = () => {
  printStep('3', 'OPENAI SETUP 🤖');
  
  log(colors.yellow, '\n📋 Steps to get OpenAI API key:');
  log(colors.reset, '   1. Go to: https://platform.openai.com');
  log(colors.reset, '   2. Sign up or log in');
  log(colors.reset, '   3. Go to API Keys section');
  log(colors.reset, '   4. Click "Create new secret key"');
  log(colors.reset, '   5. Copy the key (save it securely!)');
  log(colors.reset, '   6. Add billing information');
  log(colors.reset, '   7. Set usage limits if desired');
  
  log(colors.green, '\n✅ What you get:');
  log(colors.reset, '   • GPT-4 for empathetic responses');
  log(colors.reset, '   • Context-aware conversation');
  log(colors.reset, '   • Emotion-based response generation');
  
  log(colors.cyan, '\n💰 Pricing:');
  log(colors.reset, '   • Pay-per-use model');
  log(colors.reset, '   • GPT-4: ~$0.03 per 1K tokens');
  log(colors.reset, '   • GPT-3.5: ~$0.002 per 1K tokens');
  log(colors.reset, '   • $5 free credits for new accounts');
  
  log(colors.magenta, '\n📝 Add to .env file:');
  log(colors.reset, '   OPENAI_API_KEY=sk-your_key_here');
};

const testingInstructions = () => {
  printStep('4', 'TESTING & VERIFICATION 🧪');
  
  log(colors.yellow, '\n📋 After configuring all APIs:');
  log(colors.reset, '   1. Save your .env file');
  log(colors.reset, '   2. Install dependencies: npm run install:all');
  log(colors.reset, '   3. Test APIs: npm run test:apis');
  log(colors.reset, '   4. Start development: npm run dev');
  
  log(colors.green, '\n✅ Commands available:');
  log(colors.reset, '   npm run test:apis     - Test all API connections');
  log(colors.reset, '   npm run dev          - Start development servers');
  log(colors.reset, '   npm run build        - Build for production');
  
  log(colors.cyan, '\n🔧 Development workflow:');
  log(colors.reset, '   1. Frontend: http://localhost:3000');
  log(colors.reset, '   2. Backend: http://localhost:3001');
  log(colors.reset, '   3. WebSocket: ws://localhost:3002');
};

const securityNotes = () => {
  printStep('5', 'SECURITY & BEST PRACTICES 🔒');
  
  log(colors.red + colors.bold, '\n⚠️  IMPORTANT SECURITY NOTES:');
  log(colors.yellow, '   • Never commit .env file to git');
  log(colors.yellow, '   • Keep API keys secure and private');
  log(colors.yellow, '   • Rotate keys regularly');
  log(colors.yellow, '   • Set up usage alerts/limits');
  log(colors.yellow, '   • Monitor API usage and costs');
  
  log(colors.green, '\n✅ Best practices:');
  log(colors.reset, '   • Use different keys for dev/prod');
  log(colors.reset, '   • Implement rate limiting');
  log(colors.reset, '   • Monitor error rates');
  log(colors.reset, '   • Set up proper logging');
};

const troubleshooting = () => {
  printStep('6', 'TROUBLESHOOTING 🔧');
  
  log(colors.yellow, '\n❌ Common issues:');
  
  log(colors.red, '\n   • "Invalid API key" errors:');
  log(colors.reset, '     - Double-check the key is copied correctly');
  log(colors.reset, '     - Ensure no extra spaces or characters');
  log(colors.reset, '     - Verify the key is active/not expired');
  
  log(colors.red, '\n   • "Rate limit exceeded":');
  log(colors.reset, '     - Check your API usage limits');
  log(colors.reset, '     - Wait before making more requests');
  log(colors.reset, '     - Consider upgrading your plan');
  
  log(colors.red, '\n   • "Network/connection errors":');
  log(colors.reset, '     - Check internet connection');
  log(colors.reset, '     - Verify firewall settings');
  log(colors.reset, '     - Try from different network');
  
  log(colors.green, '\n💡 Getting help:');
  log(colors.reset, '   • Check API documentation');
  log(colors.reset, '   • Look at browser console errors');
  log(colors.reset, '   • Run: npm run test:apis for diagnosis');
};

const main = () => {
  printHeader();
  
  log(colors.green, 'This guide will help you configure all required APIs for Talk Turkey Avatar.');
  log(colors.yellow, 'You\'ll need API keys from 3 services: Hume AI, HeyGen, and OpenAI.\n');
  
  humeAISetup();
  heygenSetup();
  openaiSetup();
  testingInstructions();
  securityNotes();
  troubleshooting();
  
  log(colors.cyan + colors.bold, '\n╔══════════════════════════════════════════════════════════════╗');
  log(colors.cyan + colors.bold, '║                         🎉 Ready to Go!                     ║');
  log(colors.cyan + colors.bold, '║   Once all APIs are configured, run: npm run test:apis      ║');
  log(colors.cyan + colors.bold, '╚══════════════════════════════════════════════════════════════╝');
  log(colors.reset, '');
};

if (require.main === module) {
  main();
}

module.exports = { main };