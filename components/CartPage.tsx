
import React, { useState, useEffect } from 'react';
import { CartItem, Product } from '../types';
import { Button, Card, Spinner, Input } from './UI';
import { Trash2, Plus, Minus, ArrowRight, ShieldCheck, Truck, Sparkles, Tag, AlertTriangle, CheckCircle, ArrowLeft, Wallet, Zap } from 'lucide-react';
import { analyzeCartBundle, CartAuditResult } from '../services/geminiService';

interface CartPageProps {
  items: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onContinueShopping: () => void;
  onCheckout: () => void;
}

export const CartPage: React.FC<CartPageProps> = ({ items, onUpdateQuantity, onRemove, onContinueShopping, onCheckout }) => {
  const [auditResult, setAuditResult] = useState<CartAuditResult | null>(null);
  const [isAuditing, setIsAuditing] = useState(false);
  const [promoCode, setPromoCode] = useState('');

  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shippingThreshold = 100;
  const shippingCost = subtotal > shippingThreshold ? 0 : 15;
  const tax = subtotal * 0.08;
  const total = subtotal + shippingCost + tax;

  // Gamification Estimates
  const earnPoints = Math.floor(subtotal);
  const earnXP = Math.floor(subtotal * 10);

  const progress = Math.min(100, (subtotal / shippingThreshold) * 100);

  useEffect(() => {
    // Auto-run audit if cart has items and changed
    if (items.length > 0) {
      // Debounce slightly to avoid rapid calls
      const timer = setTimeout(() => {
        handleAudit();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [items.length]); // Re-run when item count changes

  const handleAudit = async () => {
    setIsAuditing(true);
    try {
      const result = await analyzeCartBundle(items);
      setAuditResult(result);
    } catch (error) {
      console.error(error);
    } finally {
      setIsAuditing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center space-y-6 animate-in fade-in">
        <div className="bg-gray-100 p-8 rounded-full">
          <Sparkles className="h-12 w-12 text-gray-400" />
        </div>
        <h2 className="text-3xl font-bold text-gray-900">Your cart is empty</h2>
        <p className="text-gray-500 max-w-md">
          Looks like you haven't added anything yet. Our AI personal shopper can help you find the perfect items.
        </p>
        <Button onClick={onContinueShopping} className="px-8 py-3 text-lg">
          Start Shopping
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Shopping Cart</h1>
          <p className="text-gray-500 mt-1">{items.length} items in your bag</p>
        </div>
        <Button variant="ghost" onClick={onContinueShopping} className="text-blue-600 hover:text-blue-700 hover:bg-blue-50">
          <ArrowLeft className="h-4 w-4 mr-2" /> Continue Shopping
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left Column: Cart Items & AI Insights */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Free Shipping Progress */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-100 shadow-sm">
             <div className="flex justify-between text-sm font-bold text-blue-900 mb-2">
               <span>{shippingCost === 0 ? "You've unlocked FREE Shipping!" : `Add $${(shippingThreshold - subtotal).toFixed(2)} for Free Shipping`}</span>
               <span className="flex items-center gap-1"><Truck className="h-4 w-4" /> {progress.toFixed(0)}%</span>
             </div>
             <div className="h-2.5 w-full bg-blue-200 rounded-full overflow-hidden">
               <div 
                 className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-1000 ease-out rounded-full" 
                 style={{ width: `${progress}%` }}
               ></div>
             </div>
          </div>

          {/* Items List */}
          <div className="space-y-4">
            {items.map((item) => (
              <div key={item.id} className="flex gap-6 p-4 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-32 h-32 flex-shrink-0 bg-gray-50 rounded-xl overflow-hidden border border-gray-100">
                  <img 
                    src={item.image} 
                    alt={item.name} 
                    onError={(e) => { e.currentTarget.src = `https://placehold.co/200x200?text=${item.category}`; }}
                    className="w-full h-full object-cover" 
                  />
                </div>
                
                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-gray-900 text-lg leading-tight">{item.name}</h3>
                      <p className="text-sm text-gray-500 mt-1">{item.category}</p>
                      <div className="flex items-center gap-2 mt-2">
                         <span className="text-xs font-bold px-2 py-0.5 bg-green-100 text-green-700 rounded-full">In Stock</span>
                         {item.rating >= 4.5 && <span className="text-xs font-bold px-2 py-0.5 bg-yellow-100 text-yellow-700 rounded-full">Top Rated</span>}
                      </div>
                    </div>
                    <p className="font-bold text-xl text-gray-900">${(item.price * item.quantity).toFixed(2)}</p>
                  </div>

                  <div className="flex justify-between items-end mt-4">
                    <div className="flex items-center border border-gray-200 rounded-lg bg-gray-50">
                      <button 
                        onClick={() => onUpdateQuantity(item.id, -1)}
                        className="p-2 hover:bg-white hover:text-blue-600 rounded-l-lg transition-colors"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-10 text-center font-bold text-gray-900">{item.quantity}</span>
                      <button 
                        onClick={() => onUpdateQuantity(item.id, 1)}
                        className="p-2 hover:bg-white hover:text-blue-600 rounded-r-lg transition-colors"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    <button 
                      onClick={() => onRemove(item.id)}
                      className="text-sm font-medium text-red-500 hover:text-red-700 flex items-center gap-1 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      <Trash2 className="h-4 w-4" /> Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* AI Audit Section */}
          <div className="bg-white border border-purple-100 rounded-2xl shadow-sm overflow-hidden">
             <div className="p-4 bg-gradient-to-r from-purple-50 to-white border-b border-purple-50 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Sparkles className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-purple-900">Gemini Cart Intelligence</h3>
                    <p className="text-xs text-purple-600">Smart checks for missing accessories & compatibility</p>
                  </div>
                </div>
                {!auditResult && !isAuditing && (
                   <Button size="sm" onClick={handleAudit} variant="secondary" className="text-xs">
                     Run Audit
                   </Button>
                )}
             </div>
             
             <div className="p-6">
                {isAuditing ? (
                  <div className="flex items-center gap-3 text-purple-600">
                    <Spinner />
                    <span className="text-sm font-medium animate-pulse">Analyzing your selection...</span>
                  </div>
                ) : auditResult ? (
                  <div className="space-y-6 animate-in fade-in">
                     <div className="flex items-start gap-4">
                        <div className={`text-2xl font-bold p-4 rounded-2xl ${auditResult.score > 80 ? 'bg-green-50 text-green-600' : 'bg-yellow-50 text-yellow-600'}`}>
                           {auditResult.score}
                           <span className="text-xs block text-gray-500 font-normal mt-1">Score</span>
                        </div>
                        <div className="flex-1">
                          <p className="text-gray-700 text-sm leading-relaxed">{auditResult.message}</p>
                          
                          {auditResult.missingEssentials.length > 0 && (
                             <div className="mt-3 bg-red-50 p-3 rounded-xl border border-red-100">
                               <p className="text-xs font-bold text-red-700 uppercase mb-2 flex items-center gap-1">
                                 <AlertTriangle className="h-3 w-3" /> Don't forget
                               </p>
                               <div className="flex flex-wrap gap-2">
                                 {auditResult.missingEssentials.map((item, i) => (
                                   <span key={i} className="text-xs bg-white px-2 py-1 rounded-md border border-red-100 text-red-600 shadow-sm">{item}</span>
                                 ))}
                               </div>
                             </div>
                          )}
                        </div>
                     </div>

                     {auditResult.suggestions.length > 0 && (
                       <div>
                         <h4 className="font-bold text-sm text-gray-900 mb-3 flex items-center gap-2">
                           <CheckCircle className="h-4 w-4 text-green-500" /> Recommended Add-ons
                         </h4>
                         <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                           {auditResult.suggestions.map(s => (
                             <div key={s.id} className="flex gap-3 bg-gray-50 p-3 rounded-xl border border-gray-100 hover:border-purple-200 transition-colors cursor-pointer group">
                               <img 
                                 src={s.image} 
                                 onError={(e) => { e.currentTarget.src = `https://placehold.co/100x100?text=${s.category}`; }}
                                 className="w-12 h-12 rounded-lg object-cover" 
                                 alt={s.name} 
                                />
                               <div className="flex-1 min-w-0">
                                 <p className="text-xs font-bold text-gray-900 line-clamp-1">{s.name}</p>
                                 <p className="text-xs text-purple-600 font-bold mt-1">${s.price}</p>
                               </div>
                               <button className="self-center p-2 bg-white rounded-full shadow-sm text-purple-600 opacity-0 group-hover:opacity-100 transition-opacity">
                                 <Plus className="h-4 w-4" />
                               </button>
                             </div>
                           ))}
                         </div>
                       </div>
                     )}
                  </div>
                ) : (
                  <p className="text-sm text-gray-400 italic text-center">AI insights will appear here shortly...</p>
                )}
             </div>
          </div>
        </div>

        {/* Right Column: Order Summary */}
        <div className="lg:col-span-4 space-y-6">
           <Card className="p-6 shadow-xl shadow-gray-200/50 border-0 sticky top-24">
              <h2 className="text-xl font-extrabold text-gray-900 mb-6">Order Summary</h2>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span className="font-medium">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Shipping Estimate</span>
                  <span className="font-medium">{shippingCost === 0 ? <span className="text-green-600 font-bold">FREE</span> : `$${shippingCost.toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Tax Estimate</span>
                  <span className="font-medium">${tax.toFixed(2)}</span>
                </div>
                
                <div className="pt-4 border-t border-gray-100">
                  <div className="flex justify-between text-lg font-bold text-gray-900">
                    <span>Order Total</span>
                    <span>${total.toFixed(2)}</span>
                  </div>
                  {/* Rewards Summary */}
                  <div className="mt-3 bg-yellow-50 p-3 rounded-lg border border-yellow-100 flex items-center gap-3">
                     <Zap className="h-5 w-5 text-yellow-600" />
                     <div>
                       <p className="text-xs text-yellow-800 font-bold uppercase">Reward Potential</p>
                       <p className="text-sm text-yellow-900 font-medium">Earn {earnPoints} Pts & {earnXP} XP</p>
                     </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                 <div className="relative">
                   <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                     <Tag className="h-4 w-4 text-gray-400" />
                   </div>
                   <input 
                     type="text" 
                     placeholder="Promo Code" 
                     value={promoCode}
                     onChange={(e) => setPromoCode(e.target.value)}
                     className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                   />
                   {promoCode && (
                     <button className="absolute inset-y-0 right-0 pr-3 text-xs font-bold text-blue-600 hover:text-blue-700">
                       APPLY
                     </button>
                   )}
                 </div>

                 <Button onClick={onCheckout} className="w-full py-4 text-lg font-bold shadow-lg shadow-blue-500/30 rounded-xl bg-gray-900 hover:bg-black text-white flex items-center justify-center gap-2">
                   <Wallet className="h-5 w-5" /> Pay from Wallet
                 </Button>

                 <div className="flex items-center justify-center gap-2 text-xs text-gray-500 mt-4">
                   <ShieldCheck className="h-4 w-4 text-green-500" />
                   <span>Secure Checkout & Money-back Guarantee</span>
                 </div>
              </div>
           </Card>

           <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 text-center">
             <p className="text-sm font-medium text-gray-600">We accept</p>
             <div className="flex justify-center gap-3 mt-2 opacity-60 grayscale">
               {/* Mock Payment Icons */}
               <div className="h-6 w-10 bg-gray-300 rounded"></div>
               <div className="h-6 w-10 bg-gray-300 rounded"></div>
               <div className="h-6 w-10 bg-gray-300 rounded"></div>
               <div className="h-6 w-10 bg-gray-300 rounded"></div>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};
