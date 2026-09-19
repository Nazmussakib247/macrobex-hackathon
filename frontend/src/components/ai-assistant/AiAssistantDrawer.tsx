import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useChallenge } from '../../context/ChallengeContext';
import { api } from '../../lib/api';
import { AssistantResponse } from '../../types';
import {
  Bot,
  X,
  Send,
  Sparkles,
  AlertTriangle,
  FileSpreadsheet,
  ShieldAlert,
  Loader2,
  CheckCircle2
} from 'lucide-react';
import { Button } from '../common/Button';

interface AiAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AiAssistantDrawer: React.FC<AiAssistantDrawerProps> = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const { isAiOffline } = useChallenge();
  const [question, setQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useState<Array<{ q: string; r?: AssistantResponse; error?: string }>>([
    {
      q: 'Why is my available balance 7,000 when my total balance is 10,000?',
      r: {
        answer:
          'Based on your verified account ledger:\nYour **Total Balance** is **10,000 BDT**, and your **Available Balance** is **7,000 BDT**.\n\nThe difference of **3,000 BDT** is currently reserved across two operations:\n• ETH/BDT Open Position Margin: 2,000 BDT (TRD-9021)\n• Pending Withdrawal Hold: 1,000 BDT (WD-8042)\n\nTotal Available = 10,000 - 3,000 = **7,000 BDT**.',
        evidence: {
          total_balance: 10000,
          available_balance: 7000,
          reserved_balance: 3000,
          relevant_transactions: ['TX-1002', 'TX-1003'],
        },
        model: 'MacroBex Grounded Engine v2.4 (Evidence-Backed)',
        timestamp: new Date().toISOString(),
      },
    },
  ]);

  if (!isOpen) return null;

  const handleSend = async (qText?: string) => {
    const query = qText || question;
    if (!query.trim()) return;

    if (isAiOffline) {
      setHistory(prev => [
        ...prev,
        {
          q: query,
          error:
            'AI Assistant Service is currently unavailable (Simulated Outage). Note: All core trading, wallet balances, deposits, and admin operations continue to function normally without hindrance.',
        },
      ]);
      setQuestion('');
      return;
    }

    setIsLoading(true);
    try {
      const res = await api.assistant.ask(query, user?.id || 'usr_tariq_01');
      setHistory(prev => [...prev, { q: query, r: res }]);
      setQuestion('');
    } catch (e: any) {
      setHistory(prev => [...prev, { q: query, error: e.message || 'Failed to query assistant.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={onClose} />

      {/* Drawer Panel */}
      <div className="relative w-full max-w-md bg-slate-900 border-l border-slate-800 shadow-2xl flex flex-col h-full z-10 animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-100 text-sm flex items-center gap-1.5">
                MacroBex AI Assistant
                <span className="text-[10px] bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 px-1.5 py-0.2 rounded uppercase">
                  Evidence-Grounded
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">Contextual account explanation layer</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Challenge Principle Banner */}
        <div className="px-4 py-2 bg-slate-950/80 border-b border-slate-800/80 text-[11px] text-slate-400 flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>AI answers using database evidence only. Does not approve funds or invent state.</span>
        </div>

        {/* Failure state notice if simulated offline */}
        {isAiOffline && (
          <div className="m-3 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
            <div>
              <strong className="block font-semibold">AI Service Offline (Failure Mode Active)</strong>
              Core workflows (trading, wallet, deposits) continue to function safely.
            </div>
          </div>
        )}

        {/* Chat / Q&A Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
          {history.map((item, idx) => (
            <div key={idx} className="space-y-2">
              {/* User Question */}
              <div className="flex justify-end">
                <div className="bg-cyan-600 text-slate-950 font-medium px-3 py-2 rounded-2xl rounded-tr-sm max-w-[85%]">
                  {item.q}
                </div>
              </div>

              {/* Error / Fallback State */}
              {item.error && (
                <div className="flex justify-start">
                  <div className="bg-rose-950/40 border border-rose-500/30 text-rose-200 p-3 rounded-2xl rounded-tl-sm max-w-[90%] space-y-1">
                    <div className="flex items-center gap-1.5 font-semibold text-rose-400">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Service Degradation Handled Safely</span>
                    </div>
                    <p className="leading-relaxed">{item.error}</p>
                  </div>
                </div>
              )}

              {/* AI Grounded Response */}
              {item.r && (
                <div className="flex justify-start">
                  <div className="bg-slate-950/80 border border-slate-800 text-slate-200 p-3 rounded-2xl rounded-tl-sm max-w-[90%] space-y-2.5">
                    <div className="whitespace-pre-line leading-relaxed">{item.r.answer}</div>

                    {/* Grounded Evidence Box */}
                    {item.r.evidence && (
                      <div className="mt-2 pt-2 border-t border-slate-800 text-[11px] text-slate-400 space-y-1 bg-slate-900/60 p-2 rounded-lg">
                        <div className="flex items-center gap-1 text-cyan-400 font-semibold uppercase tracking-wider text-[10px]">
                          <FileSpreadsheet className="w-3 h-3" />
                          <span>Ledger Evidence Verified</span>
                        </div>
                        {item.r.evidence.total_balance !== undefined && (
                          <div className="flex justify-between">
                            <span>Total Balance:</span>
                            <span className="font-mono text-slate-200">
                              {item.r.evidence.total_balance.toLocaleString()} BDT
                            </span>
                          </div>
                        )}
                        {item.r.evidence.reserved_balance !== undefined && (
                          <div className="flex justify-between">
                            <span>Reserved Balance:</span>
                            <span className="font-mono text-amber-300">
                              {item.r.evidence.reserved_balance.toLocaleString()} BDT
                            </span>
                          </div>
                        )}
                        {item.r.evidence.available_balance !== undefined && (
                          <div className="flex justify-between font-medium">
                            <span>Available Balance:</span>
                            <span className="font-mono text-emerald-400">
                              {item.r.evidence.available_balance.toLocaleString()} BDT
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                      <span className="flex items-center gap-1 text-emerald-400">
                        <CheckCircle2 className="w-3 h-3" /> Grounded
                      </span>
                      <span>{item.r.model}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-2 text-slate-400 text-xs">
              <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
              <span>Analyzing verified database records...</span>
            </div>
          )}
        </div>

        {/* Suggested Quick Questions */}
        <div className="px-4 py-2 border-t border-slate-800 bg-slate-950/50 flex flex-wrap gap-1.5">
          <button
            onClick={() => handleSend('Why is my available balance 7000?')}
            className="text-[11px] bg-slate-800 hover:bg-slate-700 text-cyan-300 px-2.5 py-1 rounded-full transition cursor-pointer border border-slate-700"
          >
            "Why is my available balance 7,000?"
          </button>
          <button
            onClick={() => handleSend('What is the status of my deposit?')}
            className="text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-full transition cursor-pointer border border-slate-700"
          >
            "Status of my deposit?"
          </button>
        </div>

        {/* Input Bar */}
        <div className="p-3 sm:p-4 border-t border-slate-800 bg-slate-950">
          <form
            onSubmit={e => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={question}
              onChange={e => setQuestion(e.target.value)}
              placeholder="Ask about your balance, reserved funds, or trades..."
              className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
            />
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={!question.trim() || isLoading}
              className="px-3"
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};
