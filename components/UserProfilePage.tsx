
import React, { useState } from 'react';
import { UserProfile, Product } from '../types';
import { Button, Card, Badge, Input } from './UI';
import { 
  User, Mail, Shield, Settings, Heart, ShoppingBag, LogOut, Camera, 
  Edit2, MapPin, Bell, CreditCard, Package, Clock, ChevronRight, Search,
  Zap, Brain, Award, Fingerprint, Activity, Wallet,
  Moon, Lock, CheckSquare, Gift, Trophy, Crown, ArrowUpRight
} from 'lucide-react';
import { MOCK_PRODUCTS } from '../constants';

interface UserProfilePageProps {
  user: UserProfile;
  wishlist?: string[];
  onLogout: () => void;
  onEdit: () => void;
  onCompleteTask: (xp: number, points: number, name: string) => void;
  onRedeem: (pointsCost: number, rewardName: string, rewardValue: string) => void;
}

type Tab = 'overview' | 'orders' | 'wishlist' | 'wallet' | 'rewards' | 'settings';

// Custom SVG Radar Chart
const CustomRadarChart = ({ data }: { data: { subject: string; A: number; fullMark: number }[] }) => {
  const size = 200;
  const center = size / 2;
  const radius = 70;
  const angleSlice = (Math.PI * 2) / data.length;

  const getPoint = (value: number, index: number, max: number) => {
    const r = (value / max) * radius;
    const angle = index * angleSlice - Math.PI / 2; 
    const x = center + r * Math.cos(angle);
    const y = center + r * Math.sin(angle);
    return `${x},${y}`;
  };

  const levels = [0.25, 0.5, 0.75, 1];
  const gridPolygons = levels.map((level, i) => {
    const points = data.map((_, index) => getPoint(150 * level, index, 150)).join(' ');
    return <polygon key={i} points={points} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />;
  });

  const dataPoints = data.map((d, i) => getPoint(d.A, i, 150)).join(' ');

  const labels = data.map((d, i) => {
    const r = radius + 20; 
    const angle = i * angleSlice - Math.PI / 2;
    const x = center + r * Math.cos(angle);
    const y = center + r * Math.sin(angle);
    return (
      <text 
        key={i} 
        x={x} 
        y={y} 
        textAnchor="middle" 
        dominantBaseline="middle" 
        fill="rgba(255,255,255,0.7)" 
        fontSize="9"
        className="font-bold uppercase tracking-wider"
      >
        {d.subject}
      </text>
    );
  });

  return (
    <svg width="100%" height="100%" viewBox={`0 0 ${size} ${size}`}>
      <circle cx={center} cy={center} r={radius} fill="rgba(0,0,0,0.2)" />
      {gridPolygons}
      {data.map((_, i) => {
        const end = getPoint(150, i, 150);
        return <line key={i} x1={center} y1={center} x2={end.split(',')[0]} y2={end.split(',')[1]} stroke="rgba(255,255,255,0.1)" />;
      })}
      <polygon points={dataPoints} fill="url(#radarGradient)" stroke="#3b82f6" strokeWidth="2" style={{filter: 'drop-shadow(0 0 10px rgba(59, 130, 246, 0.5))'}} />
      <defs>
        <linearGradient id="radarGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(59, 130, 246, 0.6)" />
          <stop offset="100%" stopColor="rgba(147, 51, 234, 0.4)" />
        </linearGradient>
      </defs>
      {data.map((d, i) => {
        const [x, y] = getPoint(d.A, i, 150).split(',');
        return <circle key={i} cx={x} cy={y} r="3" fill="#60a5fa" stroke="#fff" strokeWidth="1.5" />;
      })}
      {labels}
    </svg>
  );
};

