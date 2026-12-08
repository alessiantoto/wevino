"use server";

import { headers } from "next/headers";
import { chatModel } from "@/lib/gemini";
import { rateLimiters, getClientIpFromHeaders, checkRateLimit } from "@/lib/ratelimit";

export async function getAIChatResponse(message: string, history: Array<{ role: 'user' | 'model', parts: [{ text: string }] }>) {
  try {
    const headersList = await headers();
    const ip = getClientIpFromHeaders(headersList);
    const { allowed } = await checkRateLimit(rateLimiters.reviews, ip, 'reviews');
    if (!allowed) {
      return { success: false, text: "Too many messages sent. Please try again in a few minutes." };
    }

    const cleanMessage = String(message || '').trim().slice(0, 1000);
    if (!cleanMessage) {
      return { success: false, text: "Message cannot be empty." };
    }

    const safeHistory = Array.isArray(history)
      ? history
          .slice(-10)
          .filter((h) => h && (h.role === 'user' || h.role === 'model') && Array.isArray(h.parts) && h.parts[0]?.text)
          .map((h) => ({
            role: h.role,
            parts: [{ text: String(h.parts[0].text).slice(0, 1500) }] as [{ text: string }],
          }))
      : [];

    if (!chatModel) throw new Error("AI module is not initialized.");

    const chat = chatModel.startChat({
      history: safeHistory,
    });

    const result = await chat.sendMessage(cleanMessage);
    const response = await result.response;
    const text = response.text();

    if (!text) throw new Error("Empty response received from AI.");

    return {
      success: true,
      text: text,
    };
  } catch (error: any) {
    console.error("AI Chat Error Detail:", error);
    return {
      success: false,
      text: "The wine sommelier assistant is temporarily unavailable. Please try again in a moment.",
    };
  }
}
