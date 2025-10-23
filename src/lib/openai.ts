import OpenAI from 'openai'

const apiKey = process.env.OPENAI_API_KEY || process.env.OPEN_API_KEY

if (!apiKey) {
  throw new Error('Missing OpenAI API key. Set OPENAI_API_KEY or OPEN_API_KEY')
}

export const openai = new OpenAI({
  apiKey,
})

// Configuration optimized for GPT-5-nano and voice responses
export const CHAT_CONFIG = {
  model: 'gpt-5-nano',
  // Note: GPT-5-nano only supports temperature=1.0 (default)
  max_completion_tokens: 350, // Shorter for voice responses (changed from max_tokens for GPT-5-nano)
  stream: false,
}

export const TTS_CONFIG = {
  model: 'tts-1',
  voice: 'alloy', // Neutral voice that can be adjusted
  response_format: 'mp3',
  speed: 1.1, // Slightly faster for Philly accent feel
}
