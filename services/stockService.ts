
import { StockCandle, TechnicalIndicators, MarketPrediction, PredictionType } from '../types';

// Helper to calculate Simple Moving Average
const calculateSMA = (data: number[], period: number): number[] => {
  const sma: number[] = [];
  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) {
      sma.push(NaN);
      continue;
    }
    const slice = data.slice(i - period + 1, i + 1);
    const sum = slice.reduce((a, b) => a + b, 0);
    sma.push(sum / period);
  }
  return sma;
};

// Helper to calculate Exponential Moving Average
const calculateEMA = (data: number[], period: number): number[] => {
  const k = 2 / (period + 1);
  const ema: number[] = [];
  
  // Start with SMA
  let initialSMA = 0;
  for(let i=0; i<period; i++) {
      initialSMA += data[i];
  }
  initialSMA /= period;

  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) {
      ema.push(NaN);
    } else if (i === period - 1) {
      ema.push(initialSMA);
    } else {
      ema.push(data[i] * k + ema[i - 1] * (1 - k));
    }
  }
  return ema;
};

export const calculateRSI = (closes: number[], period: number = 14): number => {
  if (closes.length < period + 1) return 50;

  let gains = 0;
  let losses = 0;

  for (let i = closes.length - period; i < closes.length; i++) {
    const diff = closes[i] - closes[i - 1];
    if (diff >= 0) gains += diff;
    else losses += Math.abs(diff);
  }

  const avgGain = gains / period;
  const avgLoss = losses / period;

  if (avgLoss === 0) return 100;
  
  const rs = avgGain / avgLoss;
  return 100 - (100 / (1 + rs));
};

export const calculateMACD = (closes: number[]): { macdLine: number; signalLine: number; histogram: number } => {
  const ema12 = calculateEMA(closes, 12);
  const ema26 = calculateEMA(closes, 26);

  const macdLineSeries: number[] = [];
  for(let i=0; i<closes.length; i++) {
      if (!isNaN(ema12[i]) && !isNaN(ema26[i])) {
          macdLineSeries.push(ema12[i] - ema26[i]);
      } else {
          macdLineSeries.push(NaN);
      }
  }
  
  // We need the valid MACD values to calculate the Signal Line (EMA9 of MACD)
  const validMacdValues = macdLineSeries.filter(v => !isNaN(v));
  if (validMacdValues.length < 9) {
      return { macdLine: 0, signalLine: 0, histogram: 0 };
  }
  
  const signalLineSeries = calculateEMA(validMacdValues, 9);
  
  const currentMACD = validMacdValues[validMacdValues.length - 1];
  const currentSignal = signalLineSeries[signalLineSeries.length - 1];
  
  return {
    macdLine: currentMACD,
    signalLine: currentSignal,
    histogram: currentMACD - currentSignal
  };
};

// Mock Data Generator to simulate yfinance
export const generateMockData = (symbol: string, days: number = 100): StockCandle[] => {
  const data: StockCandle[] = [];
  let price = Math.random() * 100 + 50; // Random start price
  if (symbol.toUpperCase() === 'BTC') price = 65000;
  if (symbol.toUpperCase() === 'NVDA') price = 900;

  const now = new Date();
  const startDate = new Date();
  startDate.setDate(now.getDate() - days);

  for (let i = 0; i < days; i++) {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + i);
    
    // Random walk
    const change = (Math.random() - 0.5) * (price * 0.05); 
    const open = price;
    const close = price + change;
    const high = Math.max(open, close) + Math.random() * (price * 0.02);
    const low = Math.min(open, close) - Math.random() * (price * 0.02);
    const volume = Math.floor(Math.random() * 1000000) + 500000;

    data.push({
      date: date.toISOString().split('T')[0],
      open: Number(open.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      close: Number(close.toFixed(2)),
      volume
    });

    price = close;
  }
  return data;
};

// New Prediction Model Logic
export const predictTrend = (indicators: TechnicalIndicators, recentCandles: StockCandle[]): MarketPrediction => {
  const { rsi, macd } = indicators;
  let score = 0;

  // RSI Logic
  if (rsi < 30) score += 2; // Oversold -> Bullish
  else if (rsi > 70) score -= 2; // Overbought -> Bearish
  else if (rsi > 50) score += 0.5;
  else score -= 0.5;

  // MACD Logic
  if (macd.histogram > 0) score += 1;
  else score -= 1;
  
  if (macd.macdLine > macd.signalLine) score += 1; // Bullish crossover active
  else score -= 1;

  // Recent Price Action Logic (Last 3 days)
  const last3 = recentCandles.slice(-3);
  if (last3.length === 3) {
    if (last3[2].close > last3[0].close) score += 1;
    else score -= 1;
  }

  // Determine Verdict
  let direction: PredictionType = 'Neutral';
  let confidence = 50;
  let reasoning = "Mixed signals from indicators.";

  if (score >= 2.5) {
    direction = 'Bullish';
    confidence = Math.min(95, 60 + score * 5);
    reasoning = "RSI and MACD indicate upward momentum.";
  } else if (score <= -2.5) {
    direction = 'Bearish';
    confidence = Math.min(95, 60 + Math.abs(score) * 5);
    reasoning = "Overbought conditions or negative momentum detected.";
  } else {
    direction = 'Neutral';
    confidence = 60 - Math.abs(score) * 5;
    reasoning = "Market is consolidating with no clear trend.";
  }

  return {
    direction,
    confidence: Math.floor(confidence),
    reasoning
  };
};
