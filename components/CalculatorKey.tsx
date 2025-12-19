
import React from 'react';

interface CalculatorKeyProps {
  label: string | React.ReactNode;
  onClick: () => void;
  variant?: 'number' | 'operator' | 'action' | 'scientific';
  className?: string;
}

const CalculatorKey: React.FC<CalculatorKeyProps> = ({ label, onClick, variant = 'number', className = '' }) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'operator':
        return 'bg-blue-600 hover:bg-blue-500 text-white font-bold';
      case 'action':
        return 'bg-slate-700 hover:bg-slate-600 text-slate-100 font-semibold';
      case 'scientific':
        return 'bg-slate-800 hover:bg-slate-700 text-blue-300 text-sm font-medium';
      default:
        return 'bg-slate-800/50 hover:bg-slate-700 text-slate-200 font-medium';
    }
  };

  return (
    <button
      onClick={onClick}
      className={`h-14 md:h-16 rounded-xl transition-all active:scale-95 flex items-center justify-center shadow-sm ${getVariantStyles()} ${className}`}
    >
      {label}
    </button>
  );
};

export default CalculatorKey;
