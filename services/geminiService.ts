import { GoogleGenAI, Type } from "@google/genai";
import { EventType } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Helper to check if API key is present before making calls
const checkApiKey = () => {
  if (!apiKey) {
    throw new Error("API Key is missing. Please set the API_KEY environment variable.");
  }
};

export const generateTrainingPlan = async (focusArea: string, durationMinutes: number): Promise<string> => {
  checkApiKey();
  
  try {
    const prompt = `Create a structured soccer training session plan focusing on "${focusArea}". 
    The session is ${durationMinutes} minutes long. 
    Output the plan in Markdown format with clear sections for Warm-up, Main Drills, and Cool-down.
    Keep it concise and actionable for a coach.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Could not generate plan.";
  } catch (error) {
    console.error("Error generating training plan:", error);
    return "Error generating plan. Please try again.";
  }
};

export interface SuggestedFine {
  reason: string;
  amount: number;
}

export const suggestFineAmount = async (infractionDescription: string): Promise<SuggestedFine> => {
  checkApiKey();

  try {
    const prompt = `Suggest a reasonable fine amount (in dollars) for a soccer player who committed the following infraction: "${infractionDescription}".
    Consider professional standards but keep it realistic for a semi-pro club.
    Return ONLY a JSON object with properties: "reason" (a cleaned up short title) and "amount" (number).`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reason: { type: Type.STRING },
            amount: { type: Type.NUMBER },
          },
          required: ["reason", "amount"],
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as SuggestedFine;
  } catch (error) {
    console.error("Error suggesting fine:", error);
    return { reason: infractionDescription, amount: 10 }; // Fallback
  }
};
