import React, { useState, useMemo, useEffect } from 'react';
import { Product } from '../types';
import { Sidebar } from './Sidebar';
import { Pagination } from './Pagination';
import { ProductList } from './ProductList';
import { ArrowDownWideNarrow, X, Filter } from 'lucide-react';
import { Button } from './UI';

interface ProductCatalogProps {
  products: Product[];
  title?: string;
  onAddToCart: (product: Product) => void;
  onViewProduct?: (product: Product) => void;
  onToggleCompare?: (product: Product) => void;
  selectedForCompare?: string[];
  headerContent?: React.ReactNode;
}

const ITEMS_PER_PAGE = 12;

export const ProductCatalog: React.FC<ProductCatalogProps> = ({
  products,
  title,
  onAddToCart,
  onViewProduct,
  onToggleCompare,
  selectedForCompare,
  headerContent
}) => {
  // --- State Management ---
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 2000]);
  const [minRating, setMinRating] = useState<number>(0);
  const [sortOption, setSortOption] = useState<string>('featured');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // --- Derived Data ---
  
  // 1. Calculate Categories
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { 'All': products.length };
    products.forEach(p => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return counts;
  }, [products]);

  const categories = useMemo(() => ['All', ...Object.keys(categoryCounts).filter(c => c !== 'All')], [categoryCounts]);

  // 2. Calculate Available Tags (Context-Aware)
  const availableTags = useMemo(() => {
    const categoryProducts = selectedCategory === 'All' 
      ? products 
      : products.filter(p => p.category === selectedCategory);

    const allTags = categoryProducts.flatMap(p => p.tags);
    const tagCounts = allTags.reduce((acc, tag) => {
      acc[tag] = (acc[tag] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    return Object.entries(tagCounts)
      .sort((a: [string, number], b: [string, number]) => b[1] - a[1])
      .slice(0, 25)
      .map(([tag]) => tag);
  }, [products, selectedCategory]);

  // 3. Filter & Sort Logic
  const filteredProducts = useMemo(() => {
    let result = products;

    if (selectedCategory !== 'All') {
      result = result.filter(p => p.category === selectedCategory);
    }

    result = result.filter(p => p.price >= priceRange[0] && p.price <= priceRange[1]);
    
    if (minRating > 0) {
      result = result.filter(p => p.rating >= minRating);
    }

    if (selectedTags.length > 0) {
      result = result.filter(p => selectedTags.some(tag => p.tags.includes(tag)));
    }

    if (sortOption === 'price-low') {
      result = [...result].sort((a, b) => a.price - b.price);
    } else if (sortOption === 'price-high') {
      result = [...result].sort((a, b) => b.price - a.price);
    } else if (sortOption === 'rating') {
      result = [...result].sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [products, selectedCategory, priceRange, minRating, sortOption, selectedTags]);

  // 4. Pagination
  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredProducts, currentPage]);

  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
  const activeFiltersCount = 
    (selectedCategory !== 'All' ? 1 : 0) + 
    (priceRange[0] > 0 || priceRange[1] < 2000 ? 1 : 0) + 
    (minRating > 0 ? 1 : 0) +
    selectedTags.length;

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, priceRange, minRating, sortOption, selectedTags]);

  useEffect(() => {
    setSelectedTags([]);
  }, [selectedCategory]);

  const resetFilters = () => {
    setSelectedCategory('All');
    setPriceRange([0, 2000]);
    setMinRating(0);
    setSelectedTags([]);
    setSortOption('featured');
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const scrollToTop = () => {
    const el = document.getElementById('catalog-top');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  // --- Render ---
  return (
    <div id="catalog-top" className="flex flex-col md:flex-row gap-8 items-start relative min-h-screen">
      
      {/* 
        DESKTOP SIDEBAR 
        - Hidden on mobile (md:hidden)
        - Block on desktop (md:block)
        - Sticky position
      */}
      <aside className="hidden md:block w-64 shrink-0 sticky top-24 h-[calc(100vh-8rem)] overflow-y-auto no-scrollbar pb-10">
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <Sidebar 
            categories={categories}
            categoryCounts={categoryCounts}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            priceRange={priceRange}
            setPriceRange={setPriceRange}
            minRating={minRating}
            setMinRating={setMinRating}
            resetFilters={resetFilters}
            activeFiltersCount={activeFiltersCount}
            availableTags={availableTags}
            selectedTags={selectedTags}
            toggleTag={toggleTag}
          />
        </div>
      </aside>

      {/* 
        MOBILE FILTER BUTTON
        - Visible on mobile (md:hidden)
      */}
      <div className="md:hidden w-full mb-4">
         <Button 
           onClick={() => setShowMobileFilters(true)} 
           className="w-full justify-between bg-white text-gray-800 border border-gray-200 hover:bg-gray-50 shadow-sm"
         >
            <span className="flex items-center gap-2"><Filter className="h-4 w-4" /> Filters & Categories</span>
            {activeFiltersCount > 0 && (
              <span className="bg-blue-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {activeFiltersCount}
              </span>
            )}
         </Button>
      </div>

      {/* 
        MOBILE FILTER DRAWER (Overlay)
      */}
      {showMobileFilters && (
        <div className="fixed inset-0 z-[60] flex justify-end">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowMobileFilters(false)}></div>
          
          {/* Drawer Content */}
          <div className="relative w-full max-w-xs bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h2 className="text-lg font-bold text-gray-900">Filters</h2>
              <button onClick={() => setShowMobileFilters(false)} className="p-2 bg-white rounded-full text-gray-500 hover:text-red-500 shadow-sm">
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-5">
              <Sidebar 
                categories={categories}
                categoryCounts={categoryCounts}
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
                priceRange={priceRange}
                setPriceRange={setPriceRange}
                minRating={minRating}
                setMinRating={setMinRating}
                resetFilters={resetFilters}
                activeFiltersCount={activeFiltersCount}
                availableTags={availableTags}
                selectedTags={selectedTags}
                toggleTag={toggleTag}
              />
            </div>

            <div className="p-5 border-t border-gray-100 bg-gray-50">
              <Button onClick={() => setShowMobileFilters(false)} className="w-full shadow-lg">
                Show {filteredProducts.length} Results
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 w-full min-w-0 space-y-6">
        
        {headerContent && (
          <div className="mb-8 space-y-8 animate-in fade-in">
            {headerContent}
          </div>
        )}

        {/* Catalog Header & Controls */}
        <div id="main-catalog" className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-gray-100 pb-4 gap-4">
           <div>
             <h2 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
               {title || (selectedCategory === 'All' ? "All Products" : selectedCategory)}
             </h2>
             <p className="text-sm text-gray-500 mt-1">
               Showing <span className="font-bold text-gray-900">
                 {filteredProducts.length > 0 ? (currentPage - 1) * ITEMS_PER_PAGE + 1 : 0} - {Math.min(currentPage * ITEMS_PER_PAGE, filteredProducts.length)}
               </span> of <span className="font-bold text-gray-900">{filteredProducts.length}</span> items
             </p>
           </div>
           
           <div className="flex items-center gap-4">
             <div className="relative group w-full sm:w-auto">
               <select 
                 value={sortOption} 
                 onChange={(e) => setSortOption(e.target.value)}
                 className="w-full sm:w-48 appearance-none bg-white pl-4 pr-10 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer shadow-sm transition-all"
               >
                 <option value="featured">✨ Featured</option>
                 <option value="price-low">💰 Price: Low to High</option>
                 <option value="price-high">💎 Price: High to Low</option>
                 <option value="rating">⭐ Top Rated</option>
               </select>
               <ArrowDownWideNarrow className="h-4 w-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none group-hover:text-blue-500 transition-colors" />
             </div>
           </div>
        </div>

        {/* Active Filters Display */}
        {activeFiltersCount > 0 && (
           <div className="flex flex-wrap gap-2 items-center bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
             <span className="text-xs font-bold text-gray-500 mr-2 uppercase tracking-wide">Active:</span>
             {selectedCategory !== 'All' && (
               <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-100 shadow-sm animate-in zoom-in-95">
                 {selectedCategory} <X className="h-3 w-3 cursor-pointer hover:text-red-500" onClick={() => setSelectedCategory('All')} />
               </span>
             )}
             {selectedTags.map(tag => (
                <span key={tag} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-purple-50 text-purple-700 border border-purple-100 shadow-sm animate-in zoom-in-95">
                 {tag} <X className="h-3 w-3 cursor-pointer hover:text-red-500" onClick={() => toggleTag(tag)} />
               </span>
             ))}
             {(priceRange[0] > 0 || priceRange[1] < 2000) && (
               <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-green-50 text-green-700 border border-green-100 shadow-sm animate-in zoom-in-95">
                 ${priceRange[0]} - ${priceRange[1]} <X className="h-3 w-3 cursor-pointer hover:text-red-500" onClick={() => setPriceRange([0, 2000])} />
               </span>
             )}
             {minRating > 0 && (
               <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-yellow-50 text-yellow-700 border border-yellow-100 shadow-sm animate-in zoom-in-95">
                 {minRating}+ Stars <X className="h-3 w-3 cursor-pointer hover:text-red-500" onClick={() => setMinRating(0)} />
               </span>
             )}
             <button onClick={resetFilters} className="text-xs text-red-500 hover:text-red-700 hover:bg-red-50 px-2 py-1 rounded transition-colors font-medium ml-auto">Reset</button>
           </div>
        )}

        <ProductList 
          products={paginatedProducts} 
          onAddToCart={onAddToCart}
          onViewProduct={onViewProduct}
          onToggleCompare={onToggleCompare}
          selectedForCompare={selectedForCompare}
          gridCols={3} 
        />

        <Pagination 
           currentPage={currentPage}
           totalPages={totalPages}
           onPageChange={(p) => {
             setCurrentPage(p);
             scrollToTop();
           }}
        />
      </div>
    </div>
  );
};