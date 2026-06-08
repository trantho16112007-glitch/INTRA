/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { 
  MessageSquare, 
  X, 
  Send, 
  Sparkles, 
  Bot, 
  User, 
  Loader2,
  TrendingUp,
  CreditCard,
  PiggyBank
} from 'lucide-react';

interface ChatAIProps {
  currentContext: {
    income: number;
    expense: number;
    savings: number;
    cic: string;
  };
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'init-1',
    sender: 'bot',
    text: `### Thân chào! Tôi là Trợ Lý Tư Vấn Tài Chính Số IntraAI 🤖
Tôi được đào tạo chuyên sâu để giúp bạn đưa ra các quyết định thông minh về **vay tiêu dùng, lập kế hoạch tích lũy dồn lãi kép, và quản lý cân đối thu nhập gia đình**.

Bạn cần tư vấn vấn đề gì hôm nay? Dưới đây là các chủ đề nhanh:`,
    timestamp: new Date(),
    suggestedOptions: [
      { id: 'loan_help', label: '🏦 Tư vấn vay vốn ngân hàng tốt nhất', action: 'Tư vấn vay vốn ưu đãi nhất và cách lập lịch trả nợ an toàn' },
      { id: 'saving_help', label: '💵 Cách tối ưu hóa gửi tiết kiệm tích lũy', action: 'Nên gửi tiết kiệm ngân hàng nào để nhận lãi kép cao nhất' },
      { id: 'plan_car', label: '🚗 Lên kế hoạch mua xe ô tô 700 Triệu', action: 'Tôi có thu nhập 25 triệu/tháng, hãy lập kế hoạch chi tiết mua ô tô 700 triệu từ tích lũy và vay vốn' }
    ]
  }
];

export default function ChatAI({ currentContext }: ChatAIProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('intra_chat_history');
    return saved ? JSON.parse(saved) : INITIAL_MESSAGES;
  });
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Sync scroll to end
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      setTimeout(scrollToBottom, 100);
    }
  }, [isOpen, messages]);

  // Persist chat history
  useEffect(() => {
    localStorage.setItem('intra_chat_history', JSON.stringify(messages));
  }, [messages]);

  // Handle send message
  const handleSendMessage = async (rawMessage: string) => {
    const text = rawMessage.trim();
    if (!text) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: text,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          context: currentContext
        })
      });

      if (!response.ok) throw new Error("Mạng có lỗi.");
      const data = await response.json();

      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: data.text || "Tôi gặp lỗi phân tích câu hỏi của bạn. Vui lòng thử lại sau!",
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMsg]);

    } catch (err) {
      console.error(err);
      const errMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: `🤖 **IntraAI (Lời khuyên dự trữ):**
Hiện không thể kết nối tới máy chủ AI. Tuy nhiên, dựa trên hồ sơ tài chính nợ của bạn:
- Khuyên bạn: Luôn dành **tối thiểu 20% thu nhập** gửi tích lũy tại ngân hàng lãi suất cao như **VPBank** hay **HDBank** để giữ thặng dư phòng hộ rủi ro cao.`,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSendMessage(input);
  };

  const clearHistory = () => {
    if (confirm("Bạn muốn xóa sạch nhật ký trò chuyện với cố vấn AI?")) {
      setMessages(INITIAL_MESSAGES);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      
      {/* FLOATING ACTION TRIGGER */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="w-16 h-16 rounded-full bg-gradient-to-tr from-blue-700 to-indigo-600 text-white shadow-xl shadow-indigo-200 flex items-center justify-center hover:scale-105 transition-all duration-300 relative group cursor-pointer border border-indigo-400"
        >
          <Bot className="w-8 h-8 animate-float" />
          <span className="absolute bottom-full right-0 mb-3 whitespace-nowrap bg-slate-900 text-white text-[11px] font-bold py-1 px-3 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-350 pointer-events-none shadow-md">
            ✨ Phòng cố vấn AI của bạn
          </span>
          <span className="absolute top-0 right-1 w-3.5 h-3.5 bg-rose-500 rounded-full border-2 border-white animate-pulse"></span>
        </button>
      )}

      {/* CHAT WINDOW DIALOG */}
      {isOpen && (
        <div className="w-[360px] sm:w-[420px] h-[550px] bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col animate-in fade-in slide-in-from-bottom-8 duration-200">
          
          {/* HEADER ROW */}
          <div className="bg-gradient-to-r from-slate-900 to-indigo-950 px-5 py-4 flex items-center justify-between text-white border-b border-indigo-950">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-505/20 flex items-center justify-center text-amber-400">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold font-display">Tư vấn tài chính IntraAI</h3>
                <div className="flex items-center gap-1 text-[10px] text-emerald-400 font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  Trực tuyến 24/7
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-1">
              <button 
                onClick={clearHistory}
                className="text-[10px] bg-white/10 hover:bg-white/20 px-2 py-0.5 rounded text-indigo-200 transition-colors"
                title="Xóa lịch sử"
              >
                Xóa chặng
              </button>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-1.5 hover:bg-white/10 rounded-full text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* CHAT DIALOG BUBBLES */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/70">
            {messages.map((msg) => {
              const isBot = msg.sender === 'bot';
              return (
                <div 
                  key={msg.id}
                  className={`flex gap-2.5 ${isBot ? 'justify-start' : 'justify-end'}`}
                >
                  {isBot && (
                    <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0 text-xs font-bold mt-1">
                      AI
                    </div>
                  )}
                  <div className="max-w-[85%] space-y-3">
                    <div className={`p-3.5 rounded-2xl text-xs leading-relaxed border ${
                      isBot 
                        ? 'bg-white text-slate-700 border-slate-150 rounded-tl-none shadow-sm shadow-slate-50' 
                        : 'bg-indigo-650 text-white border-indigo-650 rounded-tr-none'
                    }`}>
                      {/* Basic dynamic Markdown-style list formatting */}
                      <p className="whitespace-pre-line">
                        {msg.text}
                      </p>
                    </div>

                    {/* Quick suggest options if any inside bot */}
                    {isBot && msg.suggestedOptions && (
                      <div className="flex flex-col gap-1.5 pt-1">
                        {msg.suggestedOptions.map((opt) => (
                          <button
                            key={opt.id}
                            onClick={() => handleSendMessage(opt.action)}
                            className="bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 py-2 px-3.5 rounded-xl text-left text-[11px] font-bold text-indigo-700 transition-all hover:-translate-y-0.5 cursor-pointer"
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* LOADER ELEMENT */}
            {isLoading && (
              <div className="flex gap-2.5 justify-start">
                <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0 text-xs font-bold mt-1">
                  AI
                </div>
                <div className="bg-white border border-slate-200 py-3 px-4 rounded-2xl rounded-tl-none text-xs flex items-center gap-2 text-slate-500 shadow-sm">
                  <Loader2 className="w-3.5 h-3.5 text-indigo-600 animate-spin" />
                  <span>AI đang lập kế hoạch dòng tiền...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* INPUT FORM FOOTER */}
          <div className="p-3.5 bg-white border-t border-slate-200 flex items-center gap-2">
            <input 
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Hỏi về nợ nần, mua xe, gửi tiết kiệm..."
              className="flex-1 bg-slate-50 border border-slate-200 rounded-full py-2 px-4 text-xs text-slate-850 placeholder-slate-400 focus:outline-none focus:border-indigo-600 focus:bg-white"
            />
            <button
              onClick={() => handleSendMessage(input)}
              className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-700 hover:scale-105 transition-all text-xs cursor-pointer select-none shrink-0 border border-indigo-500"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>
      )}

    </div>
  );
}
