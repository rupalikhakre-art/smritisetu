import React from 'react';

interface BilingualTextProps {
  primary: string;
  regional: string;
  primaryClass?: string;
  regionalClass?: string;
  className?: string;
}

export const BilingualText: React.FC<BilingualTextProps> = ({
  primary,
  regional,
  primaryClass = "text-xl md:text-2xl font-bold text-stone-900",
  regionalClass = "text-base md:text-lg text-amber-800/90 font-medium",
  className = "flex flex-col gap-0.5",
}) => {
  return (
    <div className={className}>
      <span className={primaryClass}>{primary}</span>
      <span className={regionalClass}>{regional}</span>
    </div>
  );
};
