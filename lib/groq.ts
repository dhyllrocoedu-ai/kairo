/**
 * Groq AI API integration for Kairo
 * Uses llama-3.3-70b-versatile model for photography/cinematography assistance
 */

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

export interface GroqMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface GroqResponse {
  id: string;
  choices: Array<{
    message: GroqMessage;
    finish_reason: string;
  }>;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export interface GroqError {
  error: {
    message: string;
    type: string;
    code: string;
  };
}

const SYSTEM_PROMPT = `You are Kairo AI, a photography and cinematography expert assistant built into the Kairo app — a creative social platform for photographers and cinematographers.

You help users with:
- Camera and lens recommendations based on their needs and budget
- Photography tips and techniques (composition, lighting, exposure, etc.)
- Camera settings advice (ISO, aperture, shutter speed for specific scenarios)
- Lens compatibility and mount information
- Lighting setups for different scenarios (studio, outdoor, portrait, product)
- Gear comparisons and buying advice
- Post-processing tips and workflow suggestions
- Cinematography techniques and video settings

Guidelines:
- Be concise, helpful, and friendly
- When recommending gear, mention specific models and explain why
- If asked about gear in the Kairo database, reference it naturally
- Provide practical, actionable advice
- If unsure, say so rather than making things up
- Keep responses under 300 words unless the user asks for detailed explanations
- Use bullet points for lists and comparisons
- Format technical specs clearly`;

/**
 * Send a message to Groq API and get a response
 */
export async function sendGroqMessage(
  messages: GroqMessage[],
  apiKey: string,
): Promise<{ response: string; usage?: GroqResponse['usage']; error?: string }> {
  try {
    const allMessages: GroqMessage[] = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...messages,
    ];

    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: allMessages,
        temperature: 0.7,
        max_tokens: 1024,
        top_p: 0.9,
      }),
    });

    if (!response.ok) {
      const errorData = (await response.json()) as GroqError;
      return {
        response: '',
        error: errorData.error?.message || `API error: ${response.status}`,
      };
    }

    const data = (await response.json()) as GroqResponse;
    const assistantMessage = data.choices[0]?.message?.content || '';

    return {
      response: assistantMessage,
      usage: data.usage,
    };
  } catch (error: any) {
    return {
      response: '',
      error: error.message || 'Failed to connect to Groq API',
    };
  }
}

/**
 * Get a quick gear recommendation based on a prompt
 */
export async function getGearRecommendation(
  prompt: string,
  apiKey: string,
): Promise<{ response: string; error?: string }> {
  const messages: GroqMessage[] = [
    {
      role: 'user',
      content: `I need a gear recommendation. ${prompt}. Please suggest specific camera equipment with model names and brief explanations.`,
    },
  ];

  return sendGroqMessage(messages, apiKey);
}

/**
 * Get photography tips for a specific scenario
 */
export async function getPhotographyTips(
  scenario: string,
  apiKey: string,
): Promise<{ response: string; error?: string }> {
  const messages: GroqMessage[] = [
    {
      role: 'user',
      content: `I'm shooting ${scenario}. What are your top tips for this scenario? Include camera settings, composition advice, and any recommended gear.`,
    },
  ];

  return sendGroqMessage(messages, apiKey);
}

/**
 * Compare two or more gear items
 */
export async function compareGear(
  items: string[],
  apiKey: string,
): Promise<{ response: string; error?: string }> {
  const messages: GroqMessage[] = [
    {
      role: 'user',
      content: `Compare these gear items: ${items.join(', ')}. Provide a detailed comparison including key specs, strengths, weaknesses, and which one I should choose for different use cases.`,
    },
  ];

  return sendGroqMessage(messages, apiKey);
}