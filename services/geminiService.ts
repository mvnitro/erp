import { GoogleGenAI } from "@google/genai";
import { getDashboardData } from './apiService';

// FIX: Initialize GoogleGenAI with apiKey from process.env as per guidelines.
// The API key must be obtained exclusively from the environment variable.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getBillingInsights(
  userQuestion: string
): Promise<string> {
  const model = "gemini-2.5-flash";
  
  // Fetch data from our API service
  const data = await getDashboardData();

  const prompt = `
    Você é um analista financeiro especialista em sistemas ERP para construção civil.
    Com base nos seguintes dados em formato JSON, responda à pergunta do usuário de forma concisa e útil.
    Traduza os nomes das chaves e valores de status para português em sua resposta para que o usuário entenda.

    Pergunta do Usuário: "${userQuestion}"

    Dados:
    - Propostas: ${JSON.stringify(data.proposals)}
    - RDOs (Relatórios Diários de Obra, que incluem o valor da medição): ${JSON.stringify(data.rdos)}
    - Pedidos: ${JSON.stringify(data.orders)}
    - Notas Fiscais: ${JSON.stringify(data.invoices)}

    Forneça uma resposta clara e direta.
  `;

  try {
    const response = await ai.models.generateContent({
        model: model,
        contents: prompt
    });
    
    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to get insights from AI assistant.");
  }
}
