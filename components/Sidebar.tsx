import React, { useState } from 'react';
import { TechnicalIndicators } from '../types';

interface SidebarProps {
  onAnalyze: (symbol: string) => void;
  isLoading: boolean;
  indicators: TechnicalIndicators | null;
  currentPrice: number | null;
  symbol: string;
}

const Sidebar: React.FC<SidebarProps> = ({ onAnalyze, isLoading, indicators, currentPrice, symbol }) => {
  const [inputSymbol, setInputSymbol] = useState('AAPL');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputSymbol.trim()) {
      onAnalyze(inputSymbol.trim().toUpperCase());
    }
  };

  return (
    <div className="w-full md:w-80 bg-gray-800 border-r border-gray-700 flex flex-col h-full">
      <div className="p-6 border-b border-gray-700">
        <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400 mb-6">
          AlphaTrade AI
        </h1>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="symbol" className="block text-xs font-medium text-gray-400 mb-1 uppercase tracking-wider">
              Stock Symbol
            </label>
            <div className="relative">
              <input
                id="symbol"
                type="text"
                value={inputSymbol}
                onChange={(e) => setInputSymbol(e.target.value)}
                placeholder="e.g. NVDA"
                className="w-full bg-gray-900 text-white border border-gray-600 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder-gray-600"
              />
              <button
                type="submit"
                disabled={isLoading}
                className="absolute right-2 top-1.5 bg-emerald-600 hover:bg-emerald-500 text-white p-1.5 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>
        </form>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {indicators && currentPrice ? (
          <div className="space-y-6 animate-fade-in">
            <div className="text-center mb-6">
              <h2 className="text-4xl font-bold text-white">${currentPrice.toFixed(2)}</h2>
              <p className="text-sm text-gray-400 tracking-widest mt-1">{symbol}</p>
            </div>

            <div className="bg-gray-900 rounded-xl p-4 border border-gray-700">
              <h3 className="text-xs text-gray-500 uppercase font-bold mb-3">Momentum</h3>
              <div className="flex justify-between items-end mb-2">
                <span className="text-gray-300">RSI (14)</span>
                <span className={`text-xl font-mono font-bold ${
                  indicators.rsi > 70 ? 'text-red-400' : indicators.rsi < 30 ? 'text-emerald-400' : 'text-white'
                }`}>
                  {indicators.rsi.toFixed(2)}
                </span>
              </div>
              <div className="w-full bg-gray-700 h-1.5 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${
                    indicators.rsi > 70 ? 'bg-red-500' : indicators.rsi < 30 ? 'bg-emerald-500' : 'bg-blue-500'
                  }`}
                  style={{ width: `${indicators.rsi}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-[10px] text-gray-600 mt-1">
                <span>0</span>
                <span>30</span>
                <span>70</span>
                <span>100</span>
              </div>
            </div>

            <div className="bg-gray-900 rounded-xl p-4 border border-gray-700">
              <h3 className="text-xs text-gray-500 uppercase font-bold mb-3">Trend (MACD)</h3>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">MACD Line</span>
                  <span className="text-white font-mono">{indicators.macd.macdLine.toFixed(4)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Signal Line</span>
                  <span className="text-white font-mono">{indicators.macd.signalLine.toFixed(4)}</span>
                </div>
                <div className="border-t border-gray-800 pt-2 mt-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Histogram</span>
                    <span className={`font-mono font-bold ${indicators.macd.histogram > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {indicators.macd.histogram.toFixed(4)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center mt-10 opacity-30">
            <svg className="w-16 h-16 mx-auto text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
            </svg>
            <p className="text-sm">Ready to Analyze</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
