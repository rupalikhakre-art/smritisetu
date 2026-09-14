import React from 'react';

interface WarmCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hoverable?: boolean;
}

export const WarmCard: React.FC<WarmCardProps> = ({
  children,
  className = '',
  onClick,
  hoverable = false,
}) => {
  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-2xl border border-warm-border p-6 shadow-warm transition-all duration-200 ${
        hoverable ? 'hover:shadow-warm-hover hover:border-amber-400 cursor-pointer' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
};
