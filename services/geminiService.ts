
import { GoogleGenAI } from "@google/genai";
import { AnalysisResult } from "../types";

const getGeminiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY not found in environment variables");
  }
  return new GoogleGenAI({ apiKey });
};

export const streamStockAnalysis = async (
  data: AnalysisResult,
  onChunk: (text: string) => void
) => {
  const ai = getGeminiClient();
  
  // Format the last 10 days for the prompt
  const historyStr = data.recentHistory.map(d => 
    `Date: ${d.date}, Open: ${d.open}, High: ${d.high}, Low: ${d.low}, Close: ${d.close}, Vol: ${d.volume}`
  ).join('\n');

  const newsStr = data.news.map(n => `- [${n.sentiment}] ${n.title} (${n.source})`).join('\n');

  const prompt = `
    Role: You are a cynical, highly experienced Senior Wall Street Technical Trader. You do not mince words. You are direct, professional, and focused.
    
    Task: Analyze the technical and fundamental setup for ${data.symbol} based on the provided data.
    
    Input Data:
    1. Technical Indicators:
       - Price: ${data.currentPrice}
       - RSI (14): ${data.indicators.rsi.toFixed(2)}
       - MACD: Line ${data.indicators.macd.macdLine.toFixed(4)}, Signal ${data.indicators.macd.signalLine.toFixed(4)}, Hist ${data.indicators.macd.histogram.toFixed(4)}
    
    2. Algorithmic Prediction Model:
       - Forecast: ${data.prediction.direction.toUpperCase()} (Confidence: ${data.prediction.confidence}%)
       - Model Reasoning: ${data.prediction.reasoning}
    
    3. News & Sentiment (NLP Analysis):
       - Overall Sentiment: ${data.overallSentiment}
       - Headlines:
       ${newsStr}
    
    4. Recent Price Action (Last 10 Days):
    ${historyStr}
    
    Instructions:
    1. **Synthesize**: Combine the Technical signals with the News Sentiment. Do they align or diverge?
    2. **Critique the Model**: Do you agree with the Algorithmic Prediction (${data.prediction.direction})? Why or why not?
    3. **Verdict**: Provide a final trading stance.
    4. **Format**: Use Markdown. Start with a punchy summary. Use bullet points for key factors.
  `;

  try {
    const response = await ai.models.generateContentStream({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    for await (const chunk of response) {
      if (chunk.text) {
        onChunk(chunk.text);
      }
    }
  } catch (error) {
    console.error("Gemini stream error:", error);
    onChunk("\n\n**Error:** Unable to generate analysis at this time. Please check your API key or try again.");
  }
};
