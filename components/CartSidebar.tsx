
import React, { useState } from 'react';
import { X, Trash2, Plus, Minus, Sparkles, AlertTriangle, CheckCircle, ArrowRight } from 'lucide-react';
import { CartItem } from '../types';
import { Button, Spinner, Card } from './UI';
import { analyzeCartBundle, CartAuditResult } from '../services/geminiService';

interface CartSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
}

export const CartSidebar: React.FC<CartSidebarProps> = ({ isOpen, onClose, items, onUpdateQuantity, onRemove }) => {
  const [auditResult, setAuditResult] = useState<CartAuditResult | null>(null);
  const [isAuditing, setIsAuditing] = useState(false);

  if (!isOpen) return null;

  const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleAudit = async () => {
    setIsAuditing(true);
    const result = await analyzeCartBundle(items);
    setAuditResult(result);
    setIsAuditing(false);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity" onClick={onClose} />
      <div className="fixed inset-y-0 right-0 max-w-md w-full bg-white shadow-2xl flex flex-col h-full transform transition-transform animate-in slide-in-from-right duration-300">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white z-10">
          <h2 className="text-lg font-bold text-gray-900">Your Cart ({items.length})</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {items.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-500 mb-4">Your cart is empty.</p>
              <Button onClick={onClose} variant="secondary">Continue Shopping</Button>
            </div>
          ) : (
            <>
              {/* Cart Items List */}
              <div className="space-y-6">
                {items.map(item => (
                  <div key={item.id} className="flex gap-4">
                    <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-md border border-gray-200">
                      <img 
                        src={item.image} 
                        alt={item.name} 
                        onError={(e) => { e.currentTarget.src = `https://placehold.co/200x200?text=${item.category}`; }}
                        className="h-full w-full object-cover object-center" 
                      />
                    </div>
                    <div className="flex flex-1 flex-col">
                      <div>
                        <div className="flex justify-between text-sm font-medium text-gray-900">
                          <h3 className="line-clamp-2">{item.name}</h3>
                          <p className="ml-4">${(item.price * item.quantity).toFixed(2)}</p>
                        </div>
                        <p className="mt-1 text-xs text-gray-500">{item.category}</p>
                      </div>
                      <div className="flex flex-1 items-end justify-between text-sm">
                        <div className="flex items-center border border-gray-300 rounded-md">
                          <button onClick={() => onUpdateQuantity(item.id, -1)} className="px-2 py-0.5 text-gray-600 hover:bg-gray-100">-</button>
                          <span className="px-2 py-0.5 border-x border-gray-300 min-w-[24px] text-center text-xs">{item.quantity}</span>
                          <button onClick={() => onUpdateQuantity(item.id, 1)} className="px-2 py-0.5 text-gray-600 hover:bg-gray-100">+</button>
                        </div>
                        <button type="button" onClick={() => onRemove(item.id)} className="font-medium text-red-600 hover:text-red-500 flex items-center gap-1 text-xs">
                          <Trash2 className="h-3 w-3" /> Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Gemini Cart Audit */}
              <div className="pt-4 border-t border-gray-100">
                {!auditResult ? (
                  <Button 
                    onClick={handleAudit} 
                    disabled={isAuditing}
                    className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md"
                  >
                    {isAuditing ? <Spinner /> : <><Sparkles className="h-4 w-4 mr-2" /> Scan Cart with Gemini AI</>}
                  </Button>
                ) : (
                  <div className="animate-in fade-in space-y-4">
                     <div className="flex items-center justify-between mb-2">
                       <h3 className="font-bold text-gray-900 flex items-center gap-2">
                         <Sparkles className="h-4 w-4 text-purple-600" /> AI Audit Report
                       </h3>
                       <span className={`text-xs font-bold px-2 py-1 rounded-full ${auditResult.score > 80 ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                         Score: {auditResult.score}/100
                       </span>
                     </div>
                     
                     <div className="p-4 bg-purple-50 rounded-xl border border-purple-100 text-sm text-purple-900">
                       {auditResult.message}
                     </div>

                     {auditResult.missingEssentials.length > 0 && (
                       <div className="space-y-2">
                         <p className="text-xs font-bold text-red-500 uppercase flex items-center gap-1">
                           <AlertTriangle className="h-3 w-3" /> You might be missing:
                         </p>
                         <ul className="list-disc list-inside text-sm text-gray-700 pl-1">
                           {auditResult.missingEssentials.map((item, i) => (
                             <li key={i}>{item}</li>
                           ))}
                         </ul>
                       </div>
                     )}

                     {auditResult.suggestions.length > 0 && (
                       <div>
                         <p className="text-xs font-bold text-green-600 uppercase flex items-center gap-1 mb-2">
                           <CheckCircle className="h-3 w-3" /> Recommended Add-ons:
                         </p>
                         <div className="space-y-3">
                           {auditResult.suggestions.map(s => (
                             <div key={s.id} className="flex gap-3 bg-white border border-gray-100 p-2 rounded-lg shadow-sm">
                               <img 
                                 src={s.image} 
                                 onError={(e) => { e.currentTarget.src = `https://placehold.co/100x100?text=${s.category}`; }}
                                 className="w-10 h-10 rounded object-cover" 
                                 alt={s.name} 
                                />
                               <div className="flex-1">
                                 <p className="text-xs font-bold line-clamp-1">{s.name}</p>
                                 <p className="text-xs text-gray-500">${s.price}</p>
                               </div>
                               <button className="text-blue-600 hover:text-blue-800 text-xs font-bold px-2">Add</button>
                             </div>
                           ))}
                         </div>
                       </div>
                     )}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-gray-100 px-6 py-6 bg-gray-50 z-10">
            <div className="flex justify-between text-base font-medium text-gray-900 mb-4">
              <p>Subtotal</p>
              <p>${total.toFixed(2)}</p>
            </div>
            <p className="mt-0.5 text-xs text-gray-500 mb-6">Shipping and taxes calculated at checkout.</p>
            <Button className="w-full py-3 text-lg">Checkout <ArrowRight className="h-5 w-5 ml-2" /></Button>
            <div className="mt-4 flex justify-center text-center text-sm text-gray-500">
              <button type="button" className="font-medium text-blue-600 hover:text-blue-500" onClick={onClose}>
                Continue Shopping
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
