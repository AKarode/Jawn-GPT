#!/bin/bash

echo "🦅 Creating .env.local file for Jawn-GPT..."
echo ""

# Check if .env.local already exists
if [ -f .env.local ]; then
    echo "⚠️  .env.local already exists!"
    read -p "Do you want to overwrite it? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Cancelled. Your existing .env.local file was not modified."
        exit 0
    fi
fi

# Create .env.local file
cat > .env.local << 'EOF'
# OpenAI Configuration (REQUIRED)
# Get your API key from: https://platform.openai.com/api-keys
OPENAI_API_KEY=your-openai-api-key-here

# ElevenLabs Configuration (OPTIONAL - for better voice quality)
# Get your API key from: https://elevenlabs.io/app/settings/api-keys
# Free tier: 10,000 characters/month (~30-50 messages)
ELEVENLABS_API_KEY=your-elevenlabs-api-key-here

# ElevenLabs Voice ID (OPTIONAL)
# Find voice IDs in your ElevenLabs dashboard or use these popular ones:
# - 21m00Tcm4TlvDq8ikWAM (Rachel - Female, neutral)
# - ErXwobaYiN019PkySvjV (Antoni - Male, deep)
# - VR6AewLTigWG4xSOukaG (Arnold - Male, strong)
# - pNInz6obpgDQGcFmaJgB (Adam - Male, neutral)
# - 29vD33N1CtxCmqQRPOHJ (Drew - Male, well-rounded)
ELEVENLABS_VOICE_ID=21m00Tcm4TlvDq8ikWAM

# Application Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
EOF

echo "✅ .env.local file created successfully!"
echo ""
echo "📝 NEXT STEPS:"
echo ""
echo "1️⃣  Get your OpenAI API key:"
echo "    👉 Go to: https://platform.openai.com/api-keys"
echo "    👉 Sign up/login to OpenAI"
echo "    👉 Click 'Create new secret key'"
echo "    👉 Copy the key (starts with 'sk-')"
echo ""
echo "2️⃣  Edit the .env.local file:"
echo "    👉 Open .env.local in your editor"
echo "    👉 Replace 'your-openai-api-key-here' with your actual key"
echo "    👉 Save the file"
echo ""
echo "3️⃣  (OPTIONAL) Get ElevenLabs API key for better voice:"
echo "    👉 Go to: https://elevenlabs.io"
echo "    👉 Sign up for free account"
echo "    👉 Go to Profile → API Keys"
echo "    👉 Copy your API key"
echo "    👉 Update ELEVENLABS_API_KEY in .env.local"
echo ""
echo "4️⃣  Start the development server:"
echo "    👉 Run: npm run dev"
echo "    👉 Open: http://localhost:3000"
echo ""
echo "🦅 Go birds! Your Jawn-GPT will be ready to talk!"
echo ""

