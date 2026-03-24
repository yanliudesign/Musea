import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export interface SearchResult {
  name: string;
  city: string;
  country: string;
  coordinates: [number, number];
  mapsUrl: string;
  description: string;
}

export async function searchMuseum(query: string): Promise<SearchResult | null> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Find the precise location and details for the museum: "${query}". 
      Return the data in JSON format with the following fields: 
      name, city, country, longitude (number), latitude (number), mapsUrl (the Google Maps link), description (brief).`,
      config: {
        tools: [{ googleMaps: {} }],
        // Note: responseMimeType: "application/json" is NOT allowed with googleMaps tool
      },
    });

    const text = response.text;
    
    // Extract JSON from the response text (Gemini might wrap it in markdown)
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const data = JSON.parse(jsonMatch[0]);
      
      // Extract maps URL from grounding chunks if available, otherwise use the one from JSON
      const mapsUrl = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.[0]?.maps?.uri || data.mapsUrl;

      return {
        name: data.name,
        city: data.city,
        country: data.country,
        coordinates: [data.longitude, data.latitude],
        mapsUrl: mapsUrl,
        description: data.description
      };
    }

    return null;
  } catch (error) {
    console.error("Error searching museum:", error);
    return null;
  }
}
