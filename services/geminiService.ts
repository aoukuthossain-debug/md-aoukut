
import { GoogleGenAI, Type } from "@google/genai";

export async function generateDesignImage(prompt: string): Promise<string> {
  // Always initialize AI client inside functions to ensure latest API key is used
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Enhanced prompt for stencil-like or CNC-ready designs
  const enhancedPrompt = `High-contrast, professional, minimalist design of: ${prompt}. Solid black lines on a clean white background. Stencil style. No gradients, no shadows. Perfect for laser cutting or vinyl plotting.`;
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [{ text: enhancedPrompt }],
    },
    config: {
      imageConfig: {
        aspectRatio: "1:1"
      }
    }
  });

  // Iterating through all parts to find the image part as recommended
  if (response.candidates?.[0]?.content?.parts) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
  }
  
  throw new Error("No image data returned from Gemini");
}

export async function generateVectorData(prompt: string): Promise<string> {
  // Always initialize AI client inside functions to ensure latest API key is used
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const response = await ai.models.generateContent({
    // Use gemini-3-pro-preview for complex coding/SVG tasks
    model: "gemini-3-pro-preview",
    contents: `Generate a valid SVG string for a geometric pattern or a technical drawing based on the prompt: "${prompt}". 
    The SVG must be simple, using only <path> elements with absolute coordinates. 
    Wrap the output in a JSON object with a single key 'svg'. 
    Example: {"svg": "<svg>...</svg>"}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          svg: {
            type: Type.STRING,
            description: "A valid SVG string containing the vector path."
          }
        },
        required: ["svg"]
      }
    }
  });

  // Extracting text output using the .text property
  const data = JSON.parse(response.text || '{}');
  return data.svg;
}
