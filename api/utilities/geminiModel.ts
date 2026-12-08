import { GoogleGenerativeAI } from "@google/generative-ai";

interface IMessage {
  role: "user" | "model"; // Gemini uses "model" instead of "assistant"
  content: string;
}

interface IGeminiOptions {
  model?: string;
  messages: IMessage[];
  temperature?: number;
  maxOutputTokens?: number; // Different parameter name than OpenAI
}

// Initialize Gemini client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

// Default model (gemini-1.5-pro-latest is current as of mid-2024)
const DEFAULT_MODEL = "gemini-1.5-pro-latest";

/**
 * Calls Google Gemini API
 * @param payload Request parameters
 * @returns Promise resolving to the model's reply or null on error
 */
const generateContent = async (payload: IGeminiOptions): Promise<string | null> => {
  if (!process.env.GEMINI_API_KEY) {
    console.error("Gemini API key is missing");
    return null;
  }

  try {
    // Get the generative model
    const model = genAI.getGenerativeModel({
      model: payload.model || DEFAULT_MODEL,
      generationConfig: {
        temperature: payload.temperature ?? 0.7,
        maxOutputTokens: payload.maxOutputTokens,
      },
    });

    // Gemini expects alternating user/model messages
    const chat = model.startChat({
      history: payload.messages.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.content }],
      })),
    });

    // Get the last user message
    const lastUserMessage = payload.messages
      .filter(m => m.role === "user")
      .pop()?.content || "";

    const result = await chat.sendMessage(lastUserMessage);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Gemini API error:", error);
    return null;
  }
};

export { generateContent, IGeminiOptions, IMessage };