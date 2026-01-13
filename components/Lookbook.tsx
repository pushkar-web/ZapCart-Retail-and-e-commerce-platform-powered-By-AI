
import React, { useState } from 'react';
import { Sparkles, Palette, ArrowRight, Camera } from 'lucide-react';
import { Button, Card, Spinner } from './UI';
import { generateLookbook } from '../services/geminiService';
import { Product } from '../types';
import { ProductList } from './ProductList';

export const Lookbook: React.FC<{ onAddToCart: (p: Product) => void }> = ({ onAddToCart }) => {
  const [vibe, setVibe] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    title: string;
    description: string;
    products: Product[];
    imageUrl?: string;
  } | null>(null);

  const handleCurate = async (vibeText: string) => {
    if (!vibeText) return;
    setLoading(true);
    setVibe(vibeText);
    try {
      const data = await generateLookbook(vibeText);
      setResult(data);
    } catch (e) {
      console.error(e);
      alert("Failed to curate lookbook. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const suggestions = ["Cyberpunk Gamer Room", "Minimalist Zen Office", "Boho Chic Living Room", "90s Retro Fashion", "Smart Home of the Future"];

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 space-y-12">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-extrabold text-gray-900 flex items-center justify-center gap-3">
          <Palette className="h-10 w-10 text-purple-600" />
          ZapStyle Curator
        </h1>
        <p className="text-xl text-gray-500 max-w-2xl mx-auto">
          Describe a vibe, aesthetic, or occasion. Gemini will visualize it and find the matching gear.
        </p>
      </div>

      {/* Input Section */}
      <Card className="max-w-3xl mx-auto p-6 bg-gradient-to-r from-purple-50 to-pink-50 border-purple-100">
        <div className="flex gap-4 mb-4">
          <input 
            type="text" 
            value={vibe}
            onChange={(e) => setVibe(e.target.value)}
            placeholder="e.g. 'A cozy reading nook for rainy days'..."
            className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-purple-500 outline-none text-lg"
            onKeyDown={(e) => e.key === 'Enter' && handleCurate(vibe)}
          />
          <Button onClick={() => handleCurate(vibe)} disabled={loading || !vibe} className="bg-purple-600 hover:bg-purple-700 px-6">
            {loading ? <Spinner /> : <><Sparkles className="h-5 w-5" /> Curate</>}
          </Button>
        </div>
        <div className="flex flex-wrap gap-2 justify-center">
          {suggestions.map(s => (
            <button 
              key={s} 
              onClick={() => handleCurate(s)}
              className="text-xs px-3 py-1 bg-white rounded-full text-gray-600 hover:text-purple-600 hover:shadow-sm border border-transparent hover:border-purple-200 transition-all"
            >
              {s}
            </button>
          ))}
        </div>
      </Card>

      {/* Result Section */}
      {loading ? (
        <div className="text-center py-20 space-y-4">
          <Spinner />
          <p className="text-purple-600 font-medium animate-pulse">Dreaming up your style...</p>
          <p className="text-xs text-gray-400">Generating 2K Visualization & Selecting Products</p>
        </div>
      ) : result ? (
        <div className="animate-in fade-in slide-in-from-bottom-8 duration-700 space-y-12">
          
          {/* Mood Board Header */}
          <div className="relative rounded-3xl overflow-hidden shadow-2xl group">
             {result.imageUrl ? (
               <img src={result.imageUrl} alt={result.title} className="w-full h-[500px] object-cover transition-transform duration-1000 group-hover:scale-105" />
             ) : (
               <div className="w-full h-[300px] bg-gray-200 flex items-center justify-center text-gray-400">Visualization Unavailable</div>
             )}
             <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-8 md:p-12">
               <h2 className="text-4xl md:text-5xl font-bold text-white mb-2">{result.title}</h2>
               <p className="text-lg text-gray-200 max-w-2xl font-light leading-relaxed">
                 {result.description}
               </p>
             </div>
          </div>

          {/* Shop The Look */}
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
             <div className="flex items-center gap-2 mb-6">
               <ArrowRight className="h-6 w-6 text-purple-600" />
               <h3 className="text-2xl font-bold text-gray-900">Shop The Look</h3>
             </div>
             
             {result.products.length > 0 ? (
               <ProductList products={result.products} onAddToCart={onAddToCart} />
             ) : (
               <p className="text-gray-500">No exact matches found in inventory for this specific look, but the vibe is set!</p>
             )}
          </div>

        </div>
      ) : null}
    </div>
  );
};