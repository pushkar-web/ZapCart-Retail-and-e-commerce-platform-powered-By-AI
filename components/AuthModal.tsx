
import React, { useState, useEffect } from 'react';
import { X, Mail, Lock, User, ArrowRight, Loader2, ShieldCheck, Sparkles, Globe, Github, CheckCircle } from 'lucide-react';
import { UserProfile } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (user: UserProfile) => void;
}

// Local Storage Keys
const USERS_DB_KEY = 'zapcart_users_db';

// Extended User Type for Local Auth logic
interface LocalUser extends UserProfile {
  password?: string; // Only for email auth
  provider?: 'email' | 'google' | 'github';
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onLogin }) => {
  const [view, setView] = useState<'login' | 'signup' | 'social-complete'>('login');
  const [loading, setLoading] = useState(false);
  
  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [pendingProvider, setPendingProvider] = useState<'google' | 'github' | null>(null);

  // Reset state when opened
  useEffect(() => {
    if (isOpen) {
      setView('login');
      setError('');
      setLoading(false);
      setEmail('');
      setPassword('');
      setName('');
    }
  }, [isOpen]);

  const getUsers = (): LocalUser[] => {
    try {
      return JSON.parse(localStorage.getItem(USERS_DB_KEY) || '[]');
    } catch (e) {
      return [];
    }
  };

  const saveUser = (newUser: LocalUser) => {
    const users = getUsers();
    users.push(newUser);
    localStorage.setItem(USERS_DB_KEY, JSON.stringify(users));
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Simulate network delay
    await new Promise(r => setTimeout(r, 1000));

    const users = getUsers();

    if (view === 'login') {
      const user = users.find(u => u.email === email && u.provider === 'email');
      
      if (!user) {
        setError('No account found with this email.');
        setLoading(false);
        return;
      }
      
      if (user.password !== password) {
        setError('Incorrect password.');
        setLoading(false);
        return;
      }

      onLogin(user); // Success
    } else {
      // Sign Up
      if (!email || !password || !name) {
        setError('All fields are required.');
        setLoading(false);
        return;
      }
      
      if (!agreed) {
        setError('Please agree to the terms.');
        setLoading(false);
        return;
      }

      const existing = users.find(u => u.email === email);
      if (existing) {
        setError('User already exists. Please log in.');
        setLoading(false);
        return;
      }

      const newUser: LocalUser = {
        id: 'u-' + Date.now(),
        name,
        email,
        password, // In a real app, hash this!
        provider: 'email',
        role: 'user',
        preferences: ['general'],
        // Use DiceBear for more reliable and fun avatars
        avatar: `https://api.dicebear.com/9.x/avataaars/svg?seed=${name}`,
        walletBalance: 0,
        gamification: {
          level: 1,
          xp: 0,
          nextLevelXp: 100,
          points: 0,
          rank: 'Bronze',
          streak: 0
        }
      };

      saveUser(newUser);
      onLogin(newUser);
    }
    setLoading(false);
  };

  const handleSocialClick = async (provider: 'google' | 'github') => {
    setLoading(true);
    setError('');
    
    // Simulate OAuth Redirect
    await new Promise(r => setTimeout(r, 1500));

    const users = getUsers();
    
    // Let's implement: Find user with this provider.
    const existingUser = users.find(u => u.provider === provider);

    if (existingUser) {
      setLoading(false);
      onLogin(existingUser);
    } else {
      setLoading(false);
      setPendingProvider(provider);
      // Pre-fill dummy data based on provider
      setName(provider === 'google' ? 'Google User' : 'GitHub Dev');
      setEmail(provider === 'google' ? 'user@gmail.com' : 'dev@github.com');
      setView('social-complete');
    }
  };

  const handleSocialCompletion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) {
        setError("Please confirm your details.");
        return;
    }

    const newUser: LocalUser = {
        id: `u-${pendingProvider}-` + Date.now(),
        name,
        email,
        provider: pendingProvider!,
        role: 'user',
        preferences: ['tech'],
        // DiceBear avatars for consistency
        avatar: `https://api.dicebear.com/9.x/avataaars/svg?seed=${name}`,
        walletBalance: 0,
        gamification: {
          level: 1,
          xp: 0,
          nextLevelXp: 100,
          points: 0,
          rank: 'Bronze',
          streak: 0
        }
    };

    saveUser(newUser);
    onLogin(newUser);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex bg-white animate-in fade-in duration-300">
      
      {/* LEFT SIDE: BRANDING & VISUALS */}
      <div className="hidden lg:flex w-1/2 bg-slate-900 relative overflow-hidden flex-col justify-between p-16 text-white">
        {/* Animated Background */}
        <div className="absolute top-0 left-0 w-full h-full">
            <div className="absolute top-[-20%] left-[-20%] w-[80%] h-[80%] bg-blue-600/20 rounded-full blur-[120px] animate-pulse"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-purple-600/20 rounded-full blur-[100px] animate-pulse delay-1000"></div>
        </div>

        <div className="relative z-10">
           <div className="flex items-center gap-3 mb-12">
              <div className="bg-blue-600 p-2 rounded-xl">
                 <Sparkles className="h-6 w-6 text-white" />
              </div>
              <span className="text-2xl font-bold tracking-tight">Zapcart</span>
           </div>
           
           <h1 className="text-5xl font-extrabold leading-tight mb-6">
              {view === 'signup' ? 'Join the Revolution.' : 'Welcome Back.'}
           </h1>
           <p className="text-xl text-slate-300 max-w-lg leading-relaxed">
              Experience the next generation of e-commerce with AI-powered search, personalization, and creative tools.
           </p>
        </div>

        <div className="relative z-10 grid grid-cols-2 gap-6 mt-12">
            <div className="bg-white/5 backdrop-blur-sm p-4 rounded-2xl border border-white/10">
                <ShieldCheck className="h-8 w-8 text-green-400 mb-3" />
                <h3 className="font-bold text-lg">Secure Login</h3>
                <p className="text-sm text-slate-400">Your data is stored locally and securely.</p>
            </div>
            <div className="bg-white/5 backdrop-blur-sm p-4 rounded-2xl border border-white/10">
                <Globe className="h-8 w-8 text-blue-400 mb-3" />
                <h3 className="font-bold text-lg">Universal Access</h3>
                <p className="text-sm text-slate-400">Access your profile from anywhere.</p>
            </div>
        </div>

        <div className="relative z-10 mt-auto pt-12">
           <div className="flex items-center gap-4">
              <div className="flex -space-x-3">
                 {[1,2,3,4].map(i => (
                    <div key={i} className="w-10 h-10 rounded-full border-2 border-slate-900 bg-gray-200 overflow-hidden">
                       <img src={`https://api.dicebear.com/9.x/avataaars/svg?seed=${i + 10}`} alt="User" />
                    </div>
                 ))}
              </div>
              <div className="text-sm">
                 <p className="font-bold text-white">Join 50,000+ shoppers</p>
                 <div className="flex text-yellow-400 gap-0.5 text-xs">
                    ★★★★★
                 </div>
              </div>
           </div>
        </div>
      </div>

      {/* RIGHT SIDE: AUTH FORM */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-8 bg-white relative overflow-y-auto">
        <button 
           onClick={onClose}
           className="absolute top-8 right-8 p-2 text-gray-400 hover:text-gray-900 bg-gray-50 hover:bg-gray-100 rounded-full transition-all"
        >
           <X className="h-6 w-6" />
        </button>

        <div className="w-full max-w-md space-y-8">
           
           {view === 'social-complete' ? (
             // --- SOCIAL COMPLETION STEP ---
             <div className="animate-in fade-in slide-in-from-right">
                <div className="text-center mb-8">
                   <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                      {pendingProvider === 'google' ? (
                         <svg className="h-8 w-8" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" /><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" /><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" /><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" /></svg>
                      ) : (
                         <Github className="h-8 w-8" />
                      )}
                   </div>
                   <h2 className="text-2xl font-bold text-gray-900">Confirm Your Details</h2>
                   <p className="text-gray-500">We've successfully connected to {pendingProvider === 'google' ? 'Google' : 'GitHub'}. Please confirm your profile info to finish.</p>
                </div>
                
                <form onSubmit={handleSocialCompletion} className="space-y-6">
                   <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Display Name</label>
                      <input 
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                   </div>
                   <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                      <input 
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                   </div>
                   
                   {error && (
                     <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg flex items-center gap-2">
                        <ShieldCheck className="h-4 w-4" /> {error}
                     </div>
                   )}

                   <button type="submit" className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-all">
                      Complete Setup
                   </button>
                </form>
             </div>
           ) : (
             // --- LOGIN / SIGNUP FLOW ---
             <>
               <div className="text-center">
                  <h2 className="text-3xl font-extrabold text-gray-900 mb-3">
                     {view === 'login' ? 'Welcome back' : 'Create an account'}
                  </h2>
                  <p className="text-gray-500">
                     {view === 'login' ? 'Enter your details to access your account' : 'Start your AI shopping journey today'}
                  </p>
               </div>

               {/* Social Auth */}
               <div className="grid grid-cols-2 gap-4">
                  <button onClick={() => handleSocialClick('google')} disabled={loading} className="flex items-center justify-center gap-2 py-3 px-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors font-medium text-gray-700 disabled:opacity-50">
                     <svg className="h-5 w-5" viewBox="0 0 24 24">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                     </svg>
                     Google
                  </button>
                  <button onClick={() => handleSocialClick('github')} disabled={loading} className="flex items-center justify-center gap-2 py-3 px-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors font-medium text-gray-700 disabled:opacity-50">
                     <Github className="h-5 w-5 text-gray-900" />
                     GitHub
                  </button>
               </div>

               <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                     <div className="w-full border-t border-gray-200"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                     <span className="px-2 bg-white text-gray-500">Or continue with email</span>
                  </div>
               </div>

               <form onSubmit={handleEmailAuth} className="space-y-6">
                  {view === 'signup' && (
                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                        <div className="relative">
                           <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                           <input 
                             type="text"
                             value={name}
                             onChange={(e) => setName(e.target.value)}
                             className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium"
                             placeholder="John Doe"
                           />
                        </div>
                     </div>
                  )}

                  <div>
                     <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                     <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <input 
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium"
                          placeholder="name@example.com"
                        />
                     </div>
                  </div>

                  <div>
                     <div className="flex justify-between mb-2">
                        <label className="block text-sm font-medium text-gray-700">Password</label>
                        {view === 'login' && <a href="#" className="text-sm font-semibold text-blue-600 hover:text-blue-700">Forgot password?</a>}
                     </div>
                     <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <input 
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium"
                          placeholder="••••••••"
                        />
                     </div>
                  </div>

                  {view === 'signup' && (
                     <div className="flex items-center">
                        <input 
                          id="terms" 
                          type="checkbox" 
                          checked={agreed}
                          onChange={(e) => setAgreed(e.target.checked)}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" 
                        />
                        <label htmlFor="terms" className="ml-2 block text-sm text-gray-600">
                           I agree to the <a href="#" className="text-blue-600 font-bold hover:underline">Terms of Service</a> and <a href="#" className="text-blue-600 font-bold hover:underline">Privacy Policy</a>
                        </label>
                     </div>
                  )}

                  {error && (
                     <div className="p-4 bg-red-50 text-red-600 text-sm rounded-xl flex items-center gap-3 animate-in slide-in-from-top-2">
                        <ShieldCheck className="h-5 w-5 shrink-0" />
                        {error}
                     </div>
                  )}

                  <button 
                     type="submit" 
                     disabled={loading}
                     className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl font-bold text-lg shadow-xl shadow-blue-500/20 transform hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                  >
                     {loading ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                     ) : (
                        <>
                           {view === 'login' ? 'Sign In' : 'Create Account'}
                           <ArrowRight className="h-5 w-5" />
                        </>
                     )}
                  </button>
               </form>

               <div className="text-center pt-4">
                  <p className="text-gray-600">
                     {view === 'login' ? "Don't have an account?" : "Already have an account?"}
                     <button 
                        onClick={() => {
                           setView(view === 'login' ? 'signup' : 'login');
                           setError('');
                        }}
                        className="ml-2 font-bold text-blue-600 hover:text-blue-800 transition-colors"
                     >
                        {view === 'login' ? 'Sign up for free' : 'Log in'}
                     </button>
                  </p>
               </div>
             </>
           )}
        </div>
      </div>
    </div>
  );
};
