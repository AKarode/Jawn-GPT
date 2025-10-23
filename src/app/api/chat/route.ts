import { NextRequest, NextResponse } from 'next/server'
import { openai, CHAT_CONFIG } from '@/lib/openai'
import { JAWN_GPT_SYSTEM_PROMPT } from '@/lib/jawnGPTPrompt'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { messages, conversationHistory = [] } = body

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: 'Messages array is required' },
        { status: 400 }
      )
    }

    // Keep only last 10 messages for context (cost optimization)
    const recentHistory = conversationHistory.slice(-10)

    // Build messages array with system prompt and conversation history
    const allMessages = [
      { role: 'system', content: JAWN_GPT_SYSTEM_PROMPT },
      ...recentHistory.map((msg: any) => ({
        role: msg.role,
        content: msg.content,
      })),
      ...messages,
    ]

    const completion = await openai.chat.completions.create({
      ...CHAT_CONFIG,
      messages: allMessages,
    })

    // Handle both streaming and non-streaming responses
    if ('choices' in completion) {
      const response = completion.choices[0]?.message?.content

      if (!response) {
        return NextResponse.json(
          { error: 'No response from AI' },
          { status: 500 }
        )
      }

      // Return response with usage data for monitoring
      return NextResponse.json({
        message: response,
        usage: completion.usage,
        model: CHAT_CONFIG.model,
      })
    } else {
      return NextResponse.json(
        { error: 'Streaming response not supported' },
        { status: 500 }
      )
    }

  } catch (error) {
    console.error('Chat API error:', error)

    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