export const UserProfilePage: React.FC<UserProfilePageProps> = ({ user, wishlist = [], onLogout, onEdit, onCompleteTask, onRedeem }) => {
  const [activeTab, setActiveTab] = useState<Tab>('overview');

  const recentOrders = [
    { id: 'ORD-7829', date: 'Dec 12, 2024', total: 145.00, status: 'Processing', items: 2, image: MOCK_PRODUCTS[0].image },
    { id: 'ORD-1234', date: 'Nov 28, 2024', total: 299.99, status: 'Delivered', items: 1, image: MOCK_PRODUCTS[1].image },
  ];
  
  // Real wishlist products
  const wishlistProducts = MOCK_PRODUCTS.filter(p => wishlist.includes(p.id));

  const dnaData = [
    { subject: 'Tech', A: 120, fullMark: 150 },
    { subject: 'Fashion', A: 98, fullMark: 150 },
    { subject: 'Home', A: 86, fullMark: 150 },
    { subject: 'Wellness', A: 99, fullMark: 150 },
    { subject: 'Eco', A: 85, fullMark: 150 },
    { subject: 'Luxury', A: 65, fullMark: 150 },
  ];

  const tasks = [
    { id: 1, name: 'Daily Check-in', xp: 50, points: 10, completed: false },
    { id: 2, name: 'Browse 5 Products', xp: 100, points: 25, completed: false },
    { id: 3, name: 'Share Wishlist', xp: 200, points: 50, completed: false },
  ];

  const rewards = [
    { id: 'r1', name: '$5 Off Coupon', cost: 500, value: 'DISCOUNT_5' },
    { id: 'r2', name: 'Free Shipping', cost: 1000, value: 'FREE_SHIP' },
    { id: 'r3', name: '$20 Gift Card', cost: 2500, value: 'GIFT_20' },
    { id: 'r4', name: 'Mystery Box', cost: 5000, value: 'MYSTERY' },
  ];

  // Using DiceBear for consistent, reliable avatars
  const leaderboard = [
    { rank: 1, name: "Sarah J.", xp: 15400, avatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=Sarah" },
    { rank: 2, name: "Mike T.", xp: 14200, avatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=Mike" },
    { rank: 3, name: "You", xp: user.gamification?.xp || 0, avatar: user.avatar || "https://api.dicebear.com/9.x/avataaars/svg?seed=You", isMe: true },
    { rank: 4, name: "Jessica L.", xp: 11000, avatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=Jessica" },
  ];

  const renderOverview = () => (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
      
      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Orders', value: '12', icon: ShoppingBag, color: 'text-blue-400', bg: 'bg-blue-500/10' },
          { label: 'Wishlist', value: wishlist.length, icon: Heart, color: 'text-pink-400', bg: 'bg-pink-500/10' },
          { label: 'Points', value: user.gamification?.points || 0, icon: Award, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
          { label: 'Rank', value: user.gamification?.rank || 'Rookie', icon: Shield, color: 'text-green-400', bg: 'bg-green-500/10' }
        ].map((stat, i) => (
          <div key={i} className="group relative bg-white rounded-2xl p-6 border border-gray-100 shadow-sm overflow-hidden hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
             <div className={`absolute top-0 right-0 p-4 rounded-bl-3xl ${stat.bg} transition-transform group-hover:scale-110`}>
               <stat.icon className={`h-6 w-6 ${stat.color}`} />
             </div>
             <p className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-1">{stat.label}</p>
             <h3 className="text-3xl font-black text-gray-900">{stat.value}</h3>
             <div className="w-full h-1 bg-gray-100 mt-4 rounded-full overflow-hidden">
               <div className={`h-full ${stat.bg.replace('/10', '')} w-2/3 rounded-full animate-pulse`}></div>
             </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Feed: Tasks & Orders */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Daily Tasks Module */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 relative overflow-hidden">
             <div className="absolute top-0 right-0 p-3 opacity-10">
               <CheckSquare className="h-24 w-24 text-green-500" />
             </div>
             <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2 relative z-10">
                <div className="bg-green-100 p-1.5 rounded-lg text-green-600"><CheckSquare className="h-5 w-5" /></div>
                Daily Missions
             </h3>
             <div className="space-y-3 relative z-10">
                {tasks.map((task, i) => (
                   <div key={task.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors border border-transparent hover:border-gray-200">
                      <div className="flex items-center gap-3">
                         <div className="h-10 w-10 bg-white rounded-xl flex items-center justify-center border border-gray-200 text-sm font-bold text-gray-500 shadow-sm">
                            {i + 1}
                         </div>
                         <div>
                            <p className="text-sm font-bold text-gray-900">{task.name}</p>
                            <p className="text-xs text-gray-500 font-medium flex items-center gap-2">
                              <span className="text-orange-500">+{task.xp} XP</span>
                              <span className="text-yellow-600">+{task.points} Pts</span>
                            </p>
                         </div>
                      </div>
                      <Button size="sm" onClick={() => onCompleteTask(task.xp, task.points, task.name)} className="text-xs h-8 px-4" variant="secondary">
                         Claim
                      </Button>
                   </div>
                ))}
             </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Activity className="h-5 w-5 text-blue-600" /> Recent Activity
              </h3>
              <button onClick={() => setActiveTab('orders')} className="text-sm font-bold text-blue-600 hover:text-blue-800 hover:underline">View All</button>
            </div>

            <div className="space-y-4">
              {recentOrders.map(order => (
                <div key={order.id} className="relative group bg-gray-50 rounded-2xl p-4 border border-gray-100 hover:bg-white hover:shadow-md transition-all flex gap-4 items-center">
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-white flex-shrink-0 border border-gray-200">
                    <img src={order.image} className="w-full h-full object-cover" alt="Order" />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="font-bold text-gray-900 text-sm">{order.id}</h4>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wide ${order.status === 'Processing' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'}`}>
                        {order.status}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mb-1">{order.items} Items • {order.date}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-sm text-gray-900">${order.total.toFixed(2)}</p>
                    <button className="text-xs font-bold text-gray-400 group-hover:text-blue-600 transition-colors flex items-center justify-end gap-1 mt-1">
                      Track <ChevronRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: AI Insights & Leaderboard */}
        <div className="space-y-6">
           
           {/* Shopping DNA Radar */}
           <div className="bg-gradient-to-br from-slate-900 to-indigo-900 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden ring-1 ring-white/10">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/20 rounded-full blur-3xl -mr-10 -mt-10 animate-pulse"></div>
              
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Fingerprint className="h-5 w-5 text-blue-400" />
                    <h3 className="font-bold text-base">Shopping DNA</h3>
                  </div>
                  <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded text-blue-200">AI Analysis</span>
                </div>
                
                <div className="h-[180px] w-full flex items-center justify-center">
                  <CustomRadarChart data={dnaData} />
                </div>
                
                <div className="mt-4 pt-4 border-t border-white/10">
                  <p className="text-xs text-slate-300 leading-relaxed font-light">
                    <Brain className="h-3 w-3 inline mr-1 text-purple-400" />
                    High affinity for <strong>Tech & Wellness</strong>.
                  </p>
                </div>
              </div>
           </div>

           {/* Live Leaderboard */}
           <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
              <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Trophy className="h-5 w-5 text-yellow-500" /> Top Shoppers
              </h4>
              <div className="space-y-3">
                {leaderboard.map((player) => (
                  <div key={player.rank} className={`flex items-center justify-between p-2 rounded-xl ${player.isMe ? 'bg-blue-50 border border-blue-100' : 'bg-transparent'}`}>
                    <div className="flex items-center gap-3">
                      <span className={`w-6 text-center font-bold text-sm ${player.rank === 1 ? 'text-yellow-500' : player.rank === 2 ? 'text-gray-400' : player.rank === 3 ? 'text-orange-400' : 'text-gray-500'}`}>
                        {player.rank}
                      </span>
                      <img src={player.avatar} className="w-8 h-8 rounded-full border border-gray-200" />
                      <span className={`text-sm font-bold ${player.isMe ? 'text-blue-700' : 'text-gray-700'}`}>{player.name}</span>
                    </div>
                    <span className="text-xs font-bold text-gray-500">{player.xp.toLocaleString()} XP</span>
                  </div>
                ))}
              </div>
           </div>

        </div>
      </div>
    </div>
  );

  const renderRewards = () => (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-8 duration-500">
       <div className="flex flex-col md:flex-row justify-between items-center bg-gradient-to-r from-purple-600 to-indigo-600 rounded-3xl p-8 text-white shadow-xl">
          <div>
             <h2 className="text-3xl font-black mb-2">Rewards Store</h2>
             <p className="text-purple-100">Redeem your hard-earned points for exclusive perks.</p>
          </div>
          <div className="mt-4 md:mt-0 flex items-center gap-3 bg-white/10 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/20">
             <div className="bg-yellow-400 p-2 rounded-full text-yellow-900">
               <Zap className="h-5 w-5 fill-current" />
             </div>
             <div>
                <p className="text-xs text-purple-200 font-bold uppercase tracking-wider">Available Balance</p>
                <p className="text-2xl font-bold">{user.gamification?.points || 0}</p>
             </div>
          </div>
       </div>

       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {rewards.map(reward => {
            const canAfford = (user.gamification?.points || 0) >= reward.cost;
            return (
              <div key={reward.id} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col items-center text-center hover:shadow-lg transition-all relative overflow-hidden group">
                 <div className={`p-4 rounded-full mb-4 ${canAfford ? 'bg-purple-100 text-purple-600' : 'bg-gray-100 text-gray-400'}`}>
                    <Gift className="h-8 w-8" />
                 </div>
                 <h3 className="font-bold text-gray-900 text-lg mb-1">{reward.name}</h3>
                 <p className={`font-bold text-sm mb-6 ${canAfford ? 'text-gray-600' : 'text-red-400'}`}>{reward.cost} Points</p>
                 
                 <Button 
                   onClick={() => onRedeem(reward.cost, reward.name, reward.value)} 
                   disabled={!canAfford}
                   variant={canAfford ? 'primary' : 'secondary'}
                   className="w-full mt-auto"
                 >
                   {canAfford ? 'Redeem' : 'Need More Points'}
                 </Button>
              </div>
            );
          })}
       </div>
    </div>
  );

  const renderWallet = () => (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-8 duration-500">
       <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">Digital Wallet</h2>
          <Button variant="outline" className="text-xs">
             <Clock className="h-4 w-4 mr-2" /> Transaction History
          </Button>
       </div>
       
       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Futuristic Card */}
          <div className="relative h-56 rounded-3xl overflow-hidden shadow-2xl transition-transform hover:scale-105 duration-300 group cursor-pointer perspective-1000">
             <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-gray-900 to-black"></div>
             {/* Holographic effect */}
             <div className="absolute inset-0 bg-[linear-gradient(120deg,rgba(255,255,255,0)_30%,rgba(255,255,255,0.1)_40%,rgba(255,255,255,0)_50%)] opacity-50 group-hover:opacity-100 transition-opacity"></div>
             
             <div className="relative z-10 p-8 h-full flex flex-col justify-between text-white">
                <div className="flex justify-between items-start">
                   <div className="flex items-center gap-2">
                      <Zap className="h-6 w-6 text-blue-400 fill-current" />
                      <span className="font-mono text-lg tracking-widest opacity-80">NEX PAY</span>
                   </div>
                   <span className="bg-white/10 px-2 py-1 rounded text-[10px] uppercase font-bold backdrop-blur-md">Balance</span>
                </div>
                <div className="font-mono text-3xl font-bold tracking-tight shadow-black drop-shadow-md flex gap-4">
                   <span>$</span>
                   <span>{user.walletBalance?.toFixed(2) || '0.00'}</span>
                </div>
                <div className="flex justify-between items-end">
                   <div>
                      <p className="text-[10px] uppercase tracking-widest opacity-60 mb-1">Card Holder</p>
                      <p className="font-bold tracking-wide">{user.name.toUpperCase()}</p>
                   </div>
                   <div className="flex flex-col items-end">
                      <p className="text-[10px] uppercase tracking-widest opacity-60 mb-1">Rank</p>
                      <div className="flex items-center gap-1">
                         <Crown className="h-3 w-3 text-yellow-400 fill-current" />
                         <p className="font-bold text-yellow-400">{user.gamification?.rank || 'ROOKIE'}</p>
                      </div>
                   </div>
                </div>
             </div>
          </div>

          <div className="space-y-6">
             <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                <h3 className="font-bold text-gray-900 mb-4">Quick Actions</h3>
                <div className="grid grid-cols-2 gap-4">
                   <Button variant="outline" className="h-12 border-gray-200 hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50">
                     <ArrowUpRight className="h-4 w-4 mr-2" /> Top Up
                   </Button>
                   <Button variant="outline" className="h-12 border-gray-200 hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50">Send Money</Button>
                   <Button variant="outline" className="h-12 border-gray-200 hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50">Convert Points</Button>
                   <Button variant="outline" className="h-12 border-gray-200 hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50">Scan QR</Button>
                </div>
             </div>
             
             <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-xl flex items-start gap-3">
                <div className="p-2 bg-white rounded-full shadow-sm text-blue-600">
                   <Zap className="h-4 w-4" />
                </div>
                <div>
                   <p className="text-sm font-bold text-blue-900">Pro Tip</p>
                   <p className="text-xs text-blue-700 mt-1">You can use your {user.gamification?.points} Points to get a discount on your next purchase!</p>
                </div>
             </div>
          </div>
       </div>
    </div>
  );

  const renderNav = () => (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-2 flex flex-col gap-1 sticky top-24">
      {[
        { id: 'overview', label: 'Command Center', icon: Zap },
        { id: 'orders', label: 'My Orders', icon: Package },
        { id: 'wishlist', label: 'Wishlist', icon: Heart },
        { id: 'wallet', label: 'Digital Wallet', icon: Wallet },
        { id: 'rewards', label: 'Rewards Store', icon: Gift },
        { id: 'settings', label: 'Settings', icon: Settings }
      ].map((item) => (
        <button
          key={item.id}
          onClick={() => setActiveTab(item.id as Tab)}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all duration-200 ${
            activeTab === item.id 
              ? 'bg-gray-900 text-white shadow-lg shadow-gray-200' 
              : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
          }`}
        >
          <item.icon className={`h-4 w-4 ${activeTab === item.id ? 'text-blue-400' : ''}`} />
          {item.label}
        </button>
      ))}
      <div className="h-px bg-gray-100 my-2"></div>
      <button onClick={onLogout} className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-red-500 hover:bg-red-50 transition-colors">
        <LogOut className="h-4 w-4" /> Sign Out
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Ultra Header */}
      <div className="relative h-80 bg-slate-900 overflow-hidden">
        <div className="absolute inset-0">
           <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900 via-slate-900 to-slate-900 opacity-80"></div>
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-blue-500/20 blur-[120px] rounded-full animate-pulse"></div>
        </div>
        
        <div className="absolute bottom-0 left-0 w-full h-24 bg-gradient-to-t from-gray-50 to-transparent"></div>

        <div className="max-w-7xl mx-auto px-6 h-full flex items-center relative z-10 pt-10">
           <div className="flex items-center gap-8 w-full">
              <div className="relative group">
                 <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full animate-spin-slow blur-md opacity-70 group-hover:opacity-100 transition-opacity"></div>
                 <div className="relative w-32 h-32 rounded-full border-4 border-slate-900 bg-slate-800 overflow-hidden">
                    {user.avatar ? (
                      <img src={user.avatar} className="w-full h-full object-cover" alt={user.name} />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-500"><User className="h-12 w-12" /></div>
                    )}
                 </div>
                 <button className="absolute bottom-0 right-0 p-2 bg-blue-600 rounded-full text-white shadow-lg border-2 border-slate-900 hover:bg-blue-500 transition-colors">
                   <Camera className="h-4 w-4" />
                 </button>
              </div>

              <div className="flex-1">
                 <div className="flex items-center gap-3 mb-1">
                   <h1 className="text-4xl font-black text-white tracking-tight">{user.name}</h1>
                   <Badge color="blue" className="bg-blue-500/20 text-blue-300 border border-blue-500/30 backdrop-blur-sm">{user.gamification?.rank || 'MEMBER'}</Badge>
                 </div>
                 <div className="flex items-center gap-6 text-slate-400 text-sm font-medium">
                    <span className="flex items-center gap-1.5"><Mail className="h-4 w-4" /> {user.email}</span>
                    <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" /> San Francisco, CA</span>
                 </div>
              </div>

              <div className="hidden md:flex gap-3">
                 <button onClick={onEdit} className="px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/10 rounded-xl text-white font-bold transition-all flex items-center gap-2">
                   <Edit2 className="h-4 w-4" /> Edit Profile
                 </button>
              </div>
           </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 -mt-12 relative z-20 flex flex-col md:flex-row gap-8">
         <div className="w-full md:w-64 flex-shrink-0">
            {renderNav()}
         </div>

         <div className="flex-1 min-w-0">
            {activeTab === 'overview' && renderOverview()}
            {activeTab === 'wallet' && renderWallet()}
            {activeTab === 'rewards' && renderRewards()}
            {/* Reuse simple mock renders for other tabs for brevity */}
            {(activeTab === 'settings') && (
               <div className="bg-white p-12 rounded-2xl text-center text-gray-400">Section under advanced construction.</div>
            )}
            {activeTab === 'orders' && (
              <div className="space-y-4 animate-in fade-in slide-in-from-right-8">
                 <h2 className="text-2xl font-bold mb-4">Order History</h2>
                 {recentOrders.map(o => (
                   <Card key={o.id} className="p-6 flex justify-between items-center">
                     <div className="flex gap-4 items-center">
                       <img src={o.image} className="w-16 h-16 rounded-lg bg-gray-100 object-cover" />
                       <div>
                         <h4 className="font-bold">{o.id}</h4>
                         <p className="text-sm text-gray-500">{o.date}</p>
                       </div>
                     </div>
                     <Button variant="outline">View Invoice</Button>
                   </Card>
                 ))}
              </div>
            )}
            {activeTab === 'wishlist' && (
               <div className="space-y-4 animate-in fade-in slide-in-from-right-8">
                 <h2 className="text-2xl font-bold mb-4">My Wishlist ({wishlistProducts.length})</h2>
                 {wishlistProducts.length === 0 ? (
                   <div className="text-center py-20 bg-white rounded-xl border border-dashed border-gray-200">
                     <Heart className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                     <p className="text-gray-500">Your wishlist is empty. Start exploring!</p>
                   </div>
                 ) : (
                   <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                     {wishlistProducts.map(p => (
                       <Card key={p.id} className="overflow-hidden group cursor-pointer hover:shadow-lg transition-all">
                         <div className="aspect-square bg-gray-100 relative">
                           <img src={p.image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                           <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                             <Button className="bg-white text-black border-none hover:bg-white/90">Add to Cart</Button>
                           </div>
                         </div>
                         <div className="p-4">
                           <h4 className="font-bold truncate">{p.name}</h4>
                           <p className="text-blue-600 font-bold">${p.price}</p>
                         </div>
                       </Card>
                     ))}
                   </div>
                 )}
               </div>
            )}
         </div>
      </div>
    </div>
  );
};
