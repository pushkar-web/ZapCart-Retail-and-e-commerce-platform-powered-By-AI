
import React from 'react';
import { Product } from '../types';
import { ShoppingCart, Star, Heart, CheckSquare, Square } from 'lucide-react';

interface ProductListProps {
  products: Product[];
  onAddToCart: (product: Product) => void;
  onViewProduct?: (product: Product) => void;
  onToggleCompare?: (product: Product) => void;
  selectedForCompare?: string[];
  wishlist?: string[];
  onToggleWishlist?: (product: Product) => void;
  title?: string;
  gridCols?: 2 | 3 | 4; 
}

export const ProductList: React.FC<ProductListProps> = ({ 
  products, 
  onAddToCart, 
  onViewProduct, 
  onToggleCompare,
  selectedForCompare = [],
  wishlist = [],
  onToggleWishlist,
  title,
  gridCols = 4
}) => {
  
  const gridClass = {
    2: 'sm:grid-cols-2',
    3: 'sm:grid-cols-2 lg:grid-cols-3',
    4: 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
  }[gridCols];

  return (
    <div className="space-y-6">
      {title && (
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">{title}</h2>
        </div>
      )}
      
      {products.length === 0 ? (
        <div className="text-center py-20 bg-gray-50 rounded-xl border border-dashed border-gray-200">
          <p className="text-gray-500 font-medium">No products match your criteria.</p>
        </div>
      ) : (
        <div className={`grid grid-cols-1 gap-6 ${gridClass} animate-in fade-in duration-500`}>
          {products.map(product => {
            const isSelected = selectedForCompare.includes(product.id);
            const isWishlisted = wishlist.includes(product.id);

            return (
              <div 
                key={product.id} 
                onClick={() => onViewProduct && onViewProduct(product)}
                className={`group relative bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col border cursor-pointer ${isSelected ? 'border-blue-500 ring-2 ring-blue-100' : 'border-gray-100'}`}
              >
                {/* Image Container */}
                <div className="relative aspect-[4/3] overflow-hidden rounded-t-2xl bg-gray-50">
                  <img 
                    src={product.image} 
                    alt={product.name} 
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = `https://placehold.co/600x400/f3f4f6/9ca3af?text=${encodeURIComponent(product.category)}`;
                    }}
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700 ease-out" 
                  />
                  
                  <div className="absolute top-3 left-3">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-white/95 backdrop-blur-sm text-gray-800 shadow-sm">
                      {product.category}
                    </span>
                  </div>

                  {onToggleCompare && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleCompare(product);
                      }}
                      className={`absolute top-3 right-14 p-2 rounded-full backdrop-blur-sm transition-colors z-20 shadow-sm ${isSelected ? 'bg-blue-600 text-white' : 'bg-white/90 text-gray-400 hover:text-blue-600'}`}
                      title="Compare"
                    >
                      {isSelected ? <CheckSquare className="h-4 w-4" /> : <Square className="h-4 w-4" />}
                    </button>
                  )}

                  {onToggleWishlist && (
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleWishlist(product);
                      }}
                      className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-sm transition-all shadow-sm transform group-hover:translate-y-0 duration-300 z-20 ${isWishlisted ? 'bg-red-50 text-red-500 opacity-100' : 'bg-white/90 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 translate-y-2'}`}
                    >
                      <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
                    </button>
                  )}

                  <div className="absolute inset-x-0 bottom-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-in-out bg-gradient-to-t from-black/60 to-transparent pt-12 flex justify-center">
                    <span className="text-white font-bold text-sm tracking-wide">
                      View Details
                    </span>
                  </div>
                </div>

                <div className="p-5 flex flex-col flex-1">
                  <div className="flex justify-between items-start mb-2 h-14">
                    <h3 className="text-gray-900 font-bold text-lg leading-snug line-clamp-2" title={product.name}>
                      {product.name}
                    </h3>
                  </div>
                  
                  <div className="flex items-center mb-3">
                    <div className="flex text-yellow-400">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`h-3.5 w-3.5 ${i < Math.floor(product.rating) ? 'fill-current' : 'text-gray-200'}`} />
                      ))}
                    </div>
                    <span className="text-xs font-medium text-gray-500 ml-2">({product.reviews})</span>
                  </div>

                  <p className="text-sm text-gray-500 line-clamp-2 mb-4 flex-1 font-light leading-relaxed">{product.description}</p>

                  <div className="mt-auto flex items-center justify-between pt-4 border-t border-gray-50">
                    <div className="flex flex-col">
                      <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Price</span>
                      <span className="text-xl font-extrabold text-blue-600">${product.price.toFixed(2)}</span>
                    </div>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation(); 
                        onAddToCart(product);
                      }}
                      className="p-2.5 bg-gray-900 hover:bg-blue-600 text-white rounded-xl shadow-lg shadow-gray-200 hover:shadow-blue-200 transition-all z-10 transform active:scale-95"
                      title="Quick Add to Cart"
                    >
                      <ShoppingCart className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
