"use server";

import { chatModel } from "@/lib/gemini";

export async function getAIChatResponse(message: string, history: Array<{ role: 'user' | 'model', parts: [{ text: string }] }>) {
  try {
    // Check if model exists
    if (!chatModel) throw new Error("Modulul AI nu este inițializat.");

    const chat = chatModel.startChat({
      history: history,
    });

    const result = await chat.sendMessage(message);
    const response = await result.response;
    const text = response.text();

    if (!text) throw new Error("Răspuns gol primit de la AI.");
    
    return {
      success: true,
      text: text,
    };
  } catch (error: any) {
    console.error("AI Chat Error Detail:", error);
    // Return the error message so the UI can show what's wrong
    return {
      success: false,
      text: `Eroare AI: ${error.message || "Problemă necunoscută"}. Te rog să reverifici conexiunea sau cheia API.`,
    };
  }
}
