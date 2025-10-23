#!/bin/bash

echo "🦅 Setting up Jawn-GPT - Your Obnoxiously Philly AI!"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    echo "   Download from: https://nodejs.org/"
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18+ is required. Current version: $(node -v)"
    echo "   Please update Node.js from: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js $(node -v) is installed"

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✅ Dependencies installed successfully"

# Create environment file
echo ""
echo "🔧 Setting up environment variables..."
if [ ! -f .env.local ]; then
    echo "Creating .env.local file..."
    cat > .env.local << EOF
# OpenAI Configuration (REQUIRED)
# Get your API key from: https://platform.openai.com/api-keys
OPENAI_API_KEY=your-openai-api-key-here

# ElevenLabs Configuration (OPTIONAL - for better voice quality)
# Get your API key from: https://elevenlabs.io/app/settings/api-keys
ELEVENLABS_API_KEY=your-elevenlabs-api-key-here
ELEVENLABS_VOICE_ID=21m00Tcm4TlvDq8ikWAM

# Application Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
EOF

    echo "✅ .env.local file created"
    echo ""
    echo "⚠️  IMPORTANT: You need to add your API keys to .env.local"
    echo "   1. Get OpenAI API key from: https://platform.openai.com/api-keys"
    echo "   2. (Optional) Get ElevenLabs API key from: https://elevenlabs.io/app/settings/api-keys"
    echo "   3. Replace the placeholder values in .env.local"
    echo ""
else
    echo "✅ .env.local file already exists"
fi

# Build the project
echo ""
echo "🔨 Building project..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Build failed. Please check for errors above."
    exit 1
fi

echo "✅ Project built successfully"

# Start development server
echo ""
echo "🚀 Starting development server..."
echo "   The app will be available at: http://localhost:3000"
echo ""
echo "📝 Next steps:"
echo "   1. Add your API keys to .env.local"
echo "   2. Run 'npm run dev' to start development"
echo "   3. Open http://localhost:3000 in your browser"
echo "   4. Test both voice and text chat features!"
echo ""
echo "🦅 Go birds! Happy coding!"

# Uncomment the next line if you want to start the dev server automatically
# npm run dev
