
import React, { useState, useRef, useEffect } from 'react';
import { Send, MapPin, Search, BrainCircuit, Bot, Sparkles, X, User, Trash2, Paperclip, Mic, Image as ImageIcon, Box } from 'lucide-react';
import { sendChatRequest, blobToBase64, chatFunctions, sendToolResponse, smartSearch } from '../services/geminiService';
import { ChatMessage, Product } from '../types';
import { Button, Input, Card, Spinner } from './UI';

const DEFAULT_PROMPTS = [
  "Find gifts for a tech lover",
  "Best headphones under $200?",
  "Track my recent order"
];

const MarkdownText = ({ text }: { text: string }) => {
  const parts = text.split(/(\*\*.*?\*\*|\n- .*)/g);
  return (
    <span className="leading-relaxed whitespace-pre-wrap">
      {parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={i} className="font-bold text-blue-900">{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('\n- ')) {
          return <div key={i} className="flex gap-2 ml-2 my-1"><span className="text-blue-500">•</span><span>{part.slice(3)}</span></div>;
        }
        return <span key={i}>{part}</span>;
      })}
    </span>
  );
};

interface ChatBotProps {
  isOpen: boolean;
  onClose: () => void;
  contextProduct?: Product | null;
}

export const ChatBot: React.FC<ChatBotProps> = ({ isOpen, onClose, contextProduct }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', role: 'model', text: "Hi! I'm ZapBot. I can search products, check orders, or help you decide what to buy. Try sending me a photo!", timestamp: new Date() }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [useGrounding, setUseGrounding] = useState(true);
  
  // Multimodal State
  const [pendingImage, setPendingImage] = useState<{data: string, mimeType: string} | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Chat History Ref (for preserving context between turns including tool outputs)
  const historyRef = useRef<any[]>([]);

  // Initialize history
  useEffect(() => {
    if (historyRef.current.length === 0) {
      historyRef.current = [{ role: 'model', parts: [{ text: messages[0].text }] }];
    }
  }, []);

  // Context Awareness
  useEffect(() => {
    if (contextProduct && isOpen) {
      const lastMsg = messages[messages.length - 1];
      const contextMsg = `I see you're viewing the **${contextProduct.name}**. Need any details?`;
      
      // Only add if it's new context
      if (lastMsg.text !== contextMsg && lastMsg.role !== 'user') {
        const newMsg: ChatMessage = { id: Date.now().toString(), role: 'model', text: contextMsg, timestamp: new Date() };
        setMessages(prev => [...prev, newMsg]);
        historyRef.current.push({ role: 'model', parts: [{ text: contextMsg }] });
      }
    }
  }, [contextProduct, isOpen]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading, isOpen, pendingImage]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const base64 = await blobToBase64(file);
      setPendingImage({ data: base64, mimeType: file.type });
    }
  };

  const startVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window)) {
      alert("Voice input not supported in this browser.");
      return;
    }
    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.lang = 'en-US';
    recognition.start();
    recognition.onresult = (event: any) => {
      setInput(event.results[0][0].transcript);
    };
  };

  const handleSend = async (textOverride?: string) => {
    const textToSend = textOverride || input;
    if ((!textToSend.trim() && !pendingImage) || isLoading) return;

    // 1. Add User Message to UI
    const userMsg: ChatMessage = { 
      id: Date.now().toString(), 
      role: 'user', 
      text: textToSend, 
      timestamp: new Date(),
      attachment: pendingImage ? { type: 'image', content: pendingImage.data } : undefined
    };
    
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    const imagePayload = pendingImage; // capture current image
    setPendingImage(null); // clear preview
    setIsLoading(true);

    try {
      // 2. Prepare History Update (Logic managed here to support tool loops)
      const newHistoryItem: any = { role: 'user', parts: [] };
      if (imagePayload) {
        newHistoryItem.parts.push({ inlineData: { data: imagePayload.data, mimeType: imagePayload.mimeType } });
      }
      if (textToSend) {
        newHistoryItem.parts.push({ text: textToSend });
      }
      // If only image, add generic prompt
      if (!textToSend && imagePayload) {
         newHistoryItem.parts.push({ text: "What is this? Do you have something similar?" });
      }

      // 3. Call Gemini
      let response = await sendChatRequest(historyRef.current, textToSend || "Analyze this image", imagePayload || undefined, useGrounding);
      historyRef.current.push(newHistoryItem);

      // 4. Handle Response & Tools Loop
      let finalResponseText = '';
      let groundings: any[] = [];
      let relatedProducts: Product[] = [];

      // Loop to handle function calls (max 3 turns to prevent infinite loops)
      let turns = 0;
      while (turns < 3) {
        const candidate = response.candidates?.[0];
        const content = candidate?.content;
        
        // Add model response to history
        if (content) {
            historyRef.current.push(content);
        }

        // Check for Function Calls
        const functionCalls = content?.parts?.filter((p: any) => p.functionCall)?.map((p: any) => p.functionCall);
        
        if (functionCalls && functionCalls.length > 0) {
            const functionResponses = [];
            
            for (const fc of functionCalls) {
                // Execute Tool
                let result = {};
                if (fc.name === 'searchProducts') {
                   const searchRes = await chatFunctions.searchProducts(fc.args);
                   result = searchRes;
                   if (searchRes.products && searchRes.products.length > 0) {
                     // Need to fetch full products for UI rendering
                     const fullProducts = await smartSearch(fc.args.query);
                     relatedProducts = [...relatedProducts, ...fullProducts.slice(0, 5)];
                   }
                } else if (fc.name === 'checkOrderStatus') {
                   result = await chatFunctions.checkOrderStatus(fc.args);
                }

                functionResponses.push({
                    name: fc.name,
                    response: { result: result }
                });
            }

            // Send Tool Response Back
            response = await sendToolResponse(historyRef.current, functionResponses);
            turns++;
        } else {
            // No more function calls, we have the final text
            finalResponseText = content?.parts?.map((p: any) => p.text).join('') || "";
            
            // Extract Grounding
            const chunks = candidate?.groundingMetadata?.groundingChunks;
            if (chunks) {
                groundings = chunks.map((c: any) => c.web?.uri ? { uri: c.web.uri, title: c.web.title || 'Source' } : null).filter(Boolean);
            }
            break;
        }
      }

      // 5. Update UI with Final Model Response
      const modelMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: finalResponseText || "I found some information.",
        timestamp: new Date(),
        groundingUrls: groundings.length > 0 ? groundings : undefined,
        relatedProducts: relatedProducts.length > 0 ? relatedProducts : undefined
      };
      
      setMessages(prev => [...prev, modelMsg]);

    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, {
        id: (Date.now() + 2).toString(),
        role: 'model',
        text: "Sorry, I encountered a connection error. Please try again.",
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    historyRef.current = [];
    setMessages([{ id: Date.now().toString(), role: 'model', text: "Chat history cleared. How can I help?", timestamp: new Date() }]);
    setPendingImage(null);
  };

  const containerStyle: React.CSSProperties = {
    zIndex: 49,
    transform: isOpen ? 'translateY(0) scale(1)' : 'translateY(20px) scale(0.95)',
    opacity: isOpen ? 1 : 0,
    pointerEvents: isOpen ? 'auto' : 'none',
    visibility: isOpen ? 'visible' : 'hidden',
  };

  return (
    <Card 
      className="fixed bottom-24 right-4 left-4 md:left-auto md:right-6 md:w-[400px] h-[600px] max-h-[70vh] flex flex-col shadow-2xl border-0 bg-white rounded-2xl overflow-hidden transition-all duration-300 ease-in-out origin-bottom-right ring-1 ring-gray-200 font-sans"
      style={containerStyle}
    >
      {/* Advanced Header */}
      <div className="p-4 bg-white/95 backdrop-blur-sm border-b border-gray-100 flex justify-between items-center z-10 sticky top-0">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-2 rounded-xl shadow-lg shadow-blue-200">
            <Bot className="h-5 w-5 text-white" />
          </div>
          <div>
            <span className="font-bold text-gray-900 block leading-none">ZapBot AI</span>
            <span className="text-[10px] text-green-600 uppercase tracking-wider font-bold flex items-center gap-1 mt-0.5">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span> Online
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1">
           <button onClick={clearChat} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400 hover:text-red-500" title="Clear History">
             <Trash2 className="h-4 w-4" />
           </button>
           <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400 hover:text-gray-900" title="Close">
             <X className="h-5 w-5" />
           </button>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="px-4 py-2 bg-gray-50/50 border-b border-gray-50 flex gap-2 text-xs overflow-x-auto no-scrollbar">
        <button 
          onClick={() => setUseGrounding(!useGrounding)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all duration-200 font-medium whitespace-nowrap ${useGrounding ? 'bg-green-100 border-green-200 text-green-700' : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-100'}`}
        >
          <Search className="h-3 w-3" /> Auto-Search
        </button>
        {contextProduct && (
           <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-blue-100 bg-blue-50 text-blue-600 font-medium whitespace-nowrap">
             <Box className="h-3 w-3" /> Context Active
           </span>
        )}
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-gradient-to-b from-gray-50/30 to-white" ref={scrollRef}>
        {messages.map((msg) => (
          <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} animate-in fade-in slide-in-from-bottom-2`}>
            
            <div className={`flex ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} items-end gap-2 max-w-[90%]`}>
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mb-1 ${msg.role === 'user' ? 'bg-gray-200' : 'bg-gradient-to-br from-blue-100 to-indigo-100 border border-blue-50'}`}>
                    {msg.role === 'user' ? <User className="h-5 w-5 text-gray-500" /> : <Sparkles className="h-4 w-4 text-blue-600" />}
                </div>

                {/* Bubble */}
                <div className={`rounded-2xl px-4 py-3 shadow-sm ${
                  msg.role === 'user' 
                    ? 'bg-blue-600 text-white rounded-br-none' 
                    : 'bg-white border border-gray-100 text-gray-800 rounded-bl-none'
                }`}>
                  {/* Attachment Preview (User) */}
                  {msg.attachment && (
                      <div className="mb-2 rounded-lg overflow-hidden border border-white/20">
                          <img src={`data:image/jpeg;base64,${msg.attachment.content}`} alt="Attachment" className="max-w-full h-32 object-cover" />
                      </div>
                  )}

                  <div className="text-sm">
                    <MarkdownText text={msg.text} />
                  </div>
                </div>
            </div>

            {/* Rich UI: Product Carousel (Model) */}
            {msg.relatedProducts && (
                <div className="mt-3 ml-10 w-full overflow-x-auto pb-2 no-scrollbar pl-1">
                    <div className="flex gap-3">
                        {msg.relatedProducts.map(p => (
                            <div key={p.id} className="min-w-[140px] w-[140px] bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow cursor-pointer">
                                <div className="h-24 bg-gray-100">
                                    <img src={p.image} className="w-full h-full object-cover" alt={p.name} />
                                </div>
                                <div className="p-2 flex flex-col flex-1">
                                    <p className="text-xs font-bold text-gray-900 line-clamp-2 leading-tight mb-1">{p.name}</p>
                                    <p className="text-blue-600 font-bold text-xs mt-auto">${p.price}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Grounding Sources */}
            {msg.groundingUrls && msg.groundingUrls.length > 0 && (
                <div className="mt-2 ml-10 flex flex-wrap gap-2">
                    {msg.groundingUrls.map((url: any, idx: number) => (
                    <a 
                        key={idx} 
                        href={url.uri} 
                        target="_blank" 
                        rel="noreferrer"
                        className="flex items-center gap-1 text-[10px] bg-white px-2 py-1 rounded-full border border-gray-200 hover:border-blue-300 hover:text-blue-600 transition-colors text-gray-500 shadow-sm"
                    >
                        <MapPin className="h-3 w-3" />
                        {url.title}
                    </a>
                    ))}
                </div>
            )}
          </div>
        ))}
        
        {isLoading && messages[messages.length - 1]?.role === 'user' && (
          <div className="flex justify-start animate-in fade-in ml-10">
             <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-none px-4 py-3 shadow-sm flex items-center gap-2">
               <div className="flex space-x-1.5 h-full items-center">
                 <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                 <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce delay-75"></div>
                 <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce delay-150"></div>
               </div>
               <span className="text-xs text-gray-500 font-medium ml-2">ZapBot is thinking...</span>
             </div>
          </div>
        )}
      </div>

      {/* Suggested Prompts */}
      {!isLoading && messages.length < 3 && (
        <div className="px-4 py-3 bg-white border-t border-gray-50 overflow-x-auto no-scrollbar flex gap-2">
          {DEFAULT_PROMPTS.map(p => (
            <button 
              key={p} 
              onClick={() => handleSend(p)}
              className="whitespace-nowrap px-3 py-1.5 bg-gray-50 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 text-gray-600 text-xs font-medium rounded-full border border-gray-200 transition-all duration-200 flex-shrink-0"
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-gray-100 relative">
        {pendingImage && (
            <div className="absolute bottom-full left-0 w-full bg-white/90 backdrop-blur border-t border-gray-200 p-2 flex items-center justify-between animate-in slide-in-from-bottom-2">
                <div className="flex items-center gap-3">
                    <img src={`data:image/jpeg;base64,${pendingImage.data}`} className="h-10 w-10 rounded object-cover border border-gray-200" alt="Preview" />
                    <span className="text-xs font-medium text-gray-600">Image attached</span>
                </div>
                <button onClick={() => setPendingImage(null)} className="p-1 hover:bg-gray-200 rounded-full"><X className="h-4 w-4" /></button>
            </div>
        )}

        <div className="flex gap-2 items-end">
          {/* Attach Button */}
          <div className="relative">
             <button 
                onClick={() => fileInputRef.current?.click()}
                className="p-3 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors"
                title="Upload Image"
             >
                <Paperclip className="h-5 w-5" />
             </button>
             <input ref={fileInputRef} type="file" onChange={handleFileUpload} className="hidden" accept="image/*" />
          </div>

          <Input 
            value={input} 
            onChange={(e: any) => setInput(e.target.value)}
            onKeyDown={(e: any) => e.key === 'Enter' && handleSend()}
            placeholder={pendingImage ? "Ask about this image..." : "Type a message..."}
            className="flex-1 min-h-[44px] max-h-[100px] py-2.5 rounded-xl border-gray-200 focus:border-blue-500 bg-gray-50 focus:bg-white transition-colors"
          />
          
          {input.trim() || pendingImage ? (
              <Button 
                onClick={() => handleSend()} 
                disabled={isLoading} 
                className="h-11 w-11 rounded-xl p-0 flex items-center justify-center bg-blue-600 shadow-lg shadow-blue-500/30 hover:scale-105 transition-transform"
              >
                <Send className="h-5 w-5 ml-0.5" />
              </Button>
          ) : (
              <Button 
                onClick={startVoiceInput}
                className="h-11 w-11 rounded-xl p-0 flex items-center justify-center bg-gray-100 text-gray-500 hover:bg-gray-200 hover:text-gray-900 border border-gray-200 shadow-none"
                variant="ghost"
              >
                <Mic className="h-5 w-5" />
              </Button>
          )}
        </div>
      </div>
    </Card>
  );
};