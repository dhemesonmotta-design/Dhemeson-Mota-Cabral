import { GoogleGenAI, Type } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const modelName = 'gemini-3-flash-preview';

/**
 * Generates a creative description for a restaurant based on its name and category.
 */
export const generateRestaurantDescription = async (name: string, category: string, keywords: string): Promise<string> => {
  try {
    const prompt = `Crie uma descrição curta, atraente e comercial (máximo de 300 caracteres) para um restaurante chamado "${name}" que serve comida do tipo "${category}".
    Inclua os seguintes pontos chave se possível: ${keywords}.
    O tom deve ser profissional mas convidativo, similar ao usado em aplicativos de delivery como iFood.`;

    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 } // Speed over depth
      }
    });

    return response.text?.trim() || "Descrição indisponível no momento.";
  } catch (error) {
    console.error("Error generating description:", error);
    return "Não foi possível gerar a descrição automaticamente. Por favor, escreva manualmente.";
  }
};

/**
 * Suggests menu items based on the restaurant category.
 */
export const suggestMenu = async (category: string, count: number = 5): Promise<Array<{ name: string; description: string; price: number }>> => {
  try {
    const prompt = `Sugira ${count} pratos populares para um restaurante da categoria "${category}".
    Retorne APENAS um JSON array.
    Cada item deve ter:
    - name (nome do prato)
    - description (breve descrição apetitosa)
    - price (um valor numérico sugerido em Reais, apenas o número)
    `;

    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    name: { type: Type.STRING },
                    description: { type: Type.STRING },
                    price: { type: Type.NUMBER }
                }
            }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    
    // The response is guaranteed to be JSON due to responseMimeType
    const items = JSON.parse(text);
    return items;
  } catch (error) {
    console.error("Error suggesting menu:", error);
    return [];
  }
};
