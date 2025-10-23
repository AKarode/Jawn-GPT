# 🦅 Jawn-GPT - Your Obnoxiously Philly AI

A full-stack voice & text chatbot web application featuring "Jawn-GPT," an AI with authentic South Philadelphia personality. Talk or type to experience the real Philly attitude!

![Jawn-GPT Screenshot](https://via.placeholder.com/800x400/004C54/FFFFFF?text=JAWN-GPT)

## ✨ Features

- **🎤 Voice Input**: Hold the microphone button to speak (Web Speech API)
- **🔊 Voice Output**: Auto-play voice responses (Web Speech API or ElevenLabs)
- **💬 Text Chat**: Traditional typing interface
- **🦅 Philly Personality**: Authentic South Philly slang and attitude
- **📱 Mobile Responsive**: Works perfectly on all devices
- **⚡ Real-time**: Instant voice recognition and response
- **🎛️ Audio Controls**: Play, pause, stop, and queue management
- **🎨 Beautiful UI**: Eagles-inspired green theme

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- OpenAI API key (for GPT-5-nano)

### Installation

1. **Clone and setup:**
   ```bash
   git clone <repository-url>
   cd jawn-gpt
   npm install
   ```

2. **Environment Variables:**
   Create a `.env.local` file in the root directory:
   ```env
   # Required
   OPENAI_API_KEY=your-openai-api-key-here

   # Optional (for better voice quality)
   ELEVENLABS_API_KEY=your-elevenlabs-api-key-here
   ELEVENLABS_VOICE_ID=21m00Tcm4TlvDq8ikWAM
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🎯 How to Use

### Text Chat
1. Type your message in the input field
2. Press Enter or click Send
3. Jawn-GPT responds with Philly attitude!

### Voice Chat
1. Click and hold the microphone button (red when listening)
2. Speak your message clearly
3. Release to stop recording
4. Your speech is automatically transcribed and sent
5. Jawn-GPT responds with voice output!

### Voice Controls
- **Auto-play**: Toggle voice responses on/off in the header
- **ElevenLabs**: Switch between Web Speech API and ElevenLabs for better quality
- **Audio Player**: Fixed audio controls (auto-hides when not playing)
- **Keyboard Shortcuts**: Spacebar (play/pause), Escape (stop)

## 🏗️ Tech Stack

### Frontend
- **Next.js 14** (App Router)
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **Zustand** for state management
- **Lucide React** for icons

### Backend & APIs
- **Next.js API Routes** for serverless functions
- **OpenAI GPT-5-nano** for AI responses
- **Web Speech API** for voice input (FREE)
- **ElevenLabs API** for voice output (optional, free tier available)

### Voice Features
- **Speech Recognition**: Browser-native Web Speech API
- **Text-to-Speech**: Web Speech API or ElevenLabs
- **Audio Queue**: Prevents overlapping speech
- **Auto-silence**: Stops recording after 3 seconds of silence

## 🎨 Philly Personality

Jawn-GPT embodies authentic South Philadelphia culture:

### Language Patterns
- "Jawn" as universal noun (thing, person, place, idea)
- "Woofer" instead of water
- "Hoagie" never "sub"
- "Down the shore" for beach
- Drop "to be" - "needs fixed" not "needs to be fixed"

### Speech Style
- Starts with: "Yo,", "Aight look,", "Listen here,"
- Ends with: "go birds" (60%), "dickhead" (30%), natural Philly ending (10%)
- Opinionated about Philly sports, food, and local culture

## 🌐 Deployment

### Vercel (FREE)
1. Push code to GitHub
2. Connect to [Vercel](https://vercel.com)
3. Add environment variables:
   ```env
   OPENAI_API_KEY=your-key
   ELEVENLABS_API_KEY=your-key (optional)
   ELEVENLABS_VOICE_ID=your-voice-id (optional)
   ```
4. Deploy automatically!

### Cost Breakdown (Target: $0-5/month)

#### Option A: 100% FREE (Web Speech API)
- **Hosting**: Vercel Free Tier (100GB bandwidth)
- **LLM**: OpenAI GPT-5-nano (~$0.15 per 1M input tokens)
- **Voice Input**: Web Speech API (FREE)
- **Voice Output**: Web Speech API (FREE)
- **Total**: $0-5/month depending on usage

#### Option B: Better Quality (ElevenLabs Free Tier)
- **ElevenLabs**: Free tier (10,000 characters/month = ~30-50 messages)
- **Total**: $0-10/month depending on usage

## 🔧 Configuration

### Voice Settings
- **Speed**: 1.1x (faster for Philly energy)
- **Pitch**: 0.9x (lower for masculine tone)
- **Language**: en-US
- **Auto-play**: Enabled by default

### API Settings
- **Model**: GPT-5-nano (optimized for cost)
- **Temperature**: 0.9 (creative responses)
- **Max Tokens**: 350 (voice-friendly length)
- **History**: Last 10 messages for context

## 🐛 Troubleshooting

### Voice Not Working
1. **Check browser support**: Chrome, Edge, Safari (iOS)
2. **Allow microphone access**: Click the lock icon in address bar
3. **HTTPS required**: Voice APIs need secure connection
4. **Mobile issues**: Some mobile browsers have limited support

### Audio Quality Issues
1. **Switch to ElevenLabs**: Better natural voice quality
2. **Adjust voice settings**: Speed/pitch in audio player
3. **Check speakers**: Ensure audio output is working

### Performance Issues
1. **Clear chat history**: Reduces API costs
2. **Use shorter messages**: Voice responses work better with concise text
3. **Check network**: Stable connection needed for voice APIs

## 📱 Browser Support

| Feature | Chrome | Firefox | Safari | Edge |
|---------|--------|---------|--------|------|
| Text Chat | ✅ | ✅ | ✅ | ✅ |
| Voice Input | ✅ | ❌ | ✅ | ✅ |
| Voice Output | ✅ | ✅ | ✅ | ✅ |
| ElevenLabs | ✅ | ✅ | ✅ | ✅ |

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test voice features thoroughly
5. Submit a pull request

## 📄 License

MIT License - feel free to use this code for your own Philly AI projects!

## 🙏 Acknowledgments

- OpenAI for GPT-5-nano
- ElevenLabs for voice synthesis
- Philly community for the authentic attitude
- Eagles for the color scheme inspiration

---

**Go birds! 🦅**
