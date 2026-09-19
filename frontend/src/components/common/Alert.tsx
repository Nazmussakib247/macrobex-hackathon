import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle, Info, X } from 'lucide-react';
import { cn } from '../../lib/utils';

export type AlertType = 'warning' | 'error' | 'info' | 'success';

interface AlertProps {
  type?: AlertType;
  title?: string;
  children: React.ReactNode;
  onDismiss?: () => void;
  className?: string;
}

const typeConfig: Record<AlertType, { border: string; bg: string; text: string; icon: any }> = {
  warning: {
    border: 'border-amber-500/40',
    bg: 'bg-amber-500/10',
    text: 'text-amber-300',
    icon: AlertTriangle,
  },
  error: {
    border: 'border-rose-500/40',
    bg: 'bg-rose-500/10',
    text: 'text-rose-300',
    icon: AlertCircle,
  },
  info: {
    border: 'border-cyan-500/40',
    bg: 'bg-cyan-500/10',
    text: 'text-cyan-300',
    icon: Info,
  },
  success: {
    border: 'border-emerald-500/40',
    bg: 'bg-emerald-500/10',
    text: 'text-emerald-300',
    icon: CheckCircle,
  },
};

export const Alert: React.FC<AlertProps> = ({
  type = 'info',
  title,
  children,
  onDismiss,
  className,
}) => {
  const cfg = typeConfig[type];
  const Icon = cfg.icon;

  return (
    <div
      className={cn(
        'flex items-start gap-3 p-3.5 rounded-xl border text-xs sm:text-sm',
        cfg.bg,
        cfg.border,
        cfg.text,
        className
      )}
    >
      <Icon className="w-5 h-5 shrink-0 mt-0.5" />
      <div className="flex-1">
        {title && <h4 className="font-semibold text-slate-100 mb-0.5">{title}</h4>}
        <div className="text-slate-300 leading-relaxed">{children}</div>
      </div>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="text-slate-400 hover:text-slate-200 p-0.5 rounded transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
