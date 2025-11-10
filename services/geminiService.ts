// Serviço para integração com Google Gemini API

// Função para obter a chave da API Gemini
// Prioridade: 1. Chave do usuário (localStorage) 2. Variável de ambiente
const getGeminiApiKey = (): string | null => {
  // 1. Tentar obter a chave configurada pelo usuário (prioridade máxima)
  if (typeof window !== 'undefined') {
    const userKey = localStorage.getItem('user-gemini-api-key');
    if (userKey && userKey.trim() && userKey !== 'PLACEHOLDER_API_KEY') {
      return userKey.trim();
    }
  }

  // 2. Tentar variáveis de ambiente (fallback)
  if (import.meta.env.VITE_GEMINI_API_KEY && import.meta.env.VITE_GEMINI_API_KEY !== 'PLACEHOLDER_API_KEY') {
    return import.meta.env.VITE_GEMINI_API_KEY;
  }
  if ((process.env as any).GEMINI_API_KEY && (process.env as any).GEMINI_API_KEY !== 'PLACEHOLDER_API_KEY') {
    return (process.env as any).GEMINI_API_KEY;
  }
  
  return null;
};

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

export interface GeminiResponse {
  success: boolean;
  text?: string;
  error?: string;
}

export const geminiService = {
  // Gerar conteúdo usando Gemini
  generateContent: async (prompt: string): Promise<GeminiResponse> => {
    try {
      const apiKey = getGeminiApiKey();
      
      if (!apiKey || apiKey === 'PLACEHOLDER_API_KEY') {
        return {
          success: false,
          error: 'API Key do Gemini não configurada. Vá para Configurações para adicionar sua chave.',
        };
      }

      const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt,
                },
              ],
            },
          ],
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return {
          success: false,
          error: errorData.error?.message || 'Erro ao gerar conteúdo',
        };
      }

      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!text) {
        return {
          success: false,
          error: 'Resposta vazia da API',
        };
      }

      return {
        success: true,
        text,
      };
    } catch (error) {
      console.error('Erro ao chamar Gemini API:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao conectar com a API',
      };
    }
  },

  // Gerar sugestões de metas
  generateGoalSuggestions: async (userPreferences?: string): Promise<string[]> => {
    const prompt = userPreferences
      ? `Sugira 5 metas pessoais ou em grupo baseadas nas preferências: ${userPreferences}. Retorne apenas uma lista numerada, uma sugestão por linha.`
      : 'Sugira 5 metas pessoais ou em grupo úteis e alcançáveis. Retorne apenas uma lista numerada, uma sugestão por linha.';

    const result = await geminiService.generateContent(prompt);

    if (!result.success || !result.text) {
      return [];
    }

    // Parse da resposta
    const lines = result.text
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0 && /^\d+[\.\)]?\s+/.test(line))
      .map(line => line.replace(/^\d+[\.\)]?\s+/, ''))
      .slice(0, 5);

    return lines;
  },

  // Gerar descrição de meta
  generateGoalDescription: async (goalName: string, goalType: string): Promise<string | null> => {
    const prompt = `Gere uma descrição curta e motivacional (máximo 2 frases) para a meta: "${goalName}" do tipo "${goalType}".`;

    const result = await geminiService.generateContent(prompt);

    if (!result.success || !result.text) {
      return null;
    }

    return result.text.trim();
  },

  // Analisar progresso da meta
  analyzeGoalProgress: async (goalName: string, checkInsCount: number, target: number): Promise<string | null> => {
    const progress = (checkInsCount / target) * 100;
    const prompt = `Analise o progresso da meta "${goalName}": ${checkInsCount} de ${target} check-ins realizados (${progress.toFixed(0)}%). Forneça uma análise motivacional curta (2-3 frases).`;

    const result = await geminiService.generateContent(prompt);

    if (!result.success || !result.text) {
      return null;
    }

    return result.text.trim();
  },
};

