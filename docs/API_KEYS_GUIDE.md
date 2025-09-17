# 🔑 API Keys Configuration Guide

## Quick Start Checklist

- [ ] **Hume AI**: Emotion detection API key
- [ ] **HeyGen**: Avatar API key + Avatar ID + Voice ID  
- [ ] **OpenAI**: GPT API key for conversations
- [ ] **Test APIs**: Run `npm run test:apis`
- [ ] **Start Development**: Run `npm run dev`

---

## 🧠 1. Hume AI Configuration

### What it does:
- **Facial emotion detection** from webcam (48 different emotions)
- **Voice prosody analysis** (emotional tone in speech)
- **Text sentiment analysis** for chat messages

### Step-by-step setup:

1. **Sign up**: Go to [hume.ai](https://www.hume.ai)
2. **Create account**: Use your email address
3. **Verify email**: Check your inbox and click verification link
4. **Access dashboard**: Login and go to your dashboard
5. **Generate API key**: 
   - Navigate to "API Keys" section
   - Click "Create New Key"
   - Copy the generated key (starts with `hume_`)
6. **Add to .env**:
   ```
   HUME_API_KEY=hume_your_actual_key_here
   ```

### 💰 Pricing:
- **Free tier**: 1,000 API calls/month
- **Starter**: $99/month for 100,000 calls
- **Pro**: $299/month for 500,000 calls

### 🔍 How to test:
```bash
# Check if working
curl -H "X-Hume-Api-Key: YOUR_KEY" https://api.hume.ai/v0/batch/jobs
```

---

## 🎭 2. HeyGen Configuration

### What it does:
- **Interactive avatar** that speaks and responds
- **Real-time video streaming** via WebRTC
- **Custom voices** and avatar appearances
- **Lip-sync** with generated speech

### Step-by-step setup:

1. **Sign up**: Go to [heygen.com](https://www.heygen.com)
2. **Create account**: Business email recommended
3. **Subscribe to API plan**: 
   - Go to "Pricing" → "API" section
   - Subscribe to API plan (required for streaming)
4. **Get API key**:
   - Dashboard → "API" section
   - Generate new API key
   - Copy key (starts with `heygen_`)
5. **Select Avatar**:
   - Go to "Avatars" section
   - Choose or create an avatar
   - Copy the **Avatar ID** (format: `avatar_123abc...`)
6. **Select Voice**:
   - Go to "Voices" section  
   - Choose a voice that matches your avatar
   - Copy the **Voice ID** (format: `voice_456def...`)
7. **Add to .env**:
   ```
   HEYGEN_API_KEY=heygen_your_actual_key_here
   HEYGEN_AVATAR_ID=avatar_123abc456def
   HEYGEN_VOICE_ID=voice_789ghi012jkl
   ```

### 💰 Pricing:
- **API Starter**: $99/month (100 credits)
- **API Pro**: $299/month (500 credits)
- Each streaming session consumes credits

### 🔍 How to test:
```bash
# Check if working
curl -H "X-API-Key: YOUR_KEY" https://api.heygen.com/v1/avatar/list
```

---

## 🤖 3. OpenAI Configuration

### What it does:
- **Empathetic conversation** generation
- **Context-aware responses** based on detected emotions
- **Natural language processing** for avatar personality

### Step-by-step setup:

1. **Sign up**: Go to [platform.openai.com](https://platform.openai.com)
2. **Create account**: Use email or Google/Microsoft login
3. **Add billing**: Required for API access
   - Go to "Billing" → "Payment methods"
   - Add credit card or payment method
4. **Generate API key**:
   - Go to "API Keys" section
   - Click "Create new secret key"
   - **Important**: Copy the key immediately (starts with `sk-`)
   - You won't be able to see it again!
5. **Set usage limits** (recommended):
   - Go to "Billing" → "Usage limits"
   - Set monthly spending limit (e.g., $20)
6. **Add to .env**:
   ```
   OPENAI_API_KEY=sk-your_actual_key_here
   ```

### 💰 Pricing:
- **GPT-4**: ~$0.03 per 1K input tokens, ~$0.06 per 1K output tokens
- **GPT-3.5-turbo**: ~$0.002 per 1K tokens (much cheaper)
- **Free credits**: $5 for new accounts

### 🔍 How to test:
```bash
# Check if working
curl -H "Authorization: Bearer YOUR_KEY" \
     -H "Content-Type: application/json" \
     -d '{"model":"gpt-3.5-turbo","messages":[{"role":"user","content":"Hello"}],"max_tokens":5}' \
     https://api.openai.com/v1/chat/completions
```

---

## ⚡ Quick Configuration

If you want to configure everything at once:

1. **Create all accounts** (can be done in parallel):
   - Open 3 browser tabs
   - Sign up for all services simultaneously
   
2. **Edit .env file**:
   ```bash
   cd Talk_Turkey_Avatar
   nano .env  # or use your preferred editor
   ```

3. **Replace placeholder values**:
   ```env
   # Replace these with your actual keys
   HUME_API_KEY=hume_abc123def456
   HEYGEN_API_KEY=heygen_ghi789jkl012
   HEYGEN_AVATAR_ID=avatar_mno345pqr678
   HEYGEN_VOICE_ID=voice_stu901vwx234
   OPENAI_API_KEY=sk-yz5abc6def7ghi8jkl9
   
   # Server config (keep as is)
   PORT=3001
   FRONTEND_URL=http://localhost:3000
   NODE_ENV=development
   WS_PORT=3002
   ```

4. **Test everything**:
   ```bash
   npm run test:apis
   ```

5. **Start development**:
   ```bash
   npm run dev
   ```

---

## 🔧 Troubleshooting

### Common Issues:

**❌ "Invalid API key"**
- Double-check you copied the full key
- Look for extra spaces or hidden characters
- Ensure the key hasn't expired
- Verify billing is set up (for OpenAI)

**❌ "Rate limit exceeded"**
- Check your usage on each platform's dashboard
- Wait 1 minute and try again
- Consider upgrading your plan

**❌ "Network errors"**
- Check your internet connection
- Try disabling VPN temporarily
- Verify firewall isn't blocking requests

**❌ "Avatar/Voice ID not found"**
- Make sure you copied the exact ID from HeyGen dashboard
- Check that the avatar/voice is active in your account
- Verify you have API access (subscription required)

### Getting Help:

1. **Run diagnostics**:
   ```bash
   npm run test:apis
   ```

2. **Check logs**:
   - Browser console (F12)
   - Terminal output where you ran `npm run dev`

3. **API Documentation**:
   - [Hume AI Docs](https://docs.hume.ai)
   - [HeyGen API Docs](https://docs.heygen.com)  
   - [OpenAI API Docs](https://platform.openai.com/docs)

4. **Test individual APIs**:
   - Use the curl commands above
   - Check each platform's dashboard for usage/errors

---

## 🔐 Security Best Practices

### ⚠️ Important:
- **Never commit** .env file to git
- **Don't share** API keys in screenshots/videos
- **Rotate keys** regularly (monthly recommended)
- **Monitor usage** on each platform's dashboard
- **Set spending limits** to avoid unexpected charges

### Production Setup:
- Use separate API keys for development vs production
- Set up environment-specific .env files
- Implement proper logging and monitoring
- Use rate limiting and error handling

---

## 📊 Cost Estimation

For typical development/testing:

| Service | Monthly Cost | Usage |
|---------|-------------|-------|
| **Hume AI** | Free-$99 | 1K-100K emotion detections |
| **HeyGen** | $99-$299 | 100-500 avatar sessions |
| **OpenAI** | $5-$20 | 100K-1M conversation tokens |
| **Total** | ~$100-$400 | Depends on usage |

### 💡 Cost-saving tips:
- Start with free tiers where available
- Use GPT-3.5 instead of GPT-4 for development
- Implement caching to reduce API calls
- Set usage alerts on all platforms