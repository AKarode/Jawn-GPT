import OpenAI from 'openai'

if (!process.env.OPENAI_API_KEY) {
  throw new Error('OPENAI_API_KEY environment variable is required')
}

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

// Configuration optimized for GPT-5-nano and voice responses
export const CHAT_CONFIG = {
  model: 'gpt-5-nano',
  temperature: 0.9,
  max_tokens: 350, // Shorter for voice responses
  presence_penalty: 0.6,
  frequency_penalty: 0.0,
  stream: false,
}

export const TTS_CONFIG = {
  model: 'tts-1',
  voice: 'alloy', // Neutral voice that can be adjusted
  response_format: 'mp3',
  speed: 1.1, // Slightly faster for Philly accent feel
}
