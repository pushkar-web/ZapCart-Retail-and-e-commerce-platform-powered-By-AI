import React from 'react';
import { 
  LayoutGrid, 
  Tag, 
  Star, 
  RefreshCw, 
  Filter,
  Check
} from 'lucide-react';

interface SidebarProps {
  categories: string[];
  categoryCounts: Record<string, number>;
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  priceRange: [number, number];
  setPriceRange: (range: [number, number]) => void;
  minRating: number;
  setMinRating: (rating: number) => void;
  resetFilters: () => void;
  activeFiltersCount: number;
  availableTags: string[];
  selectedTags: string[];
  toggleTag: (tag: string) => void;
  className?: string; // Allow parent to inject style classes
}

export const Sidebar: React.FC<SidebarProps> = ({
  categories,
  categoryCounts,
  selectedCategory,
  setSelectedCategory,
  priceRange,
  setPriceRange,
  minRating,
  setMinRating,
  resetFilters,
  activeFiltersCount,
  availableTags,
  selectedTags,
  toggleTag,
  className = ""
}) => {
  
  const menuItemClass = (isActive: boolean) => 
    `w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
      isActive 
        ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' 
        : 'text-gray-600 hover:bg-gray-100'
    }`;

  const headerClass = "text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 mt-8 first:mt-0 px-1";

  return (
    <div className={`space-y-1 ${className}`}>
      
      {/* Header / Reset */}
      <div className="flex items-center justify-between mb-4 px-1">
        <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2">
          <Filter className="h-4 w-4" /> Filters
        </h2>
        {activeFiltersCount > 0 && (
          <button 
            onClick={resetFilters}
            className="text-xs text-red-600 hover:text-red-800 font-medium flex items-center gap-1 hover:bg-red-50 px-2 py-1 rounded transition-colors"
          >
            <RefreshCw className="h-3 w-3" /> Reset
          </button>
        )}
      </div>

      {/* Categories */}
      <nav>
          <div className={headerClass}>Collections</div>
          <div className="space-y-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={menuItemClass(selectedCategory === cat)}
            >
              <div className="flex items-center gap-2.5">
                {cat === 'All' ? <LayoutGrid className="h-4 w-4" /> : <Tag className="h-4 w-4" />}
                {cat}
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${selectedCategory === cat ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'}`}>
                {categoryCounts[cat] || 0}
              </span>
            </button>
          ))}
        </div>
      </nav>

      {/* Tags (Advanced Filtering) */}
      {availableTags.length > 0 && (
        <div className="pt-2">
          <div className={headerClass}>Popular Tags</div>
          <div className="flex flex-wrap gap-2">
            {availableTags.map(tag => {
              const isSelected = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  className={`text-xs px-2.5 py-1.5 rounded-lg border transition-all duration-200 flex items-center gap-1.5 ${isSelected ? 'bg-purple-600 border-purple-600 text-white font-semibold shadow-sm' : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'}`}
                >
                  {isSelected && <Check className="h-3 w-3" />}
                  {tag}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Price Range */}
      <div className="pt-2">
          <div className={headerClass}>Price Range</div>
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs">$</span>
                <input 
                  type="number"
                  min="0"
                  max={priceRange[1]}
                  value={priceRange[0]}
                  onChange={(e) => setPriceRange([Math.min(Number(e.target.value), priceRange[1]), priceRange[1]])}
                  className="w-full pl-6 pr-2 py-1.5 text-xs border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 bg-gray-50"
                />
              </div>
              <span className="text-gray-300">-</span>
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs">$</span>
                <input 
                  type="number"
                  min={priceRange[0]}
                  max="2000"
                  value={priceRange[1]}
                  onChange={(e) => setPriceRange([priceRange[0], Math.max(Number(e.target.value), priceRange[0])])}
                  className="w-full pl-6 pr-2 py-1.5 text-xs border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 bg-gray-50"
                />
              </div>
            </div>
            <input 
              type="range"
              min="0" max="2000"
              step="10"
              value={priceRange[1]}
              onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
              className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <div className="flex justify-between mt-2 text-[10px] text-gray-400 font-medium uppercase tracking-wide">
              <span>Min</span>
              <span>Max</span>
            </div>
          </div>
      </div>

      {/* Rating */}
      <div className="pt-2">
        <div className={headerClass}>Minimum Rating</div>
        <div className="space-y-1">
          {[4, 3, 2, 1].map((r) => (
            <button
              key={r}
              onClick={() => setMinRating(r === minRating ? 0 : r)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${minRating === r ? 'bg-yellow-50 border border-yellow-100' : 'hover:bg-gray-50'}`}
            >
              <div className="flex items-center gap-2">
                  <div className="flex text-yellow-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`h-3.5 w-3.5 ${i < r ? 'fill-current' : 'text-gray-300'}`} />
                    ))}
                  </div>
                  <span className={`text-xs ${minRating === r ? 'font-bold text-yellow-700' : 'text-gray-500'}`}>& Up</span>
              </div>
              {minRating === r && <Check className="h-3 w-3 text-yellow-600" />}
            </button>
          ))}
        </div>
      </div>

    </div>
  );
};