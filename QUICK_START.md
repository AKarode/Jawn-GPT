# 🦅 Jawn-GPT - Quick Start Guide

## 🚀 Get Up and Running in 3 Steps

### Step 1: Setup Environment Variables

Run the automated setup script:
```bash
./create-env.sh
```

This creates a `.env.local` file with placeholder values.

### Step 2: Add Your OpenAI API Key

1. **Get an OpenAI API Key** (REQUIRED):
   - Go to: https://platform.openai.com/api-keys
   - Sign up or login
   - Click "Create new secret key"
   - Copy the key (starts with `sk-`)

2. **Edit `.env.local`**:
   ```bash
   # Open in your editor
   nano .env.local
   # OR
   code .env.local
   # OR
   open .env.local
   ```

3. **Replace the placeholder**:
   ```env
   OPENAI_API_KEY=sk-your-actual-key-here
   ```

4. **Save the file**

### Step 3: Run the App

```bash
npm run dev
```

Open your browser to: **http://localhost:3000**

## 🎤 How to Use

### Text Chat
1. Type your message in the input box
2. Press Enter or click Send
3. Jawn-GPT responds with Philly attitude!

### Voice Chat (Browser Permission Required)
1. Click and hold the microphone button
2. Speak your message
3. Release to send
4. Jawn-GPT responds with voice!

## ⚙️ Optional: Better Voice Quality

For superior voice quality, add ElevenLabs (FREE tier: 10k characters/month):

1. **Get ElevenLabs API Key**:
   - Go to: https://elevenlabs.io
   - Sign up (free)
   - Go to Profile → API Keys
   - Copy your key

2. **Update `.env.local`**:
   ```env
   ELEVENLABS_API_KEY=your-elevenlabs-key-here
   ELEVENLABS_VOICE_ID=ErXwobaYiN019PkySvjV
   ```

3. **Restart the dev server**:
   ```bash
   # Press Ctrl+C to stop, then
   npm run dev
   ```

4. **Toggle in app**: Click the settings in the audio player to switch between Web Speech API and ElevenLabs

## 🐛 Troubleshooting

### "No API key found" Error
- Make sure `.env.local` exists in the project root
- Verify your API key starts with `sk-`
- Restart the dev server after adding the key

### Voice Not Working
- **Chrome/Edge**: Best support for voice features
- **Safari**: Works but may need permissions
- **Firefox**: Limited speech recognition support
- Allow microphone access when prompted

### API Errors
- **"No response from AI"**: Check your API key is valid
- **Rate limit errors**: Wait a moment and try again
- **Cost concerns**: GPT-5-nano is the cheapest model (~$0.15/1M tokens)

## 💰 Cost Tracking

### FREE Tier Usage (with $5 OpenAI credit):
- **~10,000 messages** with GPT-5-nano
- **Voice input**: FREE (Web Speech API)
- **Voice output**: FREE (Web Speech API) or 10k chars/month (ElevenLabs free tier)
- **Hosting**: FREE on Vercel

### After Free Credits:
- **~$5/month** for moderate usage
- **~$10/month** with ElevenLabs upgrade

## 🎯 Next Steps

1. **Test the app** - Try both text and voice
2. **Deploy to Vercel** - See DEPLOYMENT.md
3. **Customize** - Adjust Philly personality in `src/lib/jawnGPTPrompt.ts`
4. **Share** - Let others experience your Philly AI!

## 📚 Full Documentation

- **README.md** - Complete feature list and tech stack
- **DEPLOYMENT.md** - Detailed deployment guide
- **setup.sh** - Automated full setup script

## 🦅 Quick Tips

- **Clear chat**: Click the refresh button in header
- **Toggle voice**: Click the speaker icon in header
- **Audio settings**: Open the audio player (bottom right when playing)
- **Keyboard shortcuts**: Space (play/pause), Escape (stop audio)

---

**Go birds! Your Jawn-GPT is ready to talk! 🦅**

