
import React, { useState, useEffect } from 'react';
import { HashRouter } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { ProductCatalog } from './components/ProductCatalog';
import { ProductDetails } from './components/ProductDetails';
import { ComparisonView } from './components/ComparisonView';
import { CartSidebar } from './components/CartSidebar';
import { ChatBot } from './components/ChatBot';
import { SellerDashboard } from './components/SellerDashboard';
import { VisualMatch } from './components/VisualMatch';
import { LiveVoice } from './components/LiveVoice';
import { GiftGenie } from './components/GiftGenie';
import { Lookbook } from './components/Lookbook';
import { CartPage } from './components/CartPage'; 
import { AuthModal } from './components/AuthModal';
import { UserProfilePage } from './components/UserProfilePage';
import { MOCK_PRODUCTS, MOCK_USER } from './constants';
import { getRecommendations, smartSearch } from './services/geminiService';
import { AppView, CartItem, Product, UserProfile } from './types';
import { Input, Spinner, Button, ToastContainer, ToastMessage } from './components/UI';
import { Search, Scale, MessageSquare, X, Sparkles, TrendingUp, ArrowRight, Gift, Star } from 'lucide-react';

const App: React.FC = () => {
  // --- Navigation & View State ---
  const [currentView, setCurrentView] = useState<AppView>(AppView.HOME);
  const [pendingView, setPendingView] = useState<AppView | null>(null);

  // --- Auth & User State ---
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // --- Data State ---
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [recommendedProducts, setRecommendedProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  // --- Cart, Wishlist & Comparison State ---
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [compareList, setCompareList] = useState<string[]>([]);
  const [isChatOpen, setIsChatOpen] = useState(false);

  // --- Toast State ---
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // --- Initialization ---
  useEffect(() => {
    // 1. Load User
    const storedUser = localStorage.getItem('nexcart_user');
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        // Merge with Mock default if gamification missing (legacy data)
        if (!parsed.gamification) {
           parsed.gamification = MOCK_USER.gamification;
           parsed.walletBalance = MOCK_USER.walletBalance;
        }
        setUser(parsed);
      } catch (e) {
        console.error("Failed to parse user", e);
      }
    }

    // 2. Load Wishlist from local storage if exists
    const storedWishlist = localStorage.getItem('nexcart_wishlist');
    if (storedWishlist) {
      try {
        setWishlist(JSON.parse(storedWishlist));
      } catch (e) {}
    }

    // 3. Load Initial Recommendations
    const fetchRecs = async () => {
      const prefs = user ? user.preferences : MOCK_USER.preferences;
      const recs = await getRecommendations(prefs);
      setRecommendedProducts(recs);
    };
    fetchRecs();
  }, []);

  // --- Notification Logic ---
  const addToast = (type: ToastMessage['type'], title: string, message: string) => {
    const id = Date.now().toString() + Math.random().toString().slice(2);
    setToasts(prev => [...prev, { id, type, title, message }]);
    // Removal logic handled by ToastItem component for better timing control
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const playLevelUpSound = () => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.5);
      
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    } catch (e) {
      console.error("Audio play failed", e);
    }
  };

  // --- Gamification Logic ---
  const updateUser = (updates: Partial<UserProfile>) => {
    setUser(prev => {
      if (!prev) return null;
      const updated = { ...prev, ...updates };
      localStorage.setItem('nexcart_user', JSON.stringify(updated));
      return updated;
    });
  };

  const addXpAndPoints = (amountSpent: number, taskBonusXp: number = 0, taskBonusPoints: number = 0) => {
    if (!user) return;

    // Logic: $1 = 10 XP, $1 = 1 Point
    const earnedXp = Math.floor(amountSpent * 10) + taskBonusXp;
    const earnedPoints = Math.floor(amountSpent) + taskBonusPoints;

    let { level, xp, nextLevelXp, points, rank, streak } = user.gamification;
    
    xp += earnedXp;
    points += earnedPoints;

    // Level Up Loop
    let leveledUp = false;
    while (xp >= nextLevelXp) {
      xp -= nextLevelXp;
      level++;
      nextLevelXp = Math.floor(nextLevelXp * 1.2); // +20% harder each level
      leveledUp = true;
    }

    // Rank Calculation
    if (level >= 50) rank = 'Elite';
    else if (level >= 40) rank = 'Diamond';
    else if (level >= 30) rank = 'Platinum';
    else if (level >= 20) rank = 'Gold';
    else if (level >= 10) rank = 'Silver';
    else rank = 'Bronze';

    updateUser({
      gamification: { level, xp, nextLevelXp, points, rank, streak }
    });

    if (leveledUp) {
      playLevelUpSound();
      addToast('levelup', 'LEVEL UP!', `You reached Level ${level} (${rank})! New perks unlocked.`);
    } else if (earnedPoints > 0) {
      addToast('reward', 'Rewards Earned', `+${earnedPoints} Points & +${earnedXp} XP`);
    }
  };

  const handleCompleteTask = (xpReward: number, pointsReward: number, taskName: string) => {
    if (!user) return setIsAuthModalOpen(true);
    addXpAndPoints(0, xpReward, pointsReward);
    addToast('success', 'Mission Complete', `Completed: ${taskName}`);
  };

  const handleRedeem = (pointsCost: number, rewardName: string, rewardValue: string) => {
    if (!user) return;
    if (user.gamification.points < pointsCost) {
      addToast('error', 'Insufficient Points', 'Keep shopping to earn more points!');
      return;
    }

    // Deduct points
    const newPoints = user.gamification.points - pointsCost;
    updateUser({
      gamification: { ...user.gamification, points: newPoints }
    });

    addToast('success', 'Reward Redeemed!', `You got: ${rewardName}. Code: ${rewardValue} (Copied to clipboard)`);
    navigator.clipboard.writeText(rewardValue);
  };

  // --- Authentication Handlers ---
  const handleLogin = (userProfile: UserProfile) => {
    // Ensure structure exists
    if (!userProfile.gamification) {
      userProfile.gamification = MOCK_USER.gamification;
      userProfile.walletBalance = MOCK_USER.walletBalance;
    }
    setUser(userProfile);
    localStorage.setItem('nexcart_user', JSON.stringify(userProfile));
    setIsAuthModalOpen(false);
    addToast('info', 'Welcome Back', `Logged in as ${userProfile.name}`);
    if (pendingView) {
      setCurrentView(pendingView);
      setPendingView(null);
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('nexcart_user');
    setCurrentView(AppView.HOME);
    addToast('info', 'Signed Out', 'See you next time!');
  };

  const handleOpenAuth = () => {
    setIsAuthModalOpen(true);
  };
  
  const navigateToProtected = (view: AppView) => {
    if (user) {
      setCurrentView(view);
    } else {
      setPendingView(view);
      setIsAuthModalOpen(true);
    }
  };

  // --- Cart Handlers ---
  const addToCart = (product: Product) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    if (currentView !== AppView.CART) {
       setIsCartOpen(true);
    }
    addToast('success', 'Added to Cart', `${product.name}`);
  };

  const updateQuantity = (id: string, delta: number) => {
    setCartItems(prev => prev.map(item => {
      if (item.id === id) {
        return { ...item, quantity: Math.max(0, item.quantity + delta) };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const removeFromCart = (id: string) => {
    setCartItems(prev => prev.filter(item => item.id !== id));
  };

  // --- Wishlist Handlers ---
  const handleToggleWishlist = (product: Product) => {
    setWishlist(prev => {
      const exists = prev.includes(product.id);
      let newWishlist;
      if (exists) {
        newWishlist = prev.filter(id => id !== product.id);
        addToast('info', 'Removed from Wishlist', product.name);
      } else {
        newWishlist = [...prev, product.id];
        addToast('success', 'Saved to Wishlist', product.name);
      }
      localStorage.setItem('nexcart_wishlist', JSON.stringify(newWishlist));
      return newWishlist;
    });
  };

  const handleCheckout = () => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }

    const total = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const tax = total * 0.08;
    const shipping = total > 100 ? 0 : 15;
    const finalTotal = total + tax + shipping;

    if (user.walletBalance < finalTotal) {
      addToast('error', 'Payment Failed', `Insufficient Wallet Balance ($${user.walletBalance.toFixed(2)})`);
      return;
    }

    const confirm = window.confirm(`Pay $${finalTotal.toFixed(2)} from your Digital Wallet?`);
    if (confirm) {
      // Deduct Money
      updateUser({ walletBalance: user.walletBalance - finalTotal });
      
      // Award XP/Points
      addXpAndPoints(total);

      // Clear Cart
      setCartItems([]);
      setIsCartOpen(false);
      
      addToast('success', 'Order Placed!', 'Receipt sent to email.');
      setCurrentView(AppView.PROFILE); 
    }
  };

  const cartTotalCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  // --- Navigation Handlers ---
  const handleViewProduct = (product: Product) => {
    setSelectedProduct(product);
    setCurrentView(AppView.PRODUCT_DETAILS);
  };

  const handleBackToHome = () => {
    setSelectedProduct(null);
    setCurrentView(AppView.HOME);
    setProducts(MOCK_PRODUCTS); 
    setSearchQuery('');
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    setCurrentView(AppView.SEARCH);
    const results = await smartSearch(searchQuery);
    setProducts(results);
    setIsSearching(false);
  };

  // --- Comparison Handlers ---
  const handleToggleCompare = (product: Product) => {
    setCompareList(prev => {
      if (prev.includes(product.id)) {
        return prev.filter(id => id !== product.id);
      }
      if (prev.length >= 3) {
        addToast('error', 'Limit Reached', 'Compare up to 3 items max.');
        return prev;
      }
      return [...prev, product.id];
    });
  };

  const startComparison = () => {
    if (compareList.length < 2) return;
    setCurrentView(AppView.COMPARISON);
  };

  const clearComparison = () => {
    setCompareList([]);
  };

  // --- View Rendering Logic ---
  const renderView = () => {
    switch (currentView) {
      case AppView.HOME:
      case AppView.SEARCH:
        // Pass specific props to ProductCatalog based on view
        return (
          <>
            {currentView === AppView.SEARCH ? (
               <div className="space-y-6">
                 <div className="flex gap-4 max-w-2xl mx-auto">
                   <Input 
                     value={searchQuery} 
                     onChange={(e: any) => setSearchQuery(e.target.value)}
                     onKeyDown={(e: any) => e.key === 'Enter' && handleSearch()}
                     placeholder="Search..." 
                     className="flex-1"
                   />
                   <Button onClick={handleSearch} disabled={isSearching} className="w-32">
                     {isSearching ? <Spinner /> : <><Search className="h-4 w-4" /> Search</>}
                   </Button>
                 </div>
                 {isSearching ? (
                   <div className="flex justify-center py-20"><Spinner /></div>
                 ) : (
                   <ProductCatalog
                     products={products}
                     title={products.length > 0 ? `Results: "${searchQuery}"` : "No results"} 
                     onAddToCart={addToCart}
                     onViewProduct={handleViewProduct} 
                     onToggleCompare={handleToggleCompare}
                     selectedForCompare={compareList}
                     wishlist={wishlist}
                     onToggleWishlist={handleToggleWishlist}
                   />
                 )}
               </div>
            ) : (
               <ProductCatalog 
                 products={MOCK_PRODUCTS} 
                 title="Explore Our Collection"
                 onAddToCart={addToCart}
                 onViewProduct={handleViewProduct} 
                 onToggleCompare={handleToggleCompare}
                 selectedForCompare={compareList}
                 wishlist={wishlist}
                 onToggleWishlist={handleToggleWishlist}
                 headerContent={
                    <div className="space-y-12">
                       <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-8 md:p-12 text-white flex flex-col md:flex-row items-center justify-between shadow-2xl shadow-blue-900/30 relative overflow-hidden group cursor-pointer" onClick={() => setCurrentView(AppView.GIFT_GENIE)}>
                          <div className="relative z-10 max-w-lg">
                             <div className="flex items-center gap-2 mb-4">
                                <span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">AI Powered</span>
                                <Sparkles className="h-4 w-4 text-yellow-300 animate-pulse" />
                             </div>
                             <h1 className="text-4xl md:text-5xl font-black leading-tight mb-6">Shopping Reimagined.</h1>
                             <p className="text-blue-100 text-lg mb-8 leading-relaxed">Experience the future of e-commerce with real-time AI personalization, 3D visualization, and instant style matching.</p>
                             <Button variant="secondary" size="lg" className="rounded-full px-8 shadow-xl">
                                Try Gift Genie <ArrowRight className="h-5 w-5 ml-2" />
                             </Button>
                          </div>
                          <div className="relative z-10 mt-8 md:mt-0">
                             <div className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/20 transform rotate-3 group-hover:rotate-6 transition-transform duration-500 shadow-2xl">
                                <Gift className="h-24 w-24 text-white drop-shadow-md" />
                             </div>
                          </div>
                          {/* Background FX */}
                          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-500/30 rounded-full blur-[120px] -mr-40 -mt-40 pointer-events-none"></div>
                          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-purple-500/30 rounded-full blur-[100px] -ml-20 -mb-20 pointer-events-none"></div>
                       </div>
                    </div>
                 }
               />
            )}
          </>
        );
      
      case AppView.PRODUCT_DETAILS:
        if (!selectedProduct) return <div>Product not found</div>;
        return (
          <ProductDetails 
            product={selectedProduct} 
            onBack={handleBackToHome} 
            onAddToCart={addToCart}
            wishlist={wishlist}
            onToggleWishlist={handleToggleWishlist}
          />
        );
      
      case AppView.COMPARISON:
        const itemsToCompare = MOCK_PRODUCTS.filter(p => compareList.includes(p.id));
        return (
          <ComparisonView 
            products={itemsToCompare} 
            onBack={() => setCurrentView(AppView.HOME)} 
            onAddToCart={addToCart} 
          />
        );

      case AppView.CART:
        return (
          <CartPage 
            items={cartItems} 
            onUpdateQuantity={updateQuantity} 
            onRemove={removeFromCart}
            onContinueShopping={() => setCurrentView(AppView.HOME)}
            onCheckout={handleCheckout}
          />
        );
      
      case AppView.SELLER_DASHBOARD:
        return <SellerDashboard />;
        
      case AppView.VISUAL_MATCH:
        return <VisualMatch onAddToCart={addToCart} />;

      case AppView.LIVE_ASSISTANT:
        return <LiveVoice />;
        
      case AppView.GIFT_GENIE:
        return <GiftGenie onAddToCart={addToCart} />;
        
      case AppView.LOOKBOOK:
        return <Lookbook onAddToCart={addToCart} />;
      
      case AppView.PROFILE:
        return user ? (
          <UserProfilePage 
            user={user} 
            wishlist={wishlist}
            onLogout={handleLogout} 
            onEdit={() => addToast('info', 'Coming Soon', 'Profile editing is under construction.')} 
            onCompleteTask={handleCompleteTask}
            onRedeem={handleRedeem}
          />
        ) : (
          <div className="flex justify-center items-center h-[50vh]">
             <Button onClick={() => setIsAuthModalOpen(true)}>Please Log In</Button>
          </div>
        );

      default:
        return <div>View not found</div>;
    }
  };

  return (
    <HashRouter>
      <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-slate-900">
        <Navbar 
          currentView={currentView} 
          setView={(view) => {
            if (view === AppView.SELLER_DASHBOARD) {
              navigateToProtected(view);
            } else {
              setCurrentView(view);
              if (view === AppView.HOME) {
                setProducts(MOCK_PRODUCTS);
                setSearchQuery('');
              }
            }
          }}
          cartCount={cartTotalCount} 
          user={user}
          onLoginClick={handleOpenAuth} 
          onLogoutClick={handleLogout}
        />
        
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 mb-20">
          {renderView()}
        </main>

        <CartSidebar 
          isOpen={isCartOpen} 
          onClose={() => setIsCartOpen(false)} 
          items={cartItems} 
          onUpdateQuantity={updateQuantity} 
          onRemove={removeFromCart}
        />

        <AuthModal 
          isOpen={isAuthModalOpen} 
          onClose={() => {
            setIsAuthModalOpen(false);
            setPendingView(null);
          }} 
          onLogin={handleLogin}
        />

        <ToastContainer toasts={toasts} removeToast={removeToast} />

        {compareList.length > 0 && currentView !== AppView.COMPARISON && (
          <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-40 bg-white shadow-2xl rounded-full px-6 py-3 border border-gray-200 flex items-center gap-4 animate-in slide-in-from-bottom-10">
            <span className="font-semibold text-gray-700">{compareList.length} selected</span>
            <div className="h-4 w-px bg-gray-300"></div>
            <button onClick={clearComparison} className="text-sm text-gray-500 hover:text-red-500">Clear</button>
            <Button onClick={startComparison} disabled={compareList.length < 2} className="rounded-full px-6">
               <Scale className="h-4 w-4" /> Compare Now
            </Button>
          </div>
        )}

        <div className="fixed bottom-6 right-6 z-[60]" style={{ zIndex: 60 }}>
           <button 
             onClick={() => setIsChatOpen(!isChatOpen)}
             className={`rounded-full p-4 shadow-xl transition-all duration-300 hover:scale-110 ring-4 ring-blue-50 flex items-center justify-center ${isChatOpen ? 'bg-gray-200 text-gray-600 rotate-90' : 'bg-blue-600 hover:bg-blue-700 text-white'}`}
           >
             {isChatOpen ? <X className="h-6 w-6" /> : <MessageSquare className="h-6 w-6" />}
           </button>
        </div>

        <ChatBot 
          isOpen={isChatOpen} 
          onClose={() => setIsChatOpen(false)} 
          contextProduct={currentView === AppView.PRODUCT_DETAILS ? selectedProduct : null}
        />

        <footer className="bg-white border-t border-gray-200 mt-auto">
          <div className="max-w-7xl mx-auto px-4 py-6 text-center text-gray-500 text-sm">
            © 2024 NexCart AI. Powered by Google Gemini & Veo.
          </div>
        </footer>
      </div>
    </HashRouter>
  );
};

export default App;
