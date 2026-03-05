import { GoogleGenAI, Type } from "@google/genai";
import { NoteChunk } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function processHandwrittenPDF(file: File): Promise<NoteChunk[]> {
  const base64Data = await new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });

  const prompt = `
    You are an expert at reading handwritten notes. 
    Please extract all the text from this PDF. 
    Group the text into logical chunks (paragraphs or sections).
    For each chunk, provide the page number it was found on.
    Return the result as a JSON array of objects.
    Include a confidence score (0.0 to 1.0) for each chunk based on how legible the handwriting is.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          parts: [
            { text: prompt },
            { inlineData: { data: base64Data, mimeType: "application/pdf" } }
          ]
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              text: { type: Type.STRING },
              pageNumber: { type: Type.NUMBER },
              confidence: { type: Type.NUMBER }
            },
            required: ["text", "pageNumber"]
          }
        }
      }
    });

    const results = JSON.parse(response.text || "[]");
    return results.map((r: any, i: number) => ({
      id: `chunk-${Date.now()}-${i}`,
      text: r.text,
      pageNumber: r.pageNumber || 1,
      confidence: r.confidence || 0.9
    }));
  } catch (error) {
    console.error("OCR Error:", error);
    // Fallback to demo data if OCR fails or for very large files
    return [];
  }
}

export async function generateAnswer(question: string, context: NoteChunk[]) {
  if (context.length === 0) {
    return {
      text: "I don’t have enough information in the uploaded notes to answer this question. Please ensure you have uploaded and processed your notes correctly.",
      sources: []
    };
  }

  const contextText = context.map(c => `[Page ${c.pageNumber}]: ${c.text}`).join('\n\n');
  
  const prompt = `
    You are an AI study assistant called NoteMind AI. 
    Your task is to answer the user's question based ONLY on the provided handwritten note extracts.
    
    If the answer is not contained in the context, say exactly: "I don’t have enough information in the uploaded notes."
    
    Context from notes:
    ${contextText}
    
    User Question: ${question}
    
    Answer the question clearly and concisely. If you use information from a specific page, mention it.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ parts: [{ text: prompt }] }],
    });

    return {
      text: response.text || "Sorry, I couldn't generate an answer.",
      sources: context
    };
  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      text: "There was an error processing your request with the AI model.",
      sources: []
    };
  }
}

// Simple mock for vector search (similarity search)
export function findRelevantChunks(question: string, chunks: NoteChunk[]): NoteChunk[] {
  if (chunks.length === 0) return [];

  const keywords = question.toLowerCase()
    .replace(/[?.,!]/g, '')
    .split(' ')
    .filter(w => w.length > 2);
  
  // If no good keywords, return the most "confident" chunks as a fallback
  if (keywords.length === 0) {
    return chunks.sort((a, b) => b.confidence - a.confidence).slice(0, 3);
  }

  const scored = chunks.map(chunk => {
    let score = 0;
    const text = chunk.text.toLowerCase();
    keywords.forEach(word => {
      if (text.includes(word)) score += 1;
    });
    // Boost score by confidence
    score = score * (0.5 + chunk.confidence);
    return { chunk, score };
  });

  const relevant = scored
    .filter(s => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .map(s => s.chunk)
    .slice(0, 4);

  // If still no matches, return top 2 chunks anyway to give LLM a chance
  if (relevant.length === 0) {
    return chunks.slice(0, 2);
  }

  return relevant;
}
