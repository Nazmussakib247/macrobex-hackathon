import React from 'react';
import { Card } from './Card';
import { cn } from '../../lib/utils';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | React.ReactNode;
  subtitle?: string;
  change?: number;
  changePeriod?: string;
  icon?: React.ReactNode;
  variant?: 'default' | 'cyan' | 'emerald' | 'amber';
  onClick?: () => void;
  actionText?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  change,
  changePeriod = '24h',
  icon,
  onClick,
  actionText,
}) => {
  const isPositive = change !== undefined ? change >= 0 : undefined;

  return (
    <Card onClick={onClick} hoverEffect={Boolean(onClick)}>
      <div className="flex items-start justify-between">
        <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">{title}</span>
        {icon && <div className="text-slate-400 p-1.5 bg-slate-800/80 rounded-lg">{icon}</div>}
      </div>

      <div className="mt-2.5 flex items-baseline justify-between">
        <div className="text-xl sm:text-2xl font-bold text-slate-100 tracking-tight">{value}</div>
        {change !== undefined && (
          <div
            className={cn(
              'inline-flex items-center text-xs font-semibold px-1.5 py-0.5 rounded',
              isPositive
                ? 'text-emerald-400 bg-emerald-500/10'
                : 'text-rose-400 bg-rose-500/10'
            )}
          >
            {isPositive ? (
              <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
            ) : (
              <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />
            )}
            {isPositive ? '+' : ''}
            {change.toFixed(2)}%
          </div>
        )}
      </div>

      {(subtitle || actionText) && (
        <div className="mt-2 flex items-center justify-between text-xs text-slate-400 border-t border-slate-800/60 pt-2">
          {subtitle && <span>{subtitle}</span>}
          {change !== undefined && !subtitle && <span>vs {changePeriod}</span>}
          {actionText && <span className="text-cyan-400 font-medium hover:underline">{actionText} →</span>}
        </div>
      )}
    </Card>
  );
};
