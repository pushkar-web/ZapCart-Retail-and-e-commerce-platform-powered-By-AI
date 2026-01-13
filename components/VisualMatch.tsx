import React, { useState, useRef } from 'react';
import { Camera, Upload, Sparkles, Search, X } from 'lucide-react';
import { Button, Card, Spinner } from './UI';
import { getVisualMatches, blobToBase64 } from '../services/geminiService';
import { ProductList } from './ProductList';
import { Product } from '../types';

export const VisualMatch: React.FC<{ onAddToCart: (p: Product) => void }> = ({ onAddToCart }) => {
  const [image, setImage] = useState<string | null>(null);
  const [fileType, setFileType] = useState<string>('image/jpeg');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<{matches: Product[], analysis: string} | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setFileType(file.type);
      const base64 = await blobToBase64(file);
      setImage(base64);
      setResults(null); // Reset previous results
      analyze(base64, file.type);
    }
  };

  const analyze = async (base64: string, mime: string) => {
    setLoading(true);
    try {
      const data = await getVisualMatches(base64, mime);
      setResults(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const clearImage = () => {
    setImage(null);
    setResults(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="max-w-6xl mx-auto space-y-12">
      {/* Hero / Upload Section */}
      <div className="text-center space-y-6">
        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
          See it. <span className="text-blue-600">Match it.</span> Buy it.
        </h1>
        <p className="text-lg text-gray-500 max-w-2xl mx-auto">
          Upload a photo of an outfit, furniture, or gadget you love, and our AI will find similar items in our inventory.
        </p>

        <Card className="max-w-xl mx-auto border-2 border-dashed border-gray-300 hover:border-blue-400 transition-colors bg-gray-50/50">
          {!image ? (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="p-12 cursor-pointer flex flex-col items-center justify-center space-y-4"
            >
              <div className="bg-blue-100 p-4 rounded-full">
                <Camera className="h-8 w-8 text-blue-600" />
              </div>
              <div className="text-sm">
                <span className="font-semibold text-blue-600">Upload an image</span> or drag and drop
              </div>
              <p className="text-xs text-gray-400">PNG, JPG up to 5MB</p>
            </div>
          ) : (
            <div className="relative p-4">
              <img src={`data:${fileType};base64,${image}`} alt="Uploaded" className="max-h-64 mx-auto rounded-lg shadow-md" />
              <button 
                onClick={clearImage}
                className="absolute top-6 right-6 p-1 bg-black/50 text-white rounded-full hover:bg-black/70"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          )}
          <input ref={fileInputRef} type="file" onChange={handleFileChange} className="hidden" accept="image/*" />
        </Card>
      </div>

      {/* Results Section */}
      {loading && (
        <div className="text-center py-12">
          <Spinner />
          <p className="mt-4 text-gray-500 animate-pulse">Scanning visual patterns...</p>
        </div>
      )}

      {!loading && results && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div className="bg-gradient-to-r from-indigo-50 to-blue-50 p-6 rounded-2xl border border-blue-100 flex items-start gap-4">
             <div className="bg-white p-2 rounded-full shadow-sm">
               <Sparkles className="h-5 w-5 text-blue-600" />
             </div>
             <div>
               <h3 className="font-semibold text-blue-900">AI Visual Analysis</h3>
               <p className="text-blue-800 mt-1">{results.analysis}</p>
             </div>
          </div>
          
          <ProductList 
             title="Visually Similar Matches" 
             products={results.matches} 
             onAddToCart={onAddToCart} 
          />
        </div>
      )}
    </div>
  );
};
