
import React, { useState } from 'react';
import { Gift, Sparkles, ChevronRight, User, Calendar, DollarSign, MailOpen } from 'lucide-react';
import { Button, Card, Spinner } from './UI';
import { generateGiftIdeas } from '../services/geminiService';
import { Product } from '../types';
import { ProductList } from './ProductList';

export const GiftGenie: React.FC<{ onAddToCart: (p: Product) => void }> = ({ onAddToCart }) => {
  const [step, setStep] = useState(1);
  
  // Form State
  const [recipient, setRecipient] = useState('');
  const [occasion, setOccasion] = useState('');
  const [budget, setBudget] = useState('');
  
  // Result State
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<{ideas: Product[], message: string, cardContent: string} | null>(null);

  const handleGenerate = async () => {
    if (!recipient || !occasion || !budget) return;
    setStep(2);
    setLoading(true);
    const data = await generateGiftIdeas(recipient, occasion, budget);
    setResults(data);
    setLoading(false);
  };

  const reset = () => {
    setStep(1);
    setResults(null);
    setRecipient('');
    setOccasion('');
    setBudget('');
  };

  const inputClasses = "w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none bg-white text-gray-900 placeholder-gray-400 transition-all shadow-sm";

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      {step === 1 && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8">
          <div className="text-center space-y-4">
            <div className="inline-flex items-center justify-center p-4 bg-pink-100 rounded-full mb-4 shadow-inner">
              <Gift className="h-10 w-10 text-pink-600" />
            </div>
            <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Gift Genie</h1>
            <p className="text-xl text-gray-500 max-w-2xl mx-auto">
              Tell us who it's for, and our AI will find the perfect present and even write the card.
            </p>
          </div>

          <Card className="max-w-xl mx-auto p-8 space-y-6 bg-white shadow-xl shadow-pink-100/50 border border-pink-100 rounded-2xl relative overflow-hidden">
            {/* Decorative background element */}
            <div className="absolute top-0 right-0 -mt-8 -mr-8 w-32 h-32 bg-pink-50 rounded-full blur-2xl opacity-50 pointer-events-none"></div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                <div className="p-1.5 bg-pink-50 rounded-lg text-pink-600">
                  <User className="h-4 w-4" /> 
                </div>
                Who is this for?
              </label>
              <textarea 
                value={recipient} 
                onChange={(e) => setRecipient(e.target.value)} 
                placeholder="e.g., My sister who loves yoga and herbal tea, but hates plastic..."
                className={`${inputClasses} h-32 resize-none`}
              />
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
               <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                    <div className="p-1.5 bg-pink-50 rounded-lg text-pink-600">
                      <Calendar className="h-4 w-4" /> 
                    </div>
                    Occasion
                  </label>
                  <input
                    type="text"
                    value={occasion} 
                    onChange={(e) => setOccasion(e.target.value)}
                    placeholder="Birthday, Anniversary..."
                    className={inputClasses}
                  />
               </div>
               <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                    <div className="p-1.5 bg-pink-50 rounded-lg text-pink-600">
                      <DollarSign className="h-4 w-4" /> 
                    </div>
                    Budget
                  </label>
                  <input
                    type="text"
                    value={budget} 
                    onChange={(e) => setBudget(e.target.value)}
                    placeholder="$50 - $100"
                    className={inputClasses}
                  />
               </div>
            </div>

            <div className="pt-2">
              <Button 
                onClick={handleGenerate} 
                className="w-full bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white py-4 text-lg font-semibold shadow-lg shadow-pink-500/30 rounded-xl transition-transform hover:scale-[1.02] active:scale-95"
                disabled={!recipient || !occasion || !budget}
              >
                <Sparkles className="h-5 w-5 mr-2" /> Find Perfect Gifts
              </Button>
            </div>
          </Card>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-12">
           {loading ? (
             <div className="text-center py-20 bg-white/50 backdrop-blur-sm rounded-3xl">
               <Spinner />
               <p className="mt-6 text-pink-600 font-medium text-lg animate-pulse">Consulting the Gift Spirits...</p>
             </div>
           ) : results ? (
             <div className="animate-in fade-in duration-700 space-y-12">
               
               {/* Analysis Header */}
               <div className="bg-white p-8 rounded-3xl shadow-xl shadow-pink-50 border border-pink-100 flex flex-col md:flex-row gap-8 items-start relative overflow-hidden">
                 <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400"></div>
                 <div className="flex-1 z-10">
                   <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                     <Sparkles className="h-6 w-6 text-pink-500" />
                     The Genie's Selection
                   </h2>
                   <p className="text-gray-600 italic leading-relaxed text-lg border-l-4 border-pink-200 pl-4">
                     "{results.message}"
                   </p>
                 </div>
                 {/* Generated Card */}
                 <div className="w-full md:w-1/3 bg-[#fff9f9] border border-pink-200 p-8 rounded-xl relative transform rotate-1 hover:rotate-0 transition-transform shadow-sm group">
                    <div className="absolute top-3 left-1/2 -translate-x-1/2 w-2 h-2 bg-pink-200 rounded-full"></div>
                    <MailOpen className="h-8 w-8 text-pink-400 mb-4 mx-auto" />
                    <p className="font-serif text-gray-800 text-lg whitespace-pre-wrap leading-relaxed text-center group-hover:scale-105 transition-transform duration-500">
                      {results.cardContent}
                    </p>
                    <div className="mt-6 pt-4 border-t border-pink-100 flex justify-between items-center text-xs text-pink-400 uppercase tracking-widest font-semibold">
                      <span>Zapcart Greeting</span>
                      <Gift className="h-3 w-3" />
                    </div>
                 </div>
               </div>

               {/* Products */}
               <div>
                 <div className="flex items-center justify-between mb-8">
                   <h3 className="text-2xl font-bold text-gray-900">Recommended Items</h3>
                   <span className="text-sm px-3 py-1 bg-pink-100 text-pink-700 rounded-full font-medium">Top Picks</span>
                 </div>
                 <ProductList 
                   products={results.ideas} 
                   onAddToCart={onAddToCart}
                 />
               </div>

               <div className="flex justify-center pb-12">
                 <Button onClick={reset} variant="outline" className="px-8 py-3 rounded-full hover:bg-pink-50 hover:text-pink-600 hover:border-pink-200 transition-colors">
                   Start Over
                 </Button>
               </div>
             </div>
           ) : (
             <div className="text-center py-20">
               <p className="text-gray-500 mb-4">Something went wrong while gazing into the crystal ball.</p>
               <Button onClick={reset}>Try Again</Button>
             </div>
           )}
        </div>
      )}
    </div>
  );
};