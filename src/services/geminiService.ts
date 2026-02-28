import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface Exercise {
  id: string;
  name: string;
  description: string;
  muscles: string[];
  sets: string;
  reps: string;
  imageUrl: string;
}

export interface DayRoutine {
  day: number;
  title: string;
  focus: string;
  exercises: Exercise[];
}

export const generateRoutine = async (level: string): Promise<DayRoutine[]> => {
  const prompt = `Genera una rutina de gimnasio semanal de 5 días para un nivel ${level}.
  Distribución:
  Día 1: Pecho y tríceps
  Día 2: Espalda y bíceps
  Día 3: Piernas completas
  Día 4: Hombros y abdomen
  Día 5: Full body opcional
  
  Para cada día, incluye 5-6 ejercicios.
  Para cada ejercicio, proporciona: nombre, descripción técnica detallada, músculos trabajados, series y repeticiones recomendadas para nivel ${level}.
  También proporciona una URL de imagen de placeholder de alta calidad de unsplash o similar que represente el ejercicio.
  
  Responde estrictamente en formato JSON.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            day: { type: Type.NUMBER },
            title: { type: Type.STRING },
            focus: { type: Type.STRING },
            exercises: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  description: { type: Type.STRING },
                  muscles: { type: Type.ARRAY, items: { type: Type.STRING } },
                  sets: { type: Type.STRING },
                  reps: { type: Type.STRING },
                  imageUrl: { type: Type.STRING },
                },
                required: ["id", "name", "description", "muscles", "sets", "reps", "imageUrl"],
              },
            },
          },
          required: ["day", "title", "focus", "exercises"],
        },
      },
      tools: [{ googleSearch: {} }] // Using search grounding for better exercise data
    },
  });

  try {
    return JSON.parse(response.text || "[]");
  } catch (e) {
    console.error("Error parsing routine:", e);
    return [];
  }
};
