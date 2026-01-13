
import React, { useEffect, useState } from 'react';
import { Product } from '../types';
import { generateComparison, ComparisonResult } from '../services/geminiService';
import { Button, Card, Spinner, Badge } from './UI';
import { ArrowLeft, Trophy, Check, ShoppingCart } from 'lucide-react';

interface ComparisonViewProps {
  products: Product[];
  onBack: () => void;
  onAddToCart: (p: Product) => void;
}

export const ComparisonView: React.FC<ComparisonViewProps> = ({ products, onBack, onAddToCart }) => {
  const [data, setData] = useState<ComparisonResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const result = await generateComparison(products);
      setData(result);
      setLoading(false);
    };
    fetchData();
  }, [products]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Spinner />
        <p className="text-gray-500 animate-pulse">Gemini is analyzing specs, reviews, and features...</p>
      </div>
    );
  }

  if (!data) return <div>Error loading comparison.</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={onBack}><ArrowLeft className="h-4 w-4" /> Back</Button>
        <h1 className="text-2xl font-bold">Smart Comparison</h1>
      </div>

      <Card className="p-6 bg-indigo-50 border border-indigo-100">
        <h3 className="font-semibold text-indigo-900 mb-2 flex items-center gap-2">
          <Trophy className="h-5 w-5 text-indigo-600" />
          AI Verdict
        </h3>
        <p className="text-indigo-800 leading-relaxed">{data.summary}</p>
      </Card>

      <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm bg-white">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr>
              <th className="p-4 border-b border-gray-100 bg-gray-50/50 w-1/4">Feature</th>
              {products.map(p => (
                <th key={p.id} className={`p-4 border-b border-gray-100 min-w-[200px] ${data.winnerId === p.id ? 'bg-yellow-50/50' : ''}`}>
                  <div className="flex flex-col items-center text-center space-y-2">
                    <img 
                      src={p.image} 
                      alt={p.name} 
                      onError={(e) => { e.currentTarget.src = `https://placehold.co/100x100?text=${p.category}`; }}
                      className="h-24 w-24 object-cover rounded-lg" 
                    />
                    <span className="font-bold text-sm text-gray-900 line-clamp-2 h-10">{p.name}</span>
                    <span className="font-bold text-blue-600">${p.price}</span>
                    {data.winnerId === p.id && (
                      <Badge color="yellow">Winner</Badge>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.features.map((row, idx) => (
              <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                <td className="p-4 border-b border-gray-100 font-medium text-gray-600">{row.feature}</td>
                {row.values.map((val, vIdx) => (
                  <td key={vIdx} className={`p-4 border-b border-gray-100 text-center text-gray-800 ${products[vIdx].id === data.winnerId ? 'bg-yellow-50/20' : ''}`}>
                    {val}
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <td className="p-4"></td>
              {products.map(p => (
                <td key={p.id} className="p-4 text-center">
                  <Button onClick={() => onAddToCart(p)} className="w-full justify-center">
                    <ShoppingCart className="h-4 w-4" /> Add
                  </Button>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      
      {data.winnerId && (
        <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-100 flex gap-4 items-start">
           <Trophy className="h-6 w-6 text-yellow-600 shrink-0" />
           <div>
             <h4 className="font-bold text-yellow-800">Why {products.find(p => p.id === data.winnerId)?.name} wins:</h4>
             <p className="text-yellow-700 text-sm mt-1">{data.winnerReason}</p>
           </div>
        </div>
      )}
    </div>
  );
};
