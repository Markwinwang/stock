
import { NewsItem, SentimentType } from '../types';

// Mock news templates
const HEADLINES = [
  { text: "{symbol} reports stronger than expected earnings", sentiment: 'Positive' },
  { text: "Analysts downgrade {symbol} amid market uncertainty", sentiment: 'Negative' },
  { text: "{symbol} announces new strategic partnership", sentiment: 'Positive' },
  { text: "Regulatory concerns loom over {symbol}", sentiment: 'Negative' },
  { text: "{symbol} CEO speaks on future growth", sentiment: 'Neutral' },
  { text: "Market volatility impacts {symbol} share price", sentiment: 'Negative' },
  { text: "{symbol} unveils breakthrough technology", sentiment: 'Positive' },
  { text: "Trading volume spikes for {symbol}", sentiment: 'Neutral' },
];

const SOURCES = ["Bloomberg", "Reuters", "CNBC", "Financial Times", "MarketWatch"];

export const fetchStockNews = async (symbol: string): Promise<{ news: NewsItem[], overallSentiment: SentimentType }> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 400));

  const newsCount = 3 + Math.floor(Math.random() * 3);
  const news: NewsItem[] = [];
  let sentimentScore = 0;

  for (let i = 0; i < newsCount; i++) {
    const template = HEADLINES[Math.floor(Math.random() * HEADLINES.length)];
    const sentiment = template.sentiment as SentimentType;
    
    // Add some randomness to sentiment for the same headline to simulate NLP nuance
    let finalSentiment = sentiment;
    if (Math.random() > 0.8) finalSentiment = 'Neutral';

    if (finalSentiment === 'Positive') sentimentScore += 1;
    if (finalSentiment === 'Negative') sentimentScore -= 1;

    news.push({
      id: `news-${i}`,
      title: template.text.replace('{symbol}', symbol),
      source: SOURCES[Math.floor(Math.random() * SOURCES.length)],
      time: `${Math.floor(Math.random() * 24)}h ago`,
      sentiment: finalSentiment
    });
  }

  let overallSentiment: SentimentType = 'Neutral';
  if (sentimentScore > 0) overallSentiment = 'Positive';
  if (sentimentScore < 0) overallSentiment = 'Negative';

  return { news, overallSentiment };
};
