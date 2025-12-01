import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AnalysisResult } from "../types";

// Helper to clean base64 string
const cleanBase64 = (base64String: string) => {
  return base64String.replace(/^data:image\/(png|jpg|jpeg|webp|heic);base64,/, "");
};

// Helper to clean JSON string from markdown
const cleanJSON = (text: string) => {
  return text.replace(/```json\n?|\n?```/g, "").trim();
};

// Define the response schema
const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    isAi: {
      type: Type.BOOLEAN,
      description: "True if the image is likely AI-generated, False if likely real/human-made."
    },
    confidence: {
      type: Type.NUMBER,
      description: "Confidence score between 0 and 100 representing probability of being AI generated."
    },
    verdict: {
      type: Type.STRING,
      description: "A short verdict title (e.g., 'Altamente Provável ser IA', 'Provavelmente Real')."
    },
    reasoning: {
      type: Type.STRING,
      description: "Detailed explanation of why this verdict was reached in Portuguese."
    },
    indicators: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of specific visual artifacts or clues found (e.g., 'Mãos distorcidas', 'Iluminação incoerente')."
    }
  },
  required: ["isAi", "confidence", "verdict", "reasoning", "indicators"]
};

// Function to retrieve API Key safely for both local and production (Netlify) environments
const getApiKey = (): string | undefined => {
  // 1. Try Vite environment variable (Netlify sets this if prefixed with VITE_)
  // @ts-ignore
  if (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_KEY) {
    // @ts-ignore
    return import.meta.env.VITE_API_KEY;
  }
  
  // 2. Try standard process.env (Node.js or other bundlers)
  if (typeof process !== 'undefined' && process.env?.API_KEY) {
    return process.env.API_KEY;
  }

  return undefined;
};

export const analyzeImage = async (base64Image: string, mimeType: string = "image/jpeg"): Promise<AnalysisResult> => {
  const apiKey = getApiKey();

  if (!apiKey) {
    throw new Error("API Key não encontrada. Verifique se VITE_API_KEY está configurada no Netlify.");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  const prompt = `
    Você é um especialista forense digital e investigador de Inteligência Artificial.
    Analise a imagem fornecida minuciosamente. Procure por:
    1. Texturas de pele excessivamente lisas ou plásticas.
    2. Anomalias em mãos, dedos, dentes ou olhos (assimetria pupilar).
    3. Texto sem sentido ou gibberish no fundo.
    4. Iluminação inconsistente ou sombras que não fazem sentido físico.
    5. Padrões de fundo repetitivos ou estruturas arquitetônicas que se fundem.
    6. Artefatos de compressão típicos de geradores de imagem.
    
    Responda em PORTUGUÊS.
    Classifique se a imagem é gerada por IA ou Real.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: mimeType,
              data: cleanBase64(base64Image)
            }
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        temperature: 0.4 
      }
    });

    const text = response.text;
    if (!text) throw new Error("O modelo não retornou texto.");
    
    const cleanedText = cleanJSON(text);
    return JSON.parse(cleanedText) as AnalysisResult;

  } catch (error: any) {
    console.error("Gemini Analysis Error:", error);
    // Return a cleaner error message to the UI
    if (error.message && error.message.includes("400")) {
      throw new Error("Erro na requisição (400). A imagem pode estar corrompida ou formato inválido.");
    }
    if (error.message && error.message.includes("403")) {
      throw new Error("Erro de permissão (403). Verifique se sua API Key é válida.");
    }
    throw new Error(error.message || "Falha ao processar a resposta da IA");
  }
};