import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/navigation/Navbar';
import { Sidebar } from '../components/navigation/Sidebar';
import { BottomNav } from '../components/navigation/BottomNav';
import { ChallengeBar } from '../components/navigation/ChallengeBar';
import { AiAssistantDrawer } from '../components/ai-assistant/AiAssistantDrawer';
import { useMarket } from '../context/MarketContext';
import { Alert } from '../components/common/Alert';
import { Radio } from 'lucide-react';

export const AppLayout: React.FC = () => {
  const [aiAssistantOpen, setAiAssistantOpen] = useState(false);
  const { marketStatus, toggleStaleFeed } = useMarket();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col antialiased">
      {/* Evaluator Scenario Bar */}
      <ChallengeBar />

      {/* Top Navbar */}
      <Navbar onOpenAiAssistant={() => setAiAssistantOpen(true)} />

      {/* Global Stale Market Alert if triggered (Challenge Case 3) */}
      {marketStatus.status === 'stale' && (
        <div className="bg-amber-950/80 border-b border-amber-500/40 px-4 py-2">
          <div className="max-w-7xl mx-auto flex items-center justify-between text-xs text-amber-200">
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-amber-400 animate-pulse shrink-0" />
              <span>
                <strong>CRITICAL WARNING:</strong> Market data feed is stale ({marketStatus.staleness_seconds}s delay).
                Displayed prices may not reflect actual execution values.
              </span>
            </div>
            <button
              onClick={() => toggleStaleFeed(false)}
              className="text-amber-400 hover:text-white underline font-semibold cursor-pointer shrink-0 ml-4"
            >
              Restore Live Feed
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto pb-16 md:pb-6">
        <Sidebar />
        <main className="flex-1 min-w-0 p-3.5 sm:p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <BottomNav />

      {/* Grounded AI Assistant Drawer */}
      <AiAssistantDrawer
        isOpen={aiAssistantOpen}
        onClose={() => setAiAssistantOpen(false)}
      />
    </div>
  );
};
