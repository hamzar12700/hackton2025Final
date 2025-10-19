import { GoogleGenerativeAI } from "@google/generative-ai";

export interface GeminiAnalysis {
  summary_en: string;
  summary_ur: string;
  abnormal_values: Array<{
    name: string;
    value: string;
    normal_range: string;
    status: 'high' | 'low';
  }>;
  doctor_questions: string[];
  food_advice: {
    foods_to_eat: string[];
    foods_to_avoid: string[];
  };
  home_remedies: string;
}

export const isGeminiApiKeyConfigured = (): boolean => {
  const apiKey = (import.meta as any).env.VITE_GEMINI_API_KEY;
  return !!apiKey && apiKey.trim() !== '';
};

export const analyzeReportWithGemini = async (
  fileUrl: string,
  fileType: string
): Promise<GeminiAnalysis> => {
  const apiKey = (import.meta as any).env.VITE_GEMINI_API_KEY;
  
  if (!apiKey) {
    throw new Error('Missing VITE_GEMINI_API_KEY environment variable');
  }

  try {
    // Initialize the Google Generative AI
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `You are a medical report analyzer. Analyze this medical report and provide:

1. A detailed summary in English
2. A detailed summary in Roman Urdu (use Roman script, not Urdu script)
3. List of abnormal values with their normal ranges
4. 3-5 questions the patient should ask their doctor
5. Food advice: foods to eat and avoid
6. Helpful home remedies (if applicable)

Format your response as JSON with these exact keys:
{
  "summary_en": "detailed English summary",
  "summary_ur": "detailed Roman Urdu summary",
  "abnormal_values": [{"name": "test name", "value": "current value", "normal_range": "normal range", "status": "high or low"}],
  "doctor_questions": ["question 1", "question 2", ...],
  "food_advice": {
    "foods_to_eat": ["food 1", "food 2", ...],
    "foods_to_avoid": ["food 1", "food 2", ...]
  },
  "home_remedies": "comma-separated list of home remedies"
}

IMPORTANT: Always include a disclaimer that this is for understanding only and not medical advice.`;

    let result;

    if (fileType.startsWith('image/')) {
      // For image files, convert base64 to blob and use as input
      const response = await fetch(fileUrl);
      const blob = await response.blob();
      const base64 = await blobToBase64(blob);
      
      // Extract base64 data (remove data:image/...;base64, prefix)
      const base64Data = base64.split(',')[1];
      
      result = await model.generateContent([
        prompt,
        {
          inlineData: {
            data: base64Data,
            mimeType: fileType
          }
        }
      ]);
    } else {
      // For text files or PDFs, just use the prompt
      result = await model.generateContent(prompt);
    }

    const response = await result.response;
    const text = response.text();

    // Parse JSON response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Invalid response format from Gemini');
    }

    const analysis = JSON.parse(jsonMatch[0]);
    return analysis;
  } catch (error) {
    console.error('Gemini analysis error:', error);
    throw error;
  }
};

const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};
