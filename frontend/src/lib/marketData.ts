import type { CandlestickData, UTCTimestamp } from 'lightweight-charts';

export type ChartTimeframe = '1H' | '1D' | '1W' | '1M';

const timeframeConfig: Record<ChartTimeframe, { candleCount: number; intervalSeconds: number }> = {
  '1H': { candleCount: 12, intervalSeconds: 5 * 60 },
  '1D': { candleCount: 24, intervalSeconds: 60 * 60 },
  '1W': { candleCount: 42, intervalSeconds: 4 * 60 * 60 },
  '1M': { candleCount: 30, intervalSeconds: 24 * 60 * 60 },
};

const seededNoise = (index: number, salt: number): number => {
  const value = Math.sin((index + 1) * 12.9898 + salt * 78.233) * 43758.5453;
  return (value - Math.floor(value)) * 2 - 1;
};

const interpolatedPrice = (prices: number[], position: number): number => {
  const leftIndex = Math.min(Math.floor(position), prices.length - 2);
  const fraction = position - leftIndex;
  return prices[leftIndex] + (prices[leftIndex + 1] - prices[leftIndex]) * fraction;
};

export const generateSyntheticCandles = (
  prices: number[],
  timeframe: ChartTimeframe,
  endTime = Math.floor(Date.now() / 1000),
): CandlestickData<UTCTimestamp>[] => {
  const sourcePrices = prices.filter(price => Number.isFinite(price) && price > 0);
  if (sourcePrices.length < 2) return [];

  const { candleCount, intervalSeconds } = timeframeConfig[timeframe];
  const firstCandleTime = endTime - (candleCount - 1) * intervalSeconds;
  const step = (sourcePrices.length - 1) / Math.max(candleCount - 1, 1);

  return Array.from({ length: candleCount }, (_, index) => {
    const close = interpolatedPrice(sourcePrices, index * step);
    const previousClose = index === 0
      ? close * (1 - seededNoise(index, 1) * 0.002)
      : interpolatedPrice(sourcePrices, Math.max(0, index - 1) * step);
    const open = previousClose + (close - previousClose) * 0.35;
    const volatility = Math.max(close * 0.0015, Math.abs(close - open) * 0.8);

    return {
      time: (firstCandleTime + index * intervalSeconds) as UTCTimestamp,
      open,
      high: Math.max(open, close) + volatility * (0.65 + Math.abs(seededNoise(index, 2)) * 0.5),
      low: Math.min(open, close) - volatility * (0.65 + Math.abs(seededNoise(index, 3)) * 0.5),
      close,
    };
  });
};