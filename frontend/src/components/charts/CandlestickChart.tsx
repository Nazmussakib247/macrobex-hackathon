import React, { useEffect, useRef, useState } from 'react';
import {
  CandlestickSeries,
  ColorType,
  CrosshairMode,
  createChart,
  type CandlestickData,
  type IChartApi,
  type ISeriesApi,
  type MouseEventParams,
  type Time,
  type UTCTimestamp,
} from 'lightweight-charts';

interface CandlestickChartProps {
  data: CandlestickData<UTCTimestamp>[];
  currency?: string;
}

interface TooltipData {
  x: number;
  y: number;
  candle: CandlestickData<Time>;
}

export const CandlestickChart: React.FC<CandlestickChartProps> = ({ data, currency = 'BDT' }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const [tooltip, setTooltip] = useState<TooltipData | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      autoSize: true,
      layout: {
        background: { type: ColorType.Solid, color: '#020617' },
        textColor: '#94a3b8',
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
        fontSize: 10,
      },
      grid: {
        vertLines: { color: 'rgba(51, 65, 85, 0.22)' },
        horzLines: { color: 'rgba(51, 65, 85, 0.35)' },
      },
      crosshair: { mode: CrosshairMode.Normal },
      rightPriceScale: { borderColor: '#1e293b', textColor: '#94a3b8' },
      timeScale: { borderColor: '#1e293b', timeVisible: true, secondsVisible: false },
    });
    const series = chart.addSeries(CandlestickSeries, {
      upColor: '#34d399',
      downColor: '#fb7185',
      borderVisible: false,
      wickUpColor: '#34d399',
      wickDownColor: '#fb7185',
      priceLineVisible: true,
      lastValueVisible: true,
    });

    chartRef.current = chart;
    seriesRef.current = series;

    const handleCrosshairMove = (param: MouseEventParams<Time>) => {
      if (!param.point || !param.time || !containerRef.current) {
        setTooltip(null);
        return;
      }

      const candle = param.seriesData.get(series);
      if (!candle || !('open' in candle) || !('high' in candle) || !('low' in candle) || !('close' in candle)) {
        setTooltip(null);
        return;
      }

      const bounds = containerRef.current.getBoundingClientRect();
      setTooltip({
        x: Math.min(Math.max(param.point.x + 12, 8), bounds.width - 168),
        y: Math.min(Math.max(param.point.y + 12, 8), bounds.height - 92),
        candle,
      });
    };

    chart.subscribeCrosshairMove(handleCrosshairMove);

    return () => {
      chart.unsubscribeCrosshairMove(handleCrosshairMove);
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, []);

  useEffect(() => {
    seriesRef.current?.setData(data);
    chartRef.current?.timeScale().fitContent();
    setTooltip(null);
  }, [data]);

  return (
    <div ref={containerRef} className="relative h-48 sm:h-64 w-full overflow-hidden rounded-xl border border-slate-800/80 bg-slate-950/80 p-1">
      {tooltip && (
        <div
          className="pointer-events-none absolute z-10 min-w-40 rounded border border-slate-700 bg-slate-900/95 px-2.5 py-2 text-[10px] font-mono text-slate-300 shadow-xl"
          style={{ left: tooltip.x, top: tooltip.y }}
        >
          <div className="mb-1 text-slate-500">Synthetic OHLC ({currency})</div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-0.5">
            <span>O {tooltip.candle.open.toFixed(2)}</span>
            <span>H {tooltip.candle.high.toFixed(2)}</span>
            <span>L {tooltip.candle.low.toFixed(2)}</span>
            <span>C {tooltip.candle.close.toFixed(2)}</span>
          </div>
        </div>
      )}
    </div>
  );
};