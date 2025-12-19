
import React from 'react';
import { Calculation } from '../types';
import { Brain, Trash2 } from 'lucide-react';

interface HistoryItemProps {
  calc: Calculation;
  onExplain: (calc: Calculation) => void;
  onDelete: (id: string) => void;
  onApply: (expr: string) => void;
}

const HistoryItem: React.FC<HistoryItemProps> = ({ calc, onExplain, onDelete, onApply }) => {
  return (
    <div className="group p-3 mb-2 rounded-lg bg-slate-800/30 border border-slate-700/50 hover:border-blue-500/50 transition-colors">
      <div className="flex justify-between items-start mb-1">
        <button 
            onClick={() => onApply(calc.expression)}
            className="text-xs text-slate-400 hover:text-blue-400 transition-colors mono text-left"
        >
          {calc.expression}
        </button>
        <button 
          onClick={() => onDelete(calc.id)}
          className="text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <Trash2 size={14} />
        </button>
      </div>
      <div className="flex justify-between items-center">
        <span className="text-lg font-bold text-slate-100 mono">{calc.result}</span>
        <button
          onClick={() => onExplain(calc)}
          className="flex items-center gap-1 px-2 py-1 text-[10px] uppercase tracking-wider bg-blue-900/40 text-blue-300 rounded hover:bg-blue-800/60 transition-colors"
        >
          <Brain size={12} />
          Explain
        </button>
      </div>
    </div>
  );
};

export default HistoryItem;
