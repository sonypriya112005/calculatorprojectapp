
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  History, 
  Settings, 
  Maximize2, 
  Minimize2, 
  Brain, 
  Sparkles, 
  X, 
  ChevronRight,
  Eraser,
  Delete,
  Info
} from 'lucide-react';
import CalculatorKey from './components/CalculatorKey';
import HistoryItem from './components/HistoryItem';
import { Calculation, CalcMode } from './types';
import { evaluateExpression } from './utils/mathUtils';
import { getMathExplanation, solveWordProblem } from './services/geminiService';

const App: React.FC = () => {
  const [display, setDisplay] = useState('0');
  const [expression, setExpression] = useState('');
  const [mode, setMode] = useState<CalcMode>(CalcMode.STANDARD);
  const [history, setHistory] = useState<Calculation[]>([]);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [isExplaining, setIsExplaining] = useState(false);
  const [aiProblem, setAiProblem] = useState('');
  const [isSolving, setIsSolving] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  // Focus ref for AI input
  const aiInputRef = useRef<HTMLTextAreaElement>(null);

  const handleNumber = (num: string) => {
    if (display === '0' || display === 'Error') {
      setDisplay(num);
    } else {
      setDisplay(display + num);
    }
  };

  const handleOperator = (op: string) => {
    if (display === 'Error') return;
    setDisplay(display + op);
  };

  const clear = () => {
    setDisplay('0');
    setExpression('');
  };

  const backspace = () => {
    if (display.length === 1 || display === 'Error') {
      setDisplay('0');
    } else {
      setDisplay(display.slice(0, -1));
    }
  };

  const calculate = useCallback(() => {
    const result = evaluateExpression(display);
    if (result !== "Error") {
      const newCalc: Calculation = {
        id: Date.now().toString(),
        expression: display,
        result,
        timestamp: Date.now()
      };
      setHistory(prev => [newCalc, ...prev].slice(0, 50));
      setDisplay(result);
    } else {
      setDisplay("Error");
    }
  }, [display]);

  const handleExplain = async (calc: Calculation) => {
    setIsExplaining(true);
    setExplanation(null);
    const text = await getMathExplanation(calc.expression, calc.result);
    setExplanation(text);
    setIsExplaining(false);
  };

  const handleSolveAI = async () => {
    if (!aiProblem.trim()) return;
    setIsSolving(true);
    const { result, explanation: aiExpl } = await solveWordProblem(aiProblem);
    setDisplay(result);
    setExplanation(aiExpl);
    setIsSolving(false);
  };

  const handleApplyHistory = (expr: string) => {
    setDisplay(expr);
    setShowHistory(false);
  };

  const deleteHistory = (id: string) => {
    setHistory(prev => prev.filter(c => c.id !== id));
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col md:flex-row items-center justify-center p-4 md:p-8 gap-6 overflow-hidden">
      
      {/* Sidebar: History (Visible on Desktop, Toggleable on Mobile) */}
      <div className={`fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-sm md:static md:bg-transparent md:backdrop-blur-none transition-all duration-300 ${showHistory ? 'opacity-100' : 'opacity-0 pointer-events-none md:opacity-100 md:pointer-events-auto'} w-full md:w-80 h-full max-h-[90vh] overflow-y-auto`}>
        <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-6 h-full flex flex-col shadow-2xl">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <History size={20} className="text-blue-400" />
              History
            </h2>
            <button onClick={() => setShowHistory(false)} className="md:hidden text-slate-400 hover:text-white">
              <X size={24} />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto pr-2">
            {history.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 text-center px-4">
                <Info size={32} className="mb-2 opacity-20" />
                <p className="text-sm">Your calculation history will appear here.</p>
              </div>
            ) : (
              history.map(calc => (
                <HistoryItem 
                  key={calc.id} 
                  calc={calc} 
                  onExplain={handleExplain} 
                  onDelete={deleteHistory}
                  onApply={handleApplyHistory}
                />
              ))
            )}
          </div>
        </div>
      </div>

      {/* Main Calculator */}
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-[2.5rem] p-6 shadow-2xl relative flex flex-col h-[700px] md:h-auto">
        
        {/* Toggle Mode & UI Controls */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex bg-slate-800 p-1 rounded-full gap-1">
            <button 
              onClick={() => setMode(CalcMode.STANDARD)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${mode === CalcMode.STANDARD ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Standard
            </button>
            <button 
              onClick={() => setMode(CalcMode.SCIENTIFIC)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${mode === CalcMode.SCIENTIFIC ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Scientific
            </button>
            <button 
              onClick={() => setMode(CalcMode.AI_SOLVER)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1 ${mode === CalcMode.AI_SOLVER ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <Sparkles size={12} />
              AI Solve
            </button>
          </div>
          <button onClick={() => setShowHistory(true)} className="md:hidden p-2 bg-slate-800 rounded-full text-slate-400">
            <History size={18} />
          </button>
        </div>

        {/* Display Area */}
        <div className="mb-6 bg-slate-950/50 rounded-3xl p-6 min-h-[140px] flex flex-col justify-end items-end border border-slate-800/50 shadow-inner group">
          <div className="text-slate-500 text-sm mono h-6 overflow-hidden text-right mb-1">
            {expression}
          </div>
          <div className="text-4xl md:text-5xl font-bold tracking-tight mono break-all text-right leading-tight">
            {display}
          </div>
        </div>

        {/* Scientific / Standard Keypad */}
        {mode !== CalcMode.AI_SOLVER ? (
          <div className="grid grid-cols-4 gap-3 flex-1">
            {mode === CalcMode.SCIENTIFIC && (
              <>
                <CalculatorKey label="sin" variant="scientific" onClick={() => handleOperator('sin(')} />
                <CalculatorKey label="cos" variant="scientific" onClick={() => handleOperator('cos(')} />
                <CalculatorKey label="tan" variant="scientific" onClick={() => handleOperator('tan(')} />
                <CalculatorKey label="π" variant="scientific" onClick={() => handleOperator('π')} />
                <CalculatorKey label="log" variant="scientific" onClick={() => handleOperator('log(')} />
                <CalculatorKey label="ln" variant="scientific" onClick={() => handleOperator('ln(')} />
                <CalculatorKey label="√" variant="scientific" onClick={() => handleOperator('sqrt(')} />
                <CalculatorKey label="^" variant="scientific" onClick={() => handleOperator('^')} />
              </>
            )}

            <CalculatorKey label="C" variant="action" onClick={clear} />
            <CalculatorKey label={<Delete size={20} />} variant="action" onClick={backspace} />
            <CalculatorKey label="(" variant="action" onClick={() => handleOperator('(')} />
            <CalculatorKey label=")" variant="action" onClick={() => handleOperator(')')} />
            
            <CalculatorKey label="7" onClick={() => handleNumber('7')} />
            <CalculatorKey label="8" onClick={() => handleNumber('8')} />
            <CalculatorKey label="9" onClick={() => handleNumber('9')} />
            <CalculatorKey label="÷" variant="operator" onClick={() => handleOperator('÷')} />
            
            <CalculatorKey label="4" onClick={() => handleNumber('4')} />
            <CalculatorKey label="5" onClick={() => handleNumber('5')} />
            <CalculatorKey label="6" onClick={() => handleNumber('6')} />
            <CalculatorKey label="×" variant="operator" onClick={() => handleOperator('×')} />
            
            <CalculatorKey label="1" onClick={() => handleNumber('1')} />
            <CalculatorKey label="2" onClick={() => handleNumber('2')} />
            <CalculatorKey label="3" onClick={() => handleNumber('3')} />
            <CalculatorKey label="-" variant="operator" onClick={() => handleOperator('-')} />
            
            <CalculatorKey label="0" onClick={() => handleNumber('0')} />
            <CalculatorKey label="." onClick={() => handleNumber('.')} />
            <CalculatorKey label="=" variant="operator" className="col-span-1 bg-blue-500" onClick={calculate} />
            <CalculatorKey label="+" variant="operator" onClick={() => handleOperator('+')} />
          </div>
        ) : (
          /* AI Problem Solver Mode */
          <div className="flex-1 flex flex-col gap-4">
            <div className="flex-1 bg-slate-950/40 rounded-2xl border border-indigo-500/30 p-4 focus-within:border-indigo-500/60 transition-colors">
              <label className="text-[10px] uppercase tracking-widest text-indigo-400 font-bold mb-2 block">Word Problem / Query</label>
              <textarea
                ref={aiInputRef}
                value={aiProblem}
                onChange={(e) => setAiProblem(e.target.value)}
                placeholder="Ex: A train leaves station A at 60km/h. Another leaves station B at 40km/h..."
                className="w-full h-full bg-transparent resize-none focus:outline-none text-slate-200 text-sm leading-relaxed"
              />
            </div>
            <button
              onClick={handleSolveAI}
              disabled={isSolving || !aiProblem.trim()}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-2xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg active:scale-[0.98]"
            >
              {isSolving ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Gemini is thinking...
                </>
              ) : (
                <>
                  <Sparkles size={20} />
                  Solve with Gemini
                </>
              )}
            </button>
            <p className="text-[10px] text-center text-slate-500">Powered by Gemini 3 Pro • Reasoning enabled</p>
          </div>
        )}
      </div>

      {/* Explanations Panel */}
      {(explanation || isExplaining) && (
        <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl flex flex-col max-h-[90vh]">
          <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-800">
            <h3 className="text-lg font-bold flex items-center gap-2 text-blue-400">
              <Brain size={22} />
              Smart Explanation
            </h3>
            <button onClick={() => setExplanation(null)} className="text-slate-500 hover:text-white transition-colors">
              <X size={20} />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            {isExplaining ? (
              <div className="space-y-4 animate-pulse">
                <div className="h-4 bg-slate-800 rounded w-3/4"></div>
                <div className="h-4 bg-slate-800 rounded w-full"></div>
                <div className="h-4 bg-slate-800 rounded w-5/6"></div>
                <div className="h-4 bg-slate-800 rounded w-2/3"></div>
              </div>
            ) : (
              <div className="prose prose-invert prose-sm max-w-none text-slate-300 leading-relaxed whitespace-pre-wrap">
                {explanation}
              </div>
            )}
          </div>
          
          {!isExplaining && (
            <div className="mt-4 pt-4 border-t border-slate-800 flex justify-end">
              <button 
                onClick={() => setExplanation(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg transition-colors"
              >
                Got it
              </button>
            </div>
          )}
        </div>
      )}

      {/* Footer Branding */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 text-slate-600 text-xs tracking-widest uppercase font-semibold pointer-events-none">
        <Sparkles size={14} className="text-blue-500" />
        Gemini Smart Calculator
      </div>
    </div>
  );
};

export default App;
