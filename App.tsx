import React, { useState, useEffect } from 'react';
import { Bid } from './types';
import Dashboard from './components/Dashboard';
import Calculator from './components/Calculator';
import { LayoutDashboard } from 'lucide-react';

const App: React.FC = () => {
  const [view, setView] = useState<'dashboard' | 'calculator'>('dashboard');
  const [bids, setBids] = useState<Bid[]>([]);
  const [selectedBid, setSelectedBid] = useState<Bid | undefined>(undefined);

  useEffect(() => {
    const saved = localStorage.getItem('cleanquote_bids');
    if (saved) {
      try {
        setBids(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load bids", e);
      }
    }
  }, []);

  const saveBids = (newBids: Bid[]) => {
    setBids(newBids);
    localStorage.setItem('cleanquote_bids', JSON.stringify(newBids));
  };

  const handleSaveBid = (bid: Bid) => {
    const existingIndex = bids.findIndex(b => b.id === bid.id);
    let newBids;
    if (existingIndex >= 0) {
      newBids = [...bids];
      newBids[existingIndex] = bid;
    } else {
      newBids = [bid, ...bids];
    }
    saveBids(newBids);
    setView('dashboard');
    setSelectedBid(undefined);
  };

  const handleViewBid = (bid: Bid) => {
    setSelectedBid(bid);
    setView('calculator');
  };

  const handleCreateNew = () => {
    setSelectedBid(undefined);
    setView('calculator');
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      {/* Navigation Bar */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView('dashboard')}>
            <div className="bg-teal-600 p-2 rounded-lg text-white">
                <LayoutDashboard size={20} />
            </div>
            <span className="text-xl font-bold tracking-tight text-gray-800">CleanQuote<span className="text-teal-600">Pro</span></span>
          </div>
          <div className="text-sm text-gray-500">
            Professional Workloading & Estimating
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="py-8">
        {view === 'dashboard' && (
          <Dashboard 
            bids={bids} 
            onCreateNew={handleCreateNew} 
            onViewBid={handleViewBid} 
          />
        )}
        {view === 'calculator' && (
          <Calculator 
            initialBid={selectedBid} 
            onSave={handleSaveBid}
            onCancel={() => {
                setView('dashboard');
                setSelectedBid(undefined);
            }}
          />
        )}
      </main>
    </div>
  );
};

export default App;