
import React, { useState, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import StockChart from './components/StockChart';
import AnalysisPanel from './components/AnalysisPanel';
import { generateMockData, calculateRSI, calculateMACD, predictTrend } from './services/stockService';
import { fetchStockNews } from './services/newsService';
import { streamStockAnalysis } from './services/geminiService';
import { StockCandle, TechnicalIndicators, AnalysisResult } from './types';

const App: React.FC = () => {
  const [symbol, setSymbol] = useState<string>('AAPL');
  const [stockData, setStockData] = useState<StockCandle[]>([]);
  const [indicators, setIndicators] = useState<TechnicalIndicators | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [analysisText, setAnalysisText] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleAnalyze = useCallback(async (newSymbol: string) => {
    setIsLoading(true);
    setSymbol(newSymbol);
    setAnalysisText(''); // Clear previous analysis
    setAnalysisResult(null);
    
    // 1. Get Stock Data & News in parallel (Simulate Network)
    const [data, newsData] = await Promise.all([
       new Promise<StockCandle[]>(resolve => {
          setTimeout(() => resolve(generateMockData(newSymbol, 150)), 600);
       }),
       fetchStockNews(newSymbol)
    ]);
    
    setStockData(data);

    // 2. Calculate Indicators
    const closes = data.map(d => d.close);
    const rsi = calculateRSI(closes);
    const macd = calculateMACD(closes);
    setIndicators({ rsi, macd });

    // 3. Run Prediction Model
    const recentHistory = data.slice(-10);
    const prediction = predictTrend({ rsi, macd }, recentHistory);

    // 4. Prepare AI Payload
    const currentPrice = closes[closes.length - 1];
    const fullAnalysisData: AnalysisResult = {
      symbol: newSymbol,
      currentPrice,
      changePercent: ((currentPrice - data[data.length - 2].close) / data[data.length - 2].close) * 100,
      indicators: { rsi, macd },
      recentHistory,
      news: newsData.news,
      overallSentiment: newsData.overallSentiment,
      prediction
    };

    setAnalysisResult(fullAnalysisData);

    // 5. Stream AI Analysis
    await streamStockAnalysis(fullAnalysisData, (chunk) => {
      setAnalysisText(prev => prev + chunk);
    });
    
    setIsLoading(false);
  }, []);

  return (
    <div className="flex flex-col md:flex-row h-screen bg-gray-900 text-gray-100 overflow-hidden font-sans">
      {/* Sidebar: Controls & Stats */}
      <Sidebar 
        symbol={symbol}
        onAnalyze={handleAnalyze}
        isLoading={isLoading}
        indicators={indicators}
        currentPrice={stockData.length > 0 ? stockData[stockData.length - 1].close : null}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Gradient Overlay for aesthetic */}
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-900 to-indigo-900/20 pointer-events-none z-0"></div>

        <div className="p-4 md:p-6 flex-1 flex flex-col gap-6 z-10 h-full">
          
          {/* Top: Chart Area */}
          <div className="flex-[3] min-h-0 bg-gray-800/80 backdrop-blur-sm rounded-xl border border-gray-700 shadow-lg overflow-hidden">
            {stockData.length > 0 ? (
              <StockChart data={stockData} symbol={symbol} />
            ) : (
              <div className="h-full w-full flex flex-col items-center justify-center text-gray-500">
                <p className="text-lg font-medium">Waiting for data...</p>
                <p className="text-sm opacity-70">Enter a ticker on the left to start.</p>
              </div>
            )}
          </div>

          {/* Bottom: AI Analysis */}
          <div className="flex-[2] min-h-0">
             <AnalysisPanel 
                text={analysisText} 
                loading={isLoading} 
                analysisData={analysisResult}
             />
          </div>

        </div>
      </div>
    </div>
  );
};

export default App;
