
import { GoogleGenAI, Type } from "@google/genai";
import type { Question } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const responseSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      name: {
        type: Type.STRING,
        description: 'El nombre del bien o mercado. Ej: Pan',
      },
      event: {
        type: Type.STRING,
        description: 'La descripción del evento económico que afecta al mercado.',
      },
      correct: {
        type: Type.STRING,
        description: 'La dirección correcta del desplazamiento: "izquierda", "derecha", o "no-mueve".',
      },
      explanation: {
        type: Type.STRING,
        description: 'Una breve y clara explicación económica del porqué del desplazamiento y sus consecuencias en precio y cantidad de equilibrio.',
      },
      curve: {
        type: Type.STRING,
        description: 'La curva que se desplaza principalmente: "demanda" o "oferta".',
      }
    },
    required: ['name', 'event', 'correct', 'explanation', 'curve']
  }
};

export async function generateQuestions(count: number): Promise<Question[]> {
  try {
    const prompt = `Genera ${count} preguntas únicas y variadas para un quiz de microeconomía sobre desplazamientos de las curvas de oferta y demanda. Cada pregunta debe describir un evento económico y preguntar hacia dónde se desplaza una de las curvas. Incluye tanto desplazamientos de oferta como de demanda, y hacia la izquierda y derecha. No incluyas eventos donde la curva no se mueva. Proporciona una explicación clara para cada una. Sigue estrictamente el esquema JSON proporcionado.`;
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: responseSchema,
        temperature: 1,
      },
    });

    const jsonText = response.text.trim();
    const questions = JSON.parse(jsonText);
    
    // Basic validation
    if (!Array.isArray(questions) || questions.length === 0) {
        throw new Error("Invalid response format from API.");
    }
    
    return questions as Question[];

  } catch (error) {
    console.error("Error generating questions with Gemini:", error);
    throw new Error("Failed to fetch questions from the generative model.");
  }
}
