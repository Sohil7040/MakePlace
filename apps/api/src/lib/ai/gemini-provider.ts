import { GoogleGenAI } from '@google/genai';

let aiInstance: GoogleGenAI | null = null;

export function getGeminiAI(): GoogleGenAI {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not configured in environment variables');
    }
    aiInstance = new GoogleGenAI({ apiKey });
  }
  return aiInstance;
}

export async function generateJSON<T>(prompt: string, fallbackData?: T): Promise<T> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    if (fallbackData) return fallbackData;
    throw new Error('GEMINI_API_KEY missing and no fallback provided');
  }

  try {
    const ai = getGeminiAI();
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    
    const jsonPrompt = `${prompt}\n\nIMPORTANT: Return ONLY valid JSON without markdown wrapping or code blocks.`;
    
    const response = await ai.models.generateContent({
      model,
      contents: jsonPrompt,
    });

    const text = response.text || '';
    const cleanedText = text
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    return JSON.parse(cleanedText) as T;
  } catch (error) {
    console.error('Gemini JSON Generation Error:', error);
    if (fallbackData) return fallbackData;
    throw error;
  }
}

export async function generateText(prompt: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return "AI service is offline or GEMINI_API_KEY is not configured.";
  }

  try {
    const ai = getGeminiAI();
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });

    return response.text || '';
  } catch (error) {
    console.error('Gemini Text Generation Error:', error);
    return `AI Generation Error: ${error instanceof Error ? error.message : 'Unknown error'}`;
  }
}
