import React from 'react';
import { cn } from '../../lib/utils';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hoverEffect?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className,
  onClick,
  hoverEffect = false,
}) => {
  return (
    <div
      onClick={onClick}
      className={cn(
        'bg-slate-900/90 border border-slate-800/80 rounded-xl p-4 shadow-sm backdrop-blur-sm transition-all',
        hoverEffect && 'hover:border-slate-700 hover:bg-slate-900 cursor-pointer',
        className
      )}
    >
      {children}
    </div>
  );
};
