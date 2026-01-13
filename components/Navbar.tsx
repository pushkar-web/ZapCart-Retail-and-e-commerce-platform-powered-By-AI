
import React, { useState } from 'react';
import { ShoppingCart, Search, Menu, User, Sparkles, LayoutDashboard, Camera, Mic, Gift, Palette, LogOut, ChevronDown, Award } from 'lucide-react';
import { AppView, UserProfile } from '../types';
import { Button } from './UI';

interface NavbarProps {
  currentView: AppView;
  setView: (view: AppView) => void;
  cartCount: number;
  user: UserProfile | null;
  onLoginClick: () => void;
  onLogoutClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, setView, cartCount, user, onLoginClick, onLogoutClick }) => {
  const [isListening, setIsListening] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const handleVoiceSearch = () => {
    if (!('webkitSpeechRecognition' in window)) {
      alert("Voice search is not supported in this browser.");
      return;
    }

    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setView(AppView.SEARCH);
      alert(`You said: "${transcript}". (Voice Search Simulation: Navigating to Search)`);
    };

    recognition.onerror = (event: any) => {
      console.error(event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <div className="flex items-center cursor-pointer group" onClick={() => setView(AppView.HOME)}>
            <div className="bg-blue-600 p-1.5 rounded-lg mr-2 transition-transform group-hover:scale-110">
              <Sparkles className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
              Zapcart
            </span>
          </div>

          {/* Center Search Bar (Desktop) */}
          <div className="hidden md:flex flex-1 max-w-lg mx-8 relative">
             <div className="relative w-full">
               <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                 <Search className="h-4 w-4 text-gray-400" />
               </div>
               <input 
                 type="text" 
                 placeholder="Search products..." 
                 className="block w-full pl-10 pr-10 py-2 border border-gray-200 rounded-full leading-5 bg-gray-50 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500 sm:text-sm transition-all"
                 onFocus={() => setView(AppView.SEARCH)}
               />
               <button 
                 onClick={handleVoiceSearch}
                 className={`absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer hover:text-blue-600 transition-colors ${isListening ? 'text-red-500 animate-pulse' : 'text-gray-400'}`}
                 title="Voice Search"
               >
                 <Mic className="h-4 w-4" />
               </button>
             </div>
          </div>

          {/* Desktop Nav Actions */}
          <div className="hidden md:flex items-center space-x-1">
            <button 
              onClick={() => setView(AppView.VISUAL_MATCH)}
              className={`flex items-center gap-2 px-3 py-2 rounded-full text-xs font-medium transition-all duration-200 ${currentView === AppView.VISUAL_MATCH ? 'text-purple-700 bg-purple-50 ring-1 ring-purple-100' : 'text-gray-600 hover:text-purple-600 hover:bg-purple-50'}`}
            >
              <Camera className="h-3.5 w-3.5" />
              Visual Match
            </button>
            <button 
              onClick={() => setView(AppView.LOOKBOOK)}
              className={`flex items-center gap-2 px-3 py-2 rounded-full text-xs font-medium transition-all duration-200 ${currentView === AppView.LOOKBOOK ? 'text-indigo-700 bg-indigo-50 ring-1 ring-indigo-100' : 'text-gray-600 hover:text-indigo-600 hover:bg-indigo-50'}`}
            >
              <Palette className="h-3.5 w-3.5" />
              Curator
            </button>
             <button 
              onClick={() => setView(AppView.GIFT_GENIE)}
              className={`flex items-center gap-2 px-3 py-2 rounded-full text-xs font-medium transition-all duration-200 ${currentView === AppView.GIFT_GENIE ? 'text-pink-700 bg-pink-50 ring-1 ring-pink-100' : 'text-gray-600 hover:text-pink-600 hover:bg-pink-50'}`}
            >
              <Gift className="h-3.5 w-3.5" />
              Gifts
            </button>
             <button 
              onClick={() => setView(AppView.LIVE_ASSISTANT)}
              className={`flex items-center gap-2 px-3 py-2 rounded-full text-xs font-medium transition-all duration-200 ${currentView === AppView.LIVE_ASSISTANT ? 'text-red-700 bg-red-50 ring-1 ring-red-100' : 'text-gray-600 hover:text-red-600 hover:bg-red-50'}`}
            >
              <Mic className="h-3.5 w-3.5" />
              Live
            </button>
          </div>

          {/* Right Actions */}
          <div className="flex items-center space-x-3 ml-2">
             <button 
               onClick={() => setView(AppView.SELLER_DASHBOARD)}
               className={`p-2 hover:text-gray-900 transition-colors ${currentView === AppView.SELLER_DASHBOARD ? 'text-blue-600 bg-blue-50 rounded-lg' : 'text-gray-500'}`}
               title="Seller Dashboard"
             >
               <LayoutDashboard className="h-5 w-5" />
             </button>
             
             <div className="h-6 w-px bg-gray-200"></div>
             
             <button 
              onClick={() => setView(AppView.CART)}
              className="relative p-2 text-gray-600 hover:text-blue-600 transition-colors group"
            >
              <ShoppingCart className="h-6 w-6 transition-transform group-hover:scale-110" />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-red-500 rounded-full shadow-sm">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Auth Button / Profile */}
            {user ? (
              <div className="relative">
                <button 
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-2 pl-1 pr-1 py-1 rounded-full hover:bg-gray-100 transition-colors border border-transparent hover:border-gray-200"
                >
                  <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-sm overflow-hidden">
                    {user.avatar ? <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" /> : user.name.charAt(0).toUpperCase()}
                  </div>
                  {/* Gamification Badge Mini */}
                  <div className="hidden lg:flex flex-col items-start mr-1">
                     <span className="text-[10px] font-bold text-gray-900 leading-none">LVL {user.gamification?.level || 1}</span>
                     <span className="text-[9px] text-blue-600 font-medium leading-none">{user.gamification?.points || 0} PTS</span>
                  </div>
                  <ChevronDown className="h-4 w-4 text-gray-400" />
                </button>

                {isUserMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setIsUserMenuOpen(false)}></div>
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 z-20 py-1 overflow-hidden">
                      <div className="px-4 py-3 border-b border-gray-50 bg-gray-50/50">
                        <p className="text-sm font-bold text-gray-900">{user.name}</p>
                        <p className="text-xs text-gray-500 truncate mb-2">{user.email}</p>
                        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg p-1.5">
                           <div className="bg-yellow-100 p-1 rounded">
                             <Award className="h-3 w-3 text-yellow-600" />
                           </div>
                           <div className="flex-1">
                              <div className="flex justify-between text-[10px] font-bold text-gray-700">
                                <span>{user.gamification?.rank || 'Rookie'}</span>
                                <span>Lvl {user.gamification?.level || 1}</span>
                              </div>
                              <div className="h-1.5 w-full bg-gray-100 rounded-full mt-1 overflow-hidden">
                                <div className="h-full bg-blue-500 rounded-full" style={{ width: `${((user.gamification?.xp || 0) / (user.gamification?.nextLevelXp || 100)) * 100}%` }}></div>
                              </div>
                           </div>
                        </div>
                      </div>
                      <button 
                        onClick={() => {
                          setView(AppView.PROFILE);
                          setIsUserMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                      >
                        <User className="h-4 w-4" /> Profile & Wallet
                      </button>
                      <button 
                        onClick={() => {
                          onLogoutClick();
                          setIsUserMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                      >
                        <LogOut className="h-4 w-4" /> Sign Out
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <button 
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (typeof onLoginClick === 'function') {
                    onLoginClick();
                  } else {
                    console.error("onLoginClick is not a function", onLoginClick);
                  }
                }}
                className="px-4 py-2 rounded-full bg-black text-white text-sm font-medium hover:bg-gray-800 transition-all shadow-md hover:shadow-lg cursor-pointer"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};