
export interface StockCandle {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface TechnicalIndicators {
  rsi: number;
  macd: {
    macdLine: number;
    signalLine: number;
    histogram: number;
  };
}

export type SentimentType = 'Positive' | 'Negative' | 'Neutral';
export type PredictionType = 'Bullish' | 'Bearish' | 'Neutral';

export interface NewsItem {
  id: string;
  title: string;
  source: string;
  time: string;
  sentiment: SentimentType;
}

export interface MarketPrediction {
  direction: PredictionType;
  confidence: number;
  reasoning: string;
}

export interface AnalysisResult {
  symbol: string;
  currentPrice: number;
  changePercent: number;
  indicators: TechnicalIndicators;
  recentHistory: StockCandle[];
  news: NewsItem[];
  overallSentiment: SentimentType;
  prediction: MarketPrediction;
}
