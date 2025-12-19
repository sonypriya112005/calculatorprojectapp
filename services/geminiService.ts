
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getMathExplanation = async (expression: string, result: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Explain the calculation: ${expression} = ${result}. Provide a brief, clear step-by-step breakdown and any interesting mathematical context.`,
      config: {
        systemInstruction: "You are a friendly, expert mathematics tutor. Keep explanations concise but thorough.",
        temperature: 0.7,
      },
    });
    return response.text || "I couldn't generate an explanation at this time.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Error connecting to AI tutor. Please try again later.";
  }
};

export const solveWordProblem = async (problem: string): Promise<{ result: string, explanation: string }> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: problem,
      config: {
        systemInstruction: "You are a professional math solver. Analyze the text provided, extract the math problem, solve it accurately, and return a JSON response.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            result: { type: Type.STRING, description: "The final numerical or algebraic result." },
            explanation: { type: Type.STRING, description: "Detailed step-by-step solution steps." }
          },
          required: ["result", "explanation"]
        }
      },
    });
    
    const data = JSON.parse(response.text || '{}');
    return {
      result: data.result || "No result found",
      explanation: data.explanation || "No explanation provided"
    };
  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      result: "Error",
      explanation: "Failed to solve the problem. Please check your query."
    };
  }
};
