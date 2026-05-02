

const GEMINI_API_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent'

export interface GeminiMessage {
  role: 'user' | 'model'
  parts: { text: string }[]
}

export interface GeminiResponse {
  text: string
  fromFallback: boolean
}

const FALLBACK_RESPONSES = [
  "I'm currently experiencing high demand. Please try again in a moment.",
  "I'm temporarily unavailable due to rate limits. Your message has been noted.",
  "Service is temporarily limited. I'll be back shortly!",
]

function getFallbackResponse(): string {
  return FALLBACK_RESPONSES[Math.floor(Math.random() * FALLBACK_RESPONSES.length)]
}

export async function generateAIResponse(
  messages: GeminiMessage[],
  systemPrompt?: string
): Promise<GeminiResponse> {
  const apiKey = process.env.GEMINI_API_KEY

  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    
    await new Promise((r) => setTimeout(r, 800))
    return {
      text: generateMockResponse(messages, systemPrompt),
      fromFallback: true,
    }
  }

  try {
    const contents: GeminiMessage[] = []

   
    if (systemPrompt) {
      contents.push({
        role: 'user',
        parts: [{ text: `System: ${systemPrompt}` }],
      })
      contents.push({
        role: 'model',
        parts: [{ text: 'Understood. I will follow these instructions.' }],
      })
    }

    contents.push(...messages)

    const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1024,
        },
      }),
    })

    if (response.status === 429) {
     
      console.warn('[Gemini] Rate limited, using fallback response')
      return { text: getFallbackResponse(), fromFallback: true }
    }

    if (!response.ok) {
      const err = await response.text()
      console.error('[Gemini] API error:', response.status, err)
      return { text: getFallbackResponse(), fromFallback: true }
    }

    const data = await response.json()
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? getFallbackResponse()
    return { text, fromFallback: false }
  } catch (error) {
    console.error('[Gemini] Network error:', error)
    return { text: getFallbackResponse(), fromFallback: true }
  }
}

function generateMockResponse(messages: GeminiMessage[], systemPrompt?: string): string {
  const lastMessage = messages[messages.length - 1]?.parts?.[0]?.text?.toLowerCase() ?? ''

  
  const isSupport = systemPrompt?.includes('Support Assistant') ?? false
  const hasShopify = systemPrompt?.includes('Shopify') ?? false
  const hasCRM = systemPrompt?.includes('CRM') ?? false

  const integrationNote = [
    hasShopify ? 'Shopify store data' : '',
    hasCRM ? 'CRM records' : '',
  ]
    .filter(Boolean)
    .join(' and ')

  const integrationSuffix = integrationNote
    ? ` I have access to your ${integrationNote}.`
    : ''

  
  if (
    lastMessage.match(/^(hi+|hey|hello|howdy|greetings|sup|yo)\b/) ||
    lastMessage === 'hii' ||
    lastMessage === 'hiii'
  ) {
    return isSupport
      ? `Hello! I'm your AI Support Assistant.${integrationSuffix} How can I help you today?`
      : `Hi there! I'm your AI Sales Assistant.${integrationSuffix} What can I help you with?`
  }


  if (
    lastMessage.includes('how are you') ||
    lastMessage.includes('how are u') ||
    lastMessage.includes('how r u') ||
    lastMessage.includes("what's up") ||
    lastMessage.includes('whats up')
  ) {
    return isSupport
      ? "I'm doing great and ready to help! I'm your AI Support Assistant. What issue can I assist you with today?"
      : "I'm doing well, thanks for asking! I'm your AI Sales Assistant and ready to help. What can I do for you?"
  }


  if (lastMessage.includes('price') || lastMessage.includes('cost') || lastMessage.includes('pricing')) {
    if (hasShopify) {
      return "Based on our Shopify store data, we offer three pricing tiers: Starter ($29/mo), Professional ($99/mo), and Enterprise (custom pricing). Would you like more details on any specific plan?"
    }
    return "I can help with pricing information. Could you let me know which product or service you're interested in?"
  }


  if (lastMessage.includes('order') || lastMessage.includes('purchase') || lastMessage.includes('buy')) {
    if (hasShopify) {
      return "I've queried our Shopify store. I can see recent orders and their statuses. Is there a specific order number you'd like me to look up?"
    }
    return "I can help with order-related questions. Do you have an order number handy?"
  }

  
  if (lastMessage.includes('customer') || lastMessage.includes('contact') || lastMessage.includes('client')) {
    if (hasCRM) {
      return "I've pulled up our CRM records. I can see customer profiles, interaction history, and deal pipeline. Which customer would you like to know more about?"
    }
    return "I can help with customer information. Could you provide more details about who you're looking for?"
  }


  if (lastMessage.includes('help') || lastMessage.includes('support') || lastMessage.includes('issue') || lastMessage.includes('problem')) {
    return isSupport
      ? `I'm here to help resolve your issue.${integrationSuffix} Could you describe the problem you're experiencing?`
      : `I'm here to help!${integrationSuffix} I can assist with product inquiries, order tracking, and customer data. What do you need?`
  }

  if (lastMessage.includes('thank') || lastMessage.includes('thanks') || lastMessage.includes('thx')) {
    return "You're welcome! Is there anything else I can help you with?"
  }

  if (lastMessage.match(/\b(bye|goodbye|see you|cya|later)\b/)) {
    return "Goodbye! Feel free to come back anytime. Have a great day!"
  }

  return isSupport
    ? `I understand. As your AI Support Assistant,${integrationSuffix ? ` with access to your${integrationSuffix},` : ''} I'm here to help resolve issues and answer questions. Could you provide more details so I can assist you better?`
    : `Got it! As your AI Sales Assistant,${integrationSuffix ? ` with access to your${integrationSuffix},` : ''} I can help with product information, customer data, and sales insights. What would you like to know?`
}
