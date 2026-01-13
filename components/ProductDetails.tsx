
import React, { useEffect, useState, useRef } from 'react';
import { Product } from '../types';
import { Button, Card, Spinner, Input, Badge } from './UI';
import { ArrowLeft, ShoppingCart, Star, CheckCircle, XCircle, MessageCircle, Send, Play, Brain, Heart, DollarSign, Box, Upload, X, Zap } from 'lucide-react';
import { generateProductReviewSummary, ReviewSummary, askProductQuestion, generateVideo, visualizeInSpace, blobToBase64 } from '../services/geminiService';
import { NegotiationModal } from './NegotiationModal';

interface ProductDetailsProps {
  product: Product;
  onBack: () => void;
  onAddToCart: (p: Product) => void;
  wishlist?: string[];
  onToggleWishlist?: (p: Product) => void;
}

export const ProductDetails: React.FC<ProductDetailsProps> = ({ product, onBack, onAddToCart, wishlist = [], onToggleWishlist }) => {
  const [summary, setSummary] = useState<ReviewSummary | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(true);
  
  // Chat State
  const [question, setQuestion] = useState('');
  const [chatHistory, setChatHistory] = useState<{role: 'user'|'model', text: string}[]>([]);
  const [chatLoading, setChatLoading] = useState(false);

  // Video State
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [generatingVideo, setGeneratingVideo] = useState(false);

  // Negotiation State
  const [isNegotiating, setIsNegotiating] = useState(false);
  const [discountCode, setDiscountCode] = useState<string | null>(null);

  // View In Room State
  const [isARModalOpen, setIsARModalOpen] = useState(false);
  const [roomImage, setRoomImage] = useState<string | null>(null);
  const [arResult, setArResult] = useState<string | null>(null);
  const [generatingAR, setGeneratingAR] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    const loadSummary = async () => {
      const data = await generateProductReviewSummary(product);
      setSummary(data);
      setLoadingSummary(false);
    };
    loadSummary();
  }, [product]);

  const handleAsk = async () => {
    if (!question.trim()) return;
    const q = question;
    setQuestion('');
    setChatHistory(prev => [...prev, { role: 'user', text: q }]);
    setChatLoading(true);

    const answer = await askProductQuestion(product, q, chatHistory);
    setChatHistory(prev => [...prev, { role: 'model', text: answer }]);
    setChatLoading(false);
  };

  const handleGenerateVideo = async () => {
    setGeneratingVideo(true);
    try {
      const url = await generateVideo(`Cinematic commercial for ${product.name}, ${product.category}, smooth camera motion`);
      setVideoUrl(url);
    } catch (e: any) {
      alert("Failed to generate video: " + e.message);
    } finally {
      setGeneratingVideo(false);
    }
  };

  const handleRoomUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
       const base64 = await blobToBase64(e.target.files[0]);
       setRoomImage(base64);
       setArResult(null);
    }
  };

  const handleGenerateAR = async () => {
    if (!roomImage) return;
    setGeneratingAR(true);
    try {
      const result = await visualizeInSpace(roomImage, product);
      setArResult(result);
    } catch (e) {
      alert("Failed to visualize product.");
    } finally {
      setGeneratingAR(false);
    }
  };

  const potentialPoints = Math.floor(product.price);
  const potentialXP = Math.floor(product.price * 10);
  const isWishlisted = wishlist.includes(product.id);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <Button variant="ghost" onClick={onBack} className="mb-6 pl-0 hover:pl-2 transition-all">
        <ArrowLeft className="h-4 w-4" /> Back to Products
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Left: Visuals */}
        <div className="space-y-6">
          <div className="aspect-square bg-gray-100 rounded-3xl overflow-hidden border border-gray-200 relative group shadow-sm">
             {videoUrl ? (
               <video controls autoPlay loop className="w-full h-full object-cover">
                 <source src={videoUrl} type="video/mp4" />
               </video>
             ) : (
               <img 
                 src={product.image} 
                 alt={product.name} 
                 onError={(e) => { e.currentTarget.src = `https://placehold.co/800x800/f3f4f6/9ca3af?text=${encodeURIComponent(product.category)}`; }}
                 className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                />
             )}
             
             {!videoUrl && (
               <div className="absolute bottom-4 right-4 flex gap-2">
                 <Button 
                   onClick={() => setIsARModalOpen(true)}
                   className="bg-white/80 backdrop-blur-md text-gray-900 hover:bg-white border border-gray-200 shadow-sm"
                 >
                   <Box className="h-4 w-4 mr-2" /> View in Room
                 </Button>
                 <Button 
                   onClick={handleGenerateVideo} 
                   disabled={generatingVideo}
                   className="bg-black/70 backdrop-blur-md text-white hover:bg-black/90 border border-white/20"
                 >
                   {generatingVideo ? <Spinner /> : <><Play className="h-4 w-4 fill-current" /> Veo Video</>}
                 </Button>
               </div>
             )}
          </div>
          
          {/* AI Review Digest */}
          <Card className="p-6 bg-gradient-to-br from-indigo-50 to-blue-50 border-blue-100">
             <div className="flex items-center gap-2 mb-4">
               <Brain className="h-5 w-5 text-indigo-600" />
               <h3 className="font-bold text-indigo-900">Gemini Review Digest</h3>
             </div>
             
             {loadingSummary ? (
               <div className="py-8 flex justify-center"><Spinner /></div>
             ) : summary ? (
               <div className="space-y-4">
                 <div className="flex items-center justify-between">
                    <p className="font-medium text-indigo-800 italic">"{summary.verdict}"</p>
                    <Badge color={summary.sentimentScore > 80 ? 'green' : 'yellow'}>{summary.sentimentScore}% Positive</Badge>
                 </div>
                 
                 <div className="grid grid-cols-2 gap-4">
                   <div>
                     <span className="text-xs font-bold text-green-700 uppercase mb-2 block">Pros</span>
                     <ul className="space-y-1">
                       {summary.pros.map((pro, i) => (
                         <li key={i} className="flex items-start gap-1.5 text-sm text-gray-700">
                           <CheckCircle className="h-4 w-4 text-green-500 shrink-0 mt-0.5" /> {pro}
                         </li>
                       ))}
                     </ul>
                   </div>
                   <div>
                     <span className="text-xs font-bold text-red-700 uppercase mb-2 block">Cons</span>
                     <ul className="space-y-1">
                       {summary.cons.map((con, i) => (
                         <li key={i} className="flex items-start gap-1.5 text-sm text-gray-700">
                           <XCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" /> {con}
                         </li>
                       ))}
                     </ul>
                   </div>
                 </div>
               </div>
             ) : (
               <p>Analysis unavailable.</p>
             )}
          </Card>
        </div>

        {/* Right: Info & Actions */}
        <div className="flex flex-col h-full">
           <div>
             <div className="flex items-center gap-2 mb-2">
               <Badge color="blue">{product.category}</Badge>
               <div className="flex items-center text-yellow-500">
                 <Star className="h-4 w-4 fill-current" />
                 <span className="ml-1 text-sm font-semibold text-gray-700">{product.rating}</span>
               </div>
               <span className="text-sm text-gray-400">({product.reviews} reviews)</span>
             </div>
             
             <h1 className="text-4xl font-extrabold text-gray-900 mb-4 leading-tight">{product.name}</h1>
             
             <div className="flex flex-wrap items-center gap-4 mb-6">
                <p className="text-3xl font-bold text-blue-600">${product.price.toFixed(2)}</p>
                <div className="flex items-center gap-2 bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-100 px-3 py-1.5 rounded-full shadow-sm">
                   <Zap className="h-4 w-4 text-yellow-600 fill-current" />
                   <div className="text-xs font-bold text-yellow-800">
                      Earn <span className="text-sm">{potentialPoints}</span> Pts & <span className="text-sm">{potentialXP}</span> XP
                   </div>
                </div>
                {discountCode && (
                  <span className="text-sm text-green-600 font-bold bg-green-100 px-2 py-1 rounded">
                    Discount applied: {discountCode}
                  </span>
                )}
             </div>
             
             <p className="text-lg text-gray-600 leading-relaxed mb-8">{product.description}</p>
             
             <div className="flex flex-col gap-3 mb-8">
                <div className="flex gap-4">
                  <Button onClick={() => onAddToCart(product)} className="flex-1 py-4 text-lg">
                    <ShoppingCart className="h-5 w-5" /> Add to Cart
                  </Button>
                  {onToggleWishlist && (
                    <button 
                      onClick={() => onToggleWishlist(product)}
                      className={`p-4 rounded-xl border transition-colors ${isWishlisted ? 'border-red-200 bg-red-50 text-red-500' : 'border-gray-200 hover:bg-gray-50 text-gray-400'}`}
                    >
                      <Heart className={`h-6 w-6 ${isWishlisted ? 'fill-current' : ''}`} />
                    </button>
                  )}
                </div>
                {/* Negotiation Button */}
                <button 
                  onClick={() => setIsNegotiating(true)}
                  disabled={!!discountCode}
                  className={`w-full py-3 rounded-lg font-medium border border-dashed transition-all flex items-center justify-center gap-2 ${discountCode ? 'bg-gray-50 text-gray-400 border-gray-200' : 'border-yellow-400 text-yellow-700 hover:bg-yellow-50'}`}
                >
                  <DollarSign className="h-4 w-4" /> 
                  {discountCode ? "Offer Accepted" : "Make an Offer (Negotiate Price)"}
                </button>
             </div>
           </div>

           {/* Smart FAQ Chat */}
           <div className="mt-auto border-t border-gray-100 pt-8">
             <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
               <MessageCircle className="h-5 w-5" /> Ask about this product
             </h3>
             
             <div className="bg-gray-50 rounded-xl p-4 mb-4 max-h-60 overflow-y-auto space-y-3">
               {chatHistory.length === 0 && (
                 <p className="text-sm text-gray-400 text-center italic">"Is this compatible with Mac?" <br/> "Does it come with a warranty?"</p>
               )}
               {chatHistory.map((msg, i) => (
                 <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                   <div className={`max-w-[85%] px-3 py-2 rounded-lg text-sm ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-800'}`}>
                     {msg.text}
                   </div>
                 </div>
               ))}
               {chatLoading && <div className="text-xs text-gray-400">Nexa is typing...</div>}
             </div>

             <div className="flex gap-2">
               <Input 
                 value={question} 
                 onChange={(e: any) => setQuestion(e.target.value)} 
                 onKeyDown={(e: any) => e.key === 'Enter' && handleAsk()}
                 placeholder="Type your question..." 
                 className="bg-white"
               />
               <Button onClick={handleAsk} disabled={chatLoading} variant="secondary">
                 <Send className="h-4 w-4" />
               </Button>
             </div>
           </div>
        </div>
      </div>

      {isNegotiating && (
        <NegotiationModal 
          product={product} 
          onClose={() => setIsNegotiating(false)} 
          onSuccess={(code) => {
            setDiscountCode(code);
            setIsNegotiating(false);
          }} 
        />
      )}

      {isARModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white relative">
            <button 
              onClick={() => setIsARModalOpen(false)}
              className="absolute top-4 right-4 p-2 bg-gray-100 rounded-full hover:bg-gray-200"
            >
              <X className="h-5 w-5" />
            </button>
            
            <div className="p-8">
              <h2 className="text-2xl font-bold mb-2">View in Your Space</h2>
              <p className="text-gray-500 mb-6">Upload a photo of your room, and Gemini will place the product in it realistically.</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Upload Section */}
                <div className="space-y-4">
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center cursor-pointer hover:bg-gray-50 transition-colors h-64 flex flex-col items-center justify-center"
                  >
                    {roomImage ? (
                      <img src={`data:image/jpeg;base64,${roomImage}`} alt="Room" className="max-h-full object-contain" />
                    ) : (
                      <>
                        <Upload className="h-8 w-8 text-gray-400 mb-2" />
                        <span className="font-semibold text-gray-600">Click to upload room photo</span>
                      </>
                    )}
                    <input ref={fileInputRef} type="file" onChange={handleRoomUpload} className="hidden" accept="image/*" />
                  </div>
                  <Button onClick={handleGenerateAR} disabled={!roomImage || generatingAR} className="w-full">
                     {generatingAR ? <Spinner /> : "Visualize Product"}
                  </Button>
                </div>

                {/* Result Section */}
                <div className="bg-gray-50 rounded-xl border border-gray-100 p-4 h-64 md:h-auto flex items-center justify-center relative overflow-hidden">
                   {generatingAR ? (
                     <div className="text-center">
                       <Spinner />
                       <p className="mt-2 text-sm text-gray-500">Gemini is editing the scene...</p>
                     </div>
                   ) : arResult ? (
                     <img src={arResult} alt="AR Result" className="w-full h-full object-contain rounded-lg" />
                   ) : (
                     <p className="text-gray-400 text-sm">Generated image will appear here</p>
                   )}
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
