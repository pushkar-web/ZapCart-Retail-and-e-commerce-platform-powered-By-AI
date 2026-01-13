
import React, { useState, useEffect, useRef } from 'react';
import { X, Send, DollarSign, Briefcase } from 'lucide-react';
import { Product } from '../types';
import { negotiatePrice } from '../services/geminiService';
import { Button, Input, Card } from './UI';

interface NegotiationModalProps {
  product: Product;
  onClose: () => void;
  onSuccess: (code: string) => void;
}

export const NegotiationModal: React.FC<NegotiationModalProps> = ({ product, onClose, onSuccess }) => {
  const [messages, setMessages] = useState<{role: 'user'|'model', text: string}[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isDealDone, setIsDealDone] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initial message
    setMessages([{
      role: 'model',
      text: `Hello! I see you're interested in the ${product.name}. It's listed at $${product.price}. What's on your mind?`
    }]);
  }, [product]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading || isDealDone) return;
    
    const userText = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userText }]);
    setLoading(true);

    const result = await negotiatePrice(messages, userText, product);
    
    setMessages(prev => [...prev, { role: 'model', text: result.text }]);
    setLoading(false);

    if (result.dealStatus === 'ACCEPTED' && result.discountCode) {
      setIsDealDone(true);
      setTimeout(() => {
        onSuccess(result.discountCode!);
      }, 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
      <Card className="w-full max-w-md h-[600px] flex flex-col bg-white shadow-2xl relative overflow-hidden">
        {/* Header */}
        <div className="bg-slate-800 text-white p-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-yellow-500 p-1.5 rounded-full">
              <Briefcase className="h-4 w-4 text-slate-900" />
            </div>
            <div>
              <h3 className="font-bold text-sm">Zapcart Manager</h3>
              <p className="text-xs text-slate-300">Negotiating: {product.name}</p>
            </div>
          </div>
          <button onClick={onClose} className="hover:bg-slate-700 p-1 rounded"><X className="h-5 w-5" /></button>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50" ref={scrollRef}>
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] px-4 py-2 rounded-xl text-sm ${
                m.role === 'user' 
                ? 'bg-blue-600 text-white rounded-br-none' 
                : 'bg-white border border-gray-200 text-gray-800 rounded-bl-none shadow-sm'
              }`}>
                {m.text}
              </div>
            </div>
          ))}
          {loading && (
             <div className="flex justify-start">
               <div className="bg-white px-4 py-2 rounded-xl rounded-bl-none border border-gray-200 text-xs text-gray-400 italic">
                 Manager is thinking...
               </div>
             </div>
          )}
          {isDealDone && (
            <div className="text-center py-4">
              <span className="bg-green-100 text-green-800 px-4 py-2 rounded-full font-bold text-sm border border-green-200 animate-pulse">
                DEAL ACCEPTED!
              </span>
            </div>
          )}
        </div>

        {/* Input */}
        <div className="p-4 bg-white border-t border-gray-200">
           <div className="flex gap-2">
             <Input 
               value={input}
               onChange={(e: any) => setInput(e.target.value)}
               onKeyDown={(e: any) => e.key === 'Enter' && handleSend()}
               placeholder="Make your offer..."
               disabled={isDealDone}
               className="flex-1"
             />
             <Button onClick={handleSend} disabled={loading || isDealDone} variant="secondary">
               <Send className="h-4 w-4" />
             </Button>
           </div>
        </div>
      </Card>
    </div>
  );
};