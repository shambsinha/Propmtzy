import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Send, StopCircle, MessageSquare, Plus, Settings } from 'lucide-react';

interface Message {
  id?: number;
  role: string;
  content: string;
}

interface Conversation {
  id: number;
  title: string;
}

const Chat: React.FC = () => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentId, setCurrentId] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [provider, setProvider] = useState('openai');
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    fetchConversations();
  }, []);

  const fetchConversations = async () => {
    try {
      const res = await axios.get('http://localhost:8080/api/chat/conversations');
      setConversations(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const loadConversation = async (id: number) => {
    setCurrentId(id);
    try {
      const res = await axios.get(`http://localhost:8080/api/chat/conversations/${id}/messages`);
      setMessages(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const startNewChat = () => {
    setCurrentId(null);
    setMessages([]);
  };

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    abortControllerRef.current = new AbortController();

    const getModel = () => {
      if (provider === 'openai') return 'gpt-3.5-turbo';
      if (provider === 'groq') return 'llama3-8b-8192';
      if (provider === 'xai') return 'grok-beta';
      return 'gpt-3.5-turbo';
    };

    console.log('Sending message to backend:', {
        conversationId: currentId,
        message: input,
        provider: provider,
        model: getModel()
    });

    try {
      const response = await fetch('http://localhost:8080/api/chat/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId: currentId,
          message: input,
          provider: provider,
          model: getModel()
        }),
        signal: abortControllerRef.current.signal
      });

      console.log('Backend response status:', response.status);

      if (!response.ok) {
          const errText = await response.text();
          console.error('Backend error:', errText);
          setMessages(prev => [...prev, { role: 'assistant', content: `Error: ${response.status} - ${errText}` }]);
          setIsLoading(false);
          return;
      }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let assistantContent = '';

      setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        // SSE chunks might contain "data:" prefix. Simple parsing here:
        const lines = chunk.split('\n');
        for (const line of lines) {
            if (line.startsWith('data:')) {
                try {
                    const data = JSON.parse(line.substring(5));
                    if (data.result && data.result.output && data.result.output.content) {
                        assistantContent += data.result.output.content;
                        setMessages(prev => {
                            const last = prev[prev.length - 1];
                            return [...prev.slice(0, -1), { ...last, content: assistantContent }];
                        });
                    }
                } catch (e) { /* ignore partial json */ }
            }
        }
      }
      
      // Refresh conversations to get the new ID if it was a new chat
      if (!currentId) fetchConversations();

    } catch (err: any) {
      if (err.name === 'AbortError') {
        console.log('Stream cancelled');
      } else {
        console.error(err);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const cancelStream = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  };

  return (
    <div className="flex h-full text-gray-300">
      {/* Sidebar */}
      <div className="w-64 glass m-2 flex flex-col">
        <button 
          onClick={startNewChat}
          className="m-4 flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 p-2 rounded-lg transition"
        >
          <Plus size={18} /> New Chat
        </button>
        <div className="flex-1 overflow-y-auto px-2">
          {conversations.map(c => (
            <div 
              key={c.id} 
              onClick={() => loadConversation(c.id)}
              className={`p-3 mb-1 rounded-md cursor-pointer flex items-center gap-2 hover:bg-white/5 ${currentId === c.id ? 'bg-white/10' : ''}`}
            >
              <MessageSquare size={16} />
              <span className="truncate text-sm">{c.title}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col glass m-2 ml-0 relative">
        {/* Header / Provider Toggle */}
        <div className="p-4 border-b border-white/10 flex justify-between items-center">
            <h2 className="font-semibold text-white">Promptzy Chat</h2>
            <div className="flex items-center gap-2 bg-black/40 p-1 rounded-lg">
                <button 
                    onClick={() => setProvider('openai')}
                    className={`px-3 py-1 text-xs rounded-md transition ${provider === 'openai' ? 'bg-white/10 text-white' : 'hover:text-white'}`}
                >
                    OpenAI
                </button>
                <button 
                    onClick={() => setProvider('groq')}
                    className={`px-3 py-1 text-xs rounded-md transition ${provider === 'groq' ? 'bg-white/10 text-white' : 'hover:text-white'}`}
                >
                    Groq (Free)
                </button>
                <button 
                    onClick={() => setProvider('xai')}
                    className={`px-3 py-1 text-xs rounded-md transition ${provider === 'xai' ? 'bg-white/10 text-white' : 'hover:text-white'}`}
                >
                    xAI (Grok)
                </button>
            </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-gray-500 opacity-50">
              <MessageSquare size={48} className="mb-2" />
              <p>Start a conversation to see magic happen.</p>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] p-3 rounded-2xl ${m.role === 'user' ? 'bg-blue-600/20 text-blue-100 border border-blue-500/20' : 'bg-white/10 text-gray-200 border border-white/10'}`}>
                {m.content}
              </div>
            </div>
          ))}
          {isLoading && <div className="text-xs text-gray-500 animate-pulse ml-2">Assistant is typing...</div>}
        </div>

        {/* Input */}
        <div className="p-4 border-t border-white/10">
          <div className="flex gap-2 items-center bg-white/5 p-2 rounded-xl focus-within:bg-white/10 transition">
            <input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              placeholder="Ask anything..."
              className="flex-1 bg-transparent border-none focus:outline-none px-2"
            />
            {isLoading ? (
                <button onClick={cancelStream} className="p-2 text-red-400 hover:text-red-300 transition">
                    <StopCircle size={20} />
                </button>
            ) : (
                <button onClick={sendMessage} className="p-2 text-blue-400 hover:text-blue-300 transition">
                    <Send size={20} />
                </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chat;
