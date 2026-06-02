import React, { useState } from 'react';
import Chat from './components/Chat';
import Dashboard from './components/Dashboard';
import { LayoutDashboard, MessageCircle } from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState<'chat' | 'dashboard'>('chat');

  return (
    <div className="flex flex-col h-screen bg-dark-900 overflow-hidden font-sans">
      {/* Top Navigation */}
      <header className="flex items-center justify-between px-6 py-4 glass m-2 border-none">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-tr from-blue-600 to-purple-600 rounded-lg flex items-center justify-center font-bold text-white shadow-lg shadow-blue-500/20">
            P
          </div>
          <span className="text-xl font-bold tracking-tight text-white">Promptzy</span>
        </div>
        
        <nav className="flex gap-1 bg-white/5 p-1 rounded-xl">
          <button 
            onClick={() => setActiveTab('chat')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${activeTab === 'chat' ? 'bg-white/10 text-white shadow-sm' : 'text-gray-400 hover:text-gray-200'}`}
          >
            <MessageCircle size={18} />
            <span className="text-sm font-medium">Chat</span>
          </button>
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${activeTab === 'dashboard' ? 'bg-white/10 text-white shadow-sm' : 'text-gray-400 hover:text-gray-200'}`}
          >
            <LayoutDashboard size={18} />
            <span className="text-sm font-medium">Analytics</span>
          </button>
        </nav>

        <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-full bg-gradient-to-b from-gray-700 to-gray-800 border border-white/10 flex items-center justify-center text-xs text-gray-400 font-medium">
                JD
            </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden">
        {activeTab === 'chat' ? <Chat /> : <Dashboard />}
      </main>
      
      {/* Footer Info */}
      <footer className="px-6 py-2 flex justify-between items-center text-[10px] text-gray-600 uppercase tracking-widest">
        <span>Enterprise LLM Inference Logging</span>
        <div className="flex gap-4">
          <span>System Status: Optimal</span>
          <span>API v1.0.0</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
