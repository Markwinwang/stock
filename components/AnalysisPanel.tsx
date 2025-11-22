
import React, { useEffect, useRef } from 'react';
import { AnalysisResult, PredictionType, SentimentType } from '../types';

interface AnalysisPanelProps {
  text: string;
  loading: boolean;
  analysisData: AnalysisResult | null;
}

const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ text, loading, analysisData }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [text]);

  const renderText = (raw: string) => {
    return raw.split('\n').map((line, idx) => {
      if (line.startsWith('### ')) {
        return <h3 key={idx} className="text-lg font-bold text-emerald-400 mt-4 mb-2">{line.replace('### ', '')}</h3>;
      }
      if (line.startsWith('**') && line.endsWith('**')) {
         return <strong key={idx} className="block text-white mt-2 mb-1">{line.replace(/\*\*/g, '')}</strong>
      }
      if (line.startsWith('- ')) {
        return <li key={idx} className="ml-4 text-gray-300 list-disc pl-2 mb-1">{line.replace('- ', '')}</li>;
      }
      if (line.trim() === '') {
        return <div key={idx} className="h-2"></div>;
      }
      return <p key={idx} className="text-gray-300 mb-1 leading-relaxed">{line}</p>;
    });
  };

  const getPredictionColor = (p: PredictionType) => {
    if (p === 'Bullish') return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
    if (p === 'Bearish') return 'text-red-400 bg-red-400/10 border-red-400/20';
    return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
  };

  const getSentimentIcon = (s: SentimentType) => {
    if (s === 'Positive') return '🟢';
    if (s === 'Negative') return '🔴';
    return '⚪';
  };

  return (
    <div className="bg-gray-800 rounded-lg border border-gray-700 flex flex-col h-full shadow-inner overflow-hidden">
      {/* Header */}
      <div className="p-3 border-b border-gray-700 bg-gray-800/90 backdrop-blur sticky top-0 z-10 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-indigo-500/20 rounded-md">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
          <h3 className="font-semibold text-gray-100">AI Agent Intelligence</h3>
        </div>
        {loading && (
          <div className="flex items-center gap-2">
             <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
            </span>
            <span className="text-xs text-indigo-400 animate-pulse">Processing...</span>
          </div>
        )}
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 font-mono text-sm bg-gray-900/50">
        
        {/* Agent Dashboard Summary */}
        {analysisData && !loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 animate-fade-in">
             {/* Prediction Card */}
             <div className={`p-4 rounded-lg border ${getPredictionColor(analysisData.prediction.direction)}`}>
                <div className="text-xs opacity-70 uppercase tracking-wider mb-1">Model Forecast (3-Day)</div>
                <div className="text-2xl font-bold flex items-center gap-2">
                  {analysisData.prediction.direction.toUpperCase()}
                  <span className="text-sm opacity-80 font-normal">({analysisData.prediction.confidence}% Conf)</span>
                </div>
                <div className="text-xs mt-2 opacity-80 border-t border-dashed border-current pt-2">
                  {analysisData.prediction.reasoning}
                </div>
             </div>

             {/* News Sentiment Card */}
             <div className="p-4 rounded-lg border border-gray-700 bg-gray-800">
                <div className="text-xs text-gray-400 uppercase tracking-wider mb-1">News Sentiment</div>
                <div className="text-xl font-bold text-white flex items-center gap-2 mb-2">
                  {getSentimentIcon(analysisData.overallSentiment)} {analysisData.overallSentiment}
                </div>
                <div className="space-y-1">
                   {analysisData.news.slice(0,2).map(n => (
                     <div key={n.id} className="text-xs text-gray-400 truncate flex gap-1">
                       <span className={n.sentiment === 'Positive' ? 'text-green-500' : n.sentiment === 'Negative' ? 'text-red-500' : 'text-gray-500'}>●</span>
                       {n.title}
                     </div>
                   ))}
                </div>
             </div>
          </div>
        )}

        {/* Analysis Text */}
        <div className="prose prose-invert max-w-none">
          {!text && !loading && !analysisData && (
            <div className="flex flex-col items-center justify-center text-gray-500 opacity-50 py-10">
               <p>Awaiting data stream...</p>
            </div>
          )}
          {renderText(text)}
        </div>
        <div ref={bottomRef} />
      </div>
    </div>
  );
};

export default AnalysisPanel;
