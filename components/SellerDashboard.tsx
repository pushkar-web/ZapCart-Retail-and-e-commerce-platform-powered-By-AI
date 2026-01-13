import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Card, Badge, Spinner, Button, Input } from './UI';
import { 
  generateSellerInsights, 
  generateMarketingContent, 
  generateCompetitorAnalysis, 
  generateCustomerPersona, 
  generateListingContent, 
  generateReputationReport,
  generateInventoryForecast,
  generatePriceOptimization,
  CompetitorAnalysis, 
  CustomerPersona,
  ListingContent,
  ReputationReport,
  InventoryForecast,
  PriceOptimization
} from '../services/geminiService';
import { 
  TrendingUp, RefreshCw, LayoutDashboard, Megaphone, Package, Copy, Check, ChevronDown, 
  Sparkles, Target, Users, AlertCircle, Lightbulb, FileText, Star, ThumbsUp, ThumbsDown, Activity,
  Clock, ArrowUpRight, ArrowDownRight, DollarSign, ShoppingBag, Truck, AlertTriangle, TrendingDown, ClipboardList, User, Gauge
} from 'lucide-react';
import { MOCK_PRODUCTS } from '../constants';

const data = [
  { name: 'Jan', revenue: 4000, orders: 240 },
  { name: 'Feb', revenue: 3000, orders: 139 },
  { name: 'Mar', revenue: 2000, orders: 980 },
  { name: 'Apr', revenue: 2780, orders: 390 },
  { name: 'May', revenue: 1890, orders: 480 },
  { name: 'Jun', revenue: 2390, orders: 380 },
  { name: 'Jul', revenue: 3490, orders: 430 },
];

const MOCK_REVIEWS = [
  "Absolutely love the quality of these headphones! Sound is crisp.",
  "Shipping was super fast, arrived in 2 days.",
  "The battery life is decent but could be better compared to other brands.",
  "Customer service was helpful when I had a question about pairing.",
  "Package arrived slightly crushed, but item was fine. Please improve box quality.",
  "Too expensive for the features provided.",
  "Best purchase I've made this year, highly recommended!",
  "Color didn't match the photo exactly, it's a bit darker."
];

enum DashboardTab {
  OVERVIEW = 'OVERVIEW',
  MARKETING = 'MARKETING',
  INVENTORY = 'INVENTORY',
  COMPETITORS = 'COMPETITORS',
  CUSTOMERS = 'CUSTOMERS',
  LISTING = 'LISTING',
  REPUTATION = 'REPUTATION',
  SMART_PRICING = 'SMART_PRICING'
}

export const SellerDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<DashboardTab>(DashboardTab.OVERVIEW);
  
  // Overview State
  const [insights, setInsights] = useState<string>('');
  const [loadingInsights, setLoadingInsights] = useState(false);

  // Marketing State
  const [marketingProduct, setMarketingProduct] = useState(MOCK_PRODUCTS[0].name);
  const [marketingPlatform, setMarketingPlatform] = useState('Instagram');
  const [marketingAudience, setMarketingAudience] = useState('');
  const [marketingResult, setMarketingResult] = useState<{ headline: string; content: string; hashtags: string[] } | null>(null);
  const [loadingMarketing, setLoadingMarketing] = useState(false);
  const [copied, setCopied] = useState(false);

  // Competitor State
  const [competitorNiche, setCompetitorNiche] = useState('');
  const [competitorData, setCompetitorData] = useState<CompetitorAnalysis | null>(null);
  const [loadingCompetitors, setLoadingCompetitors] = useState(false);

  // Customer Persona State
  const [customerCategory, setCustomerCategory] = useState(MOCK_PRODUCTS[0].category);
  const [customerData, setCustomerData] = useState<CustomerPersona | null>(null);
  const [loadingCustomer, setLoadingCustomer] = useState(false);

  // Listing Optimizer State
  const [listingName, setListingName] = useState('');
  const [listingFeatures, setListingFeatures] = useState('');
  const [listingTone, setListingTone] = useState('Professional & Persuasive');
  const [listingResult, setListingResult] = useState<ListingContent | null>(null);
  const [loadingListing, setLoadingListing] = useState(false);

  // Reputation State
  const [reputationData, setReputationData] = useState<ReputationReport | null>(null);
  const [loadingReputation, setLoadingReputation] = useState(false);

  // Inventory State
  const [inventoryItems, setInventoryItems] = useState<any[]>([]);
  const [inventoryForecasts, setInventoryForecasts] = useState<InventoryForecast[]>([]);
  const [loadingForecast, setLoadingForecast] = useState(false);

  // Smart Pricing State
  const [pricingRecommendations, setPricingRecommendations] = useState<PriceOptimization[]>([]);
  const [loadingPricing, setLoadingPricing] = useState(false);

  useEffect(() => {
    fetchInsights();
    
    // Initialize Inventory with extended mock data
    const initialInventory = MOCK_PRODUCTS.slice(0, 15).map(p => ({
      ...p,
      stock: Math.floor(Math.random() * 150) + 5, // Random stock between 5 and 155
      velocity: Math.floor(Math.random() * 10) + 1, // 1-10 units per day
      leadTime: Math.floor(Math.random() * 14) + 3, // 3-17 days lead time
    }));
    setInventoryItems(initialInventory);
  }, []);

  const fetchInsights = async () => {
    setLoadingInsights(true);
    const text = await generateSellerInsights(data);
    setInsights(text);
    setLoadingInsights(false);
  };

  const handleGenerateMarketing = async () => {
    if (!marketingAudience) return;
    setLoadingMarketing(true);
    const result = await generateMarketingContent(marketingProduct, marketingPlatform, marketingAudience);
    setMarketingResult(result);
    setLoadingMarketing(false);
  };

  const handleCompetitorAnalysis = async () => {
    if (!competitorNiche) return;
    setLoadingCompetitors(true);
    const result = await generateCompetitorAnalysis(competitorNiche);
    setCompetitorData(result);
    setLoadingCompetitors(false);
  };

  const handleCustomerPersona = async () => {
    setLoadingCustomer(true);
    const result = await generateCustomerPersona(customerCategory);
    setCustomerData(result);
    setLoadingCustomer(false);
  };

  const handleListingOptimize = async () => {
    if (!listingName || !listingFeatures) return;
    setLoadingListing(true);
    const result = await generateListingContent(listingName, listingFeatures, listingTone);
    setListingResult(result);
    setLoadingListing(false);
  };

  const handleReputationAnalysis = async () => {
    setLoadingReputation(true);
    const result = await generateReputationReport(MOCK_REVIEWS);
    setReputationData(result);
    setLoadingReputation(false);
  };

  const handleInventoryForecast = async () => {
    setLoadingForecast(true);
    const results = await generateInventoryForecast(inventoryItems);
    setInventoryForecasts(results);
    setLoadingForecast(false);
  };

  const handlePricingAnalysis = async () => {
    setLoadingPricing(true);
    // Process first 5 items to save tokens
    const items = MOCK_PRODUCTS.slice(0, 5);
    const recommendations = await Promise.all(items.map(p => generatePriceOptimization(p)));
    setPricingRecommendations(recommendations);
    setLoadingPricing(false);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const inputStyle = "w-full px-5 py-4 bg-white text-gray-900 font-medium rounded-2xl border-0 ring-1 ring-gray-200 shadow-[0_4px_12px_rgba(0,0,0,0.05)] focus:shadow-[0_4px_20px_rgba(168,85,247,0.15)] focus:ring-2 focus:ring-purple-500 outline-none transition-all duration-300 ease-out placeholder:text-gray-400";
  const labelStyle = "block text-sm font-bold text-gray-700 mb-2 ml-1";

  const renderSidebar = () => (
    <div className="w-full md:w-64 bg-white rounded-xl shadow-sm border border-gray-100 p-4 h-fit sticky top-24">
      <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4 px-2">Menu</h2>
      <div className="space-y-1">
        <button 
          onClick={() => setActiveTab(DashboardTab.OVERVIEW)}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === DashboardTab.OVERVIEW ? 'bg-blue-50 text-blue-700 shadow-sm' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          <LayoutDashboard className="h-4 w-4" /> Overview
        </button>
        <button 
          onClick={() => setActiveTab(DashboardTab.INVENTORY)}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === DashboardTab.INVENTORY ? 'bg-green-50 text-green-700 shadow-sm' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          <Package className="h-4 w-4" /> Inventory
        </button>
        <button 
          onClick={() => setActiveTab(DashboardTab.SMART_PRICING)}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === DashboardTab.SMART_PRICING ? 'bg-yellow-50 text-yellow-700 shadow-sm' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          <Gauge className="h-4 w-4" /> Smart Pricing
        </button>

        <div className="pt-4 mb-2 px-2 border-t border-gray-100 mt-2">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Marketing & Sales</span>
        </div>
        <button 
          onClick={() => setActiveTab(DashboardTab.MARKETING)}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === DashboardTab.MARKETING ? 'bg-purple-50 text-purple-700 shadow-sm' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          <Megaphone className="h-4 w-4" /> Marketing AI
        </button>
        <button 
          onClick={() => setActiveTab(DashboardTab.LISTING)}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === DashboardTab.LISTING ? 'bg-teal-50 text-teal-700 shadow-sm' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          <FileText className="h-4 w-4" /> Listing Optimizer
        </button>
        
        <div className="pt-4 mb-2 px-2 border-t border-gray-100 mt-2">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Intelligence</span>
        </div>
        <button 
          onClick={() => setActiveTab(DashboardTab.COMPETITORS)}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === DashboardTab.COMPETITORS ? 'bg-red-50 text-red-700 shadow-sm' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          <Target className="h-4 w-4" /> Competitor Scout
        </button>
        <button 
          onClick={() => setActiveTab(DashboardTab.CUSTOMERS)}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === DashboardTab.CUSTOMERS ? 'bg-orange-50 text-orange-700 shadow-sm' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          <Users className="h-4 w-4" /> Customer Persona
        </button>
        <button 
          onClick={() => setActiveTab(DashboardTab.REPUTATION)}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === DashboardTab.REPUTATION ? 'bg-pink-50 text-pink-700 shadow-sm' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          <Activity className="h-4 w-4" /> Reputation Manager
        </button>
      </div>
    </div>
  );

  const renderOverview = () => (
    <div className="space-y-8 animate-in fade-in pb-10">
       {/* Header Section */}
       <div className="flex flex-col md:flex-row justify-between items-end gap-4">
         <div>
           <h2 className="text-3xl font-bold text-gray-900">Dashboard Overview</h2>
           <p className="text-gray-500 mt-1">Welcome back, Alex. Here's what's happening with your store today.</p>
         </div>
         <div className="flex items-center gap-2 text-sm font-medium text-gray-600 bg-white px-4 py-2 rounded-full shadow-sm border border-gray-200">
           <Clock className="h-4 w-4 text-blue-500" />
           <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
         </div>
       </div>

       {/* Gemini Strategic Advisor - Hero Card */}
       <Card className="p-8 bg-gradient-to-br from-indigo-900 via-blue-900 to-slate-900 text-white shadow-2xl shadow-blue-900/20 relative overflow-hidden border-0">
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/10 rounded-lg backdrop-blur-sm">
                <Sparkles className="h-6 w-6 text-blue-300" />
              </div>
              <div>
                <h3 className="text-xl font-bold">Gemini Executive Briefing</h3>
                <p className="text-blue-300 text-sm">Real-time strategic analysis of your business performance.</p>
              </div>
            </div>
            <Button variant="ghost" onClick={fetchInsights} className="text-blue-200 hover:text-white hover:bg-white/10 border border-white/10 hover:border-white/30 transition-all">
              <RefreshCw className={`h-4 w-4 mr-2 ${loadingInsights ? 'animate-spin' : ''}`} /> Refresh Analysis
            </Button>
          </div>
          
          <div className="bg-white/5 backdrop-blur-md rounded-xl p-6 border border-white/10">
             {loadingInsights ? (
               <div className="flex items-center gap-3 text-blue-200 animate-pulse">
                 <Spinner /> 
                 <span>Crunching the latest numbers...</span>
               </div>
             ) : (
               <div className="prose prose-invert max-w-none">
                 <p className="text-lg leading-relaxed text-blue-50 whitespace-pre-line font-light">
                   {insights || "Click refresh to generate your daily strategic briefing based on current sales velocity and market trends."}
                 </p>
               </div>
             )}
          </div>
        </div>
        
        {/* Abstract Background Shapes */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/20 rounded-full blur-[100px] -mr-20 -mt-20 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-500/20 rounded-full blur-[80px] -ml-20 -mb-20 pointer-events-none"></div>
      </Card>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Revenue', value: '$24,500', change: '+12.5%', isPos: true, icon: DollarSign, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Total Orders', value: '1,240', change: '+5.2%', isPos: true, icon: ShoppingBag, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Conversion Rate', value: '3.2%', change: '-0.4%', isPos: false, icon: Activity, color: 'text-purple-600', bg: 'bg-purple-50' },
          { label: 'Avg. Order Value', value: '$85.20', change: '+2.1%', isPos: true, icon: TrendingUp, color: 'text-orange-600', bg: 'bg-orange-50' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-gray-100 hover:shadow-lg transition-shadow group">
            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-xl ${stat.bg} ${stat.color} group-hover:scale-110 transition-transform`}>
                <stat.icon className="h-6 w-6" />
              </div>
              <span className={`flex items-center text-xs font-bold px-2 py-1 rounded-full ${stat.isPos ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {stat.isPos ? <ArrowUpRight className="h-3 w-3 mr-1" /> : <ArrowDownRight className="h-3 w-3 mr-1" />}
                {stat.change}
              </span>
            </div>
            <h4 className="text-gray-500 text-sm font-medium uppercase tracking-wide">{stat.label}</h4>
            <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-gray-100 flex flex-col min-w-0">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-bold text-gray-900">Revenue Trends</h3>
              <p className="text-sm text-gray-500">Monthly breakdown for 2024</p>
            </div>
            <select className="text-sm border-gray-200 rounded-lg text-gray-600 focus:ring-blue-500 focus:border-blue-500">
              <option>Last 6 Months</option>
              <option>This Year</option>
            </select>
          </div>
          <div className="h-[300px] w-full min-w-0">
            <ResponsiveContainer width="99%" height="100%">
              <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                />
                <Bar dataKey="revenue" fill="url(#colorRevenue)" radius={[6, 6, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-gray-100 flex flex-col min-w-0">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-bold text-gray-900">Order Volume</h3>
              <p className="text-sm text-gray-500">Processing capacity vs actuals</p>
            </div>
             <div className="flex items-center gap-2">
               <span className="flex items-center text-xs text-gray-500"><span className="w-2 h-2 rounded-full bg-orange-400 mr-1"></span> Orders</span>
             </div>
          </div>
          <div className="h-[300px] w-full min-w-0">
            <ResponsiveContainer width="99%" height="100%">
              <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                />
                <Line type="monotone" dataKey="orders" stroke="#f97316" strokeWidth={3} dot={{ r: 4, fill: '#f97316', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSmartPricing = () => (
    <div className="space-y-6 animate-in fade-in">
       <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Smart Pricing Engine</h2>
        <Badge color="yellow">Dynamic Optimization</Badge>
      </div>
      <p className="text-gray-500">Maximize revenue with AI-driven price adjustments based on demand and competition.</p>

      <Card className="p-6 bg-yellow-50 border border-yellow-100">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-yellow-900">Run Pricing Analysis</h3>
            <p className="text-sm text-yellow-800">Analyze top 5 products for optimization opportunities.</p>
          </div>
          <Button onClick={handlePricingAnalysis} disabled={loadingPricing} className="bg-yellow-600 hover:bg-yellow-700 text-white border-none shadow-lg shadow-yellow-500/30">
             {loadingPricing ? <Spinner /> : <><Gauge className="h-4 w-4 mr-2" /> Optimize Now</>}
          </Button>
        </div>
      </Card>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-gray-500 text-sm uppercase tracking-wider">
            <tr>
              <th className="p-4 font-medium">Product</th>
              <th className="p-4 font-medium text-right">Current Price</th>
              <th className="p-4 font-medium text-right">Rec. Price</th>
              <th className="p-4 font-medium">Trend</th>
              <th className="p-4 font-medium w-1/3">AI Reasoning</th>
              <th className="p-4 font-medium text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {pricingRecommendations.length > 0 ? (
               pricingRecommendations.map((item) => {
                 const product = MOCK_PRODUCTS.find(p => p.id === item.productId);
                 if (!product) return null;
                 const diff = item.recommendedPrice - product.price;
                 const diffPercent = (diff / product.price) * 100;

                 return (
                   <tr key={item.productId} className="hover:bg-gray-50">
                     <td className="p-4 font-medium text-gray-900">{product.name}</td>
                     <td className="p-4 text-right text-gray-500">${product.price.toFixed(2)}</td>
                     <td className="p-4 text-right font-bold text-gray-900">
                       ${item.recommendedPrice.toFixed(2)}
                       <span className={`block text-xs ${diff >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                         {diff >= 0 ? '+' : ''}{diffPercent.toFixed(1)}%
                       </span>
                     </td>
                     <td className="p-4">
                       {item.trend === 'UP' && <TrendingUp className="h-4 w-4 text-green-500" />}
                       {item.trend === 'DOWN' && <TrendingDown className="h-4 w-4 text-red-500" />}
                       {item.trend === 'STABLE' && <Activity className="h-4 w-4 text-gray-400" />}
                     </td>
                     <td className="p-4 text-sm text-gray-600">{item.reasoning}</td>
                     <td className="p-4 text-right">
                       <Button variant="outline" className="text-xs py-1">Apply</Button>
                     </td>
                   </tr>
                 );
               })
            ) : (
               <tr>
                 <td colSpan={6} className="p-8 text-center text-gray-400">Run analysis to see recommendations.</td>
               </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  // ... (Other render methods: Marketing, Listing, etc. remain the same)
  // Re-pasting shortened versions for XML completeness
  
  const renderMarketing = () => (
      <div className="space-y-6 animate-in fade-in">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">AI Marketing Studio</h2>
          <Badge color="green">Gemini Powered</Badge>
        </div>
        <p className="text-gray-500">Generate high-converting copy for emails, social media, and ads in seconds.</p>
  
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="p-8 space-y-8 h-fit bg-gradient-to-b from-white to-gray-50/50">
             <div className="relative">
               <label className={labelStyle}>Select Product</label>
               <div className="relative">
                 <select 
                  value={marketingProduct}
                  onChange={(e) => setMarketingProduct(e.target.value)}
                  className={`${inputStyle} appearance-none cursor-pointer`}
                 >
                   {MOCK_PRODUCTS.map(p => (
                     <option key={p.id} value={p.name}>{p.name}</option>
                   ))}
                 </select>
                 <ChevronDown className="absolute right-5 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none h-5 w-5" />
               </div>
             </div>
             
             <div className="relative">
               <label className={labelStyle}>Platform</label>
               <div className="relative">
                 <select 
                  value={marketingPlatform}
                  onChange={(e) => setMarketingPlatform(e.target.value)}
                  className={`${inputStyle} appearance-none cursor-pointer`}
                 >
                   <option value="Instagram">Instagram (Visual & Trendy)</option>
                   <option value="LinkedIn">LinkedIn (Professional)</option>
                   <option value="Twitter">Twitter/X (Concise)</option>
                   <option value="Email">Email Newsletter</option>
                   <option value="TikTok">TikTok Script</option>
                 </select>
                 <ChevronDown className="absolute right-5 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none h-5 w-5" />
               </div>
             </div>
  
             <div>
               <label className={labelStyle}>Target Audience</label>
               <input 
                 type="text"
                 value={marketingAudience}
                 onChange={(e: any) => setMarketingAudience(e.target.value)}
                 placeholder="e.g. Busy professionals, Gen Z gamers, new parents..."
                 className={inputStyle}
               />
             </div>
  
             <Button 
               onClick={handleGenerateMarketing} 
               disabled={loadingMarketing} 
               className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white shadow-xl shadow-purple-500/30 py-4 rounded-xl font-bold tracking-wide transform hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
             >
               {loadingMarketing ? <Spinner /> : <><Megaphone className="h-5 w-5 mr-2" /> Generate Campaign</>}
             </Button>
          </Card>
  
          <Card className="p-6 bg-white min-h-[500px] relative border-0 shadow-xl shadow-gray-200/40">
            {marketingResult ? (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
                <div className="flex justify-between items-start pb-4 border-b border-gray-100">
                   <h3 className="font-bold text-gray-900 text-lg flex items-center gap-2">
                     <Sparkles className="h-5 w-5 text-purple-500" />
                     Generated Content
                   </h3>
                   <button 
                     onClick={() => copyToClipboard(`${marketingResult.headline}\n\n${marketingResult.content}\n\n${marketingResult.hashtags.join(' ')}`)} 
                     className="text-gray-400 hover:text-purple-600 transition-colors p-2 rounded-full hover:bg-purple-50"
                     title="Copy to clipboard"
                   >
                     {copied ? <Check className="h-5 w-5 text-green-500" /> : <Copy className="h-5 w-5" />}
                   </button>
                </div>
                
                <div className="bg-gray-50/50 p-6 rounded-2xl border border-gray-100/50">
                  <p className="font-bold text-gray-900 text-lg mb-4">{marketingResult.headline}</p>
                  <p className="text-gray-700 whitespace-pre-wrap mb-6 leading-relaxed font-sans text-[15px]">{marketingResult.content}</p>
                  <div className="flex flex-wrap gap-2">
                    {marketingResult.hashtags.map(tag => (
                      <span key={tag} className="text-blue-600 bg-blue-50 px-3 py-1 rounded-full text-sm font-medium">#{tag}</span>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400 bg-gray-50/30">
                 <div className="bg-white p-6 rounded-full shadow-[0_8px_30px_rgba(0,0,0,0.04)] mb-4">
                   <Megaphone className="h-10 w-10 text-purple-200" />
                 </div>
                 <p className="font-medium text-gray-500">Your campaign will appear here</p>
              </div>
            )}
          </Card>
        </div>
      </div>
  );

  const renderListing = () => (
    <div className="space-y-6 animate-in fade-in">
       <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Listing Optimizer</h2>
        <Badge color="blue">SEO & Copywriting</Badge>
      </div>
      <p className="text-gray-500">Transform basic specs into high-converting product pages instantly.</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="p-8 space-y-6 h-fit bg-gradient-to-b from-white to-teal-50/30">
           <div>
             <label className={labelStyle}>Product Name</label>
             <input 
               type="text"
               value={listingName}
               onChange={(e) => setListingName(e.target.value)}
               placeholder="e.g. Ergonomic Office Chair Model X"
               className={inputStyle}
             />
           </div>
           
           <div>
             <label className={labelStyle}>Key Features / Raw Specs</label>
             <textarea 
               value={listingFeatures}
               onChange={(e) => setListingFeatures(e.target.value)}
               placeholder="e.g. Mesh back, adjustable lumbar support, 300lb weight capacity, 360 swivel, 5 year warranty..."
               className={`${inputStyle} h-32 resize-none`}
             />
           </div>

           <div className="relative">
             <label className={labelStyle}>Brand Tone</label>
             <div className="relative">
               <select 
                value={listingTone}
                onChange={(e) => setListingTone(e.target.value)}
                className={`${inputStyle} appearance-none cursor-pointer`}
               >
                 <option>Professional & Persuasive</option>
                 <option>Luxury & Minimalist</option>
                 <option>Fun & Witty</option>
                 <option>Urgent & Sales-heavy</option>
               </select>
               <ChevronDown className="absolute right-5 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none h-5 w-5" />
             </div>
           </div>

           <Button 
             onClick={handleListingOptimize} 
             disabled={loadingListing || !listingName || !listingFeatures} 
             className="w-full bg-teal-600 hover:bg-teal-700 text-white shadow-xl shadow-teal-500/30 py-4 rounded-xl font-bold"
           >
             {loadingListing ? <Spinner /> : <><FileText className="h-5 w-5 mr-2" /> Optimize Listing</>}
           </Button>
        </Card>

        <Card className="p-6 bg-white min-h-[500px] border-0 shadow-xl shadow-gray-200/40 relative">
          {listingResult ? (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
               <div className="border-b border-gray-100 pb-4">
                 <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">SEO Title</span>
                 <h3 className="text-lg font-bold text-gray-900 mt-1">{listingResult.seoTitle}</h3>
               </div>

               <div>
                 <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block">Description</span>
                 <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{listingResult.description}</p>
               </div>

               <div className="bg-teal-50 p-4 rounded-xl border border-teal-100">
                  <span className="text-xs font-bold text-teal-700 uppercase tracking-widest mb-3 block">Key Benefits</span>
                  <ul className="space-y-2">
                    {listingResult.bulletPoints.map((bp, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-800">
                        <Check className="h-4 w-4 text-teal-500 mt-0.5 shrink-0" /> {bp}
                      </li>
                    ))}
                  </ul>
               </div>

               <div>
                 <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block">Search Tags</span>
                 <div className="flex flex-wrap gap-2">
                   {listingResult.tags.map(tag => (
                     <span key={tag} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-md border border-gray-200">
                       {tag}
                     </span>
                   ))}
                 </div>
               </div>
            </div>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400 bg-gray-50/30">
               <FileText className="h-16 w-16 mb-4 opacity-20" />
               <p className="font-medium text-gray-500">Generated listing preview</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );

  const renderReputation = () => (
    <div className="space-y-6 animate-in fade-in">
       <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Reputation Manager</h2>
        <Badge color="pink">Sentiment Analysis</Badge>
      </div>
      <p className="text-gray-500">Aggregate customer feedback into actionable insights.</p>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[600px]">
        {/* Reviews List */}
        <div className="lg:col-span-4 flex flex-col gap-4 h-full">
           <Card className="flex-1 overflow-hidden flex flex-col bg-white border border-gray-200">
             <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
               <h3 className="font-bold text-gray-700">Recent Reviews</h3>
               <span className="text-xs bg-white px-2 py-1 rounded border border-gray-200">{MOCK_REVIEWS.length} items</span>
             </div>
             <div className="flex-1 overflow-y-auto p-4 space-y-3">
               {MOCK_REVIEWS.map((review, i) => (
                 <div key={i} className="p-3 bg-gray-50 rounded-lg text-sm text-gray-700 border border-gray-100 italic">
                   "{review}"
                 </div>
               ))}
             </div>
           </Card>
           <Button 
             onClick={handleReputationAnalysis} 
             disabled={loadingReputation}
             className="w-full bg-pink-600 hover:bg-pink-700 text-white shadow-lg shadow-pink-500/30 py-4 rounded-xl font-bold"
           >
             {loadingReputation ? <Spinner /> : <><Activity className="h-5 w-5 mr-2" /> Analyze Sentiment</>}
           </Button>
        </div>

        {/* Analysis Result */}
        <div className="lg:col-span-8 h-full">
           <Card className="h-full bg-white shadow-xl shadow-gray-200/50 p-0 overflow-hidden relative border-0">
             {reputationData ? (
               <div className="flex flex-col h-full animate-in fade-in slide-in-from-right-4">
                 <div className={`p-8 text-white ${reputationData.overallSentiment === 'Positive' ? 'bg-gradient-to-r from-green-500 to-emerald-600' : reputationData.overallSentiment === 'Negative' ? 'bg-gradient-to-r from-red-500 to-rose-600' : 'bg-gradient-to-r from-blue-500 to-indigo-600'}`}>
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2 mb-2 opacity-90">
                           <Activity className="h-5 w-5" /> Overall Sentiment
                        </div>
                        <h2 className="text-4xl font-bold">{reputationData.overallSentiment}</h2>
                      </div>
                      <div className="text-center">
                        <div className="text-5xl font-bold">{reputationData.score}</div>
                        <div className="text-xs uppercase tracking-widest opacity-80 mt-1">CSAT Score</div>
                      </div>
                    </div>
                 </div>

                 <div className="p-8 flex-1 overflow-y-auto space-y-8">
                    <div>
                      <h4 className="font-bold text-gray-900 mb-2">Executive Summary</h4>
                      <p className="text-gray-600 leading-relaxed">{reputationData.summary}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-8">
                       <div>
                         <h4 className="font-bold text-green-700 mb-3 flex items-center gap-2">
                           <ThumbsUp className="h-4 w-4" /> Top Praises
                         </h4>
                         <ul className="space-y-2">
                           {reputationData.topPraises.map((item, i) => (
                             <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                               <span className="mt-1.5 w-1.5 h-1.5 bg-green-500 rounded-full shrink-0"></span>{item}
                             </li>
                           ))}
                         </ul>
                       </div>
                       <div>
                         <h4 className="font-bold text-red-700 mb-3 flex items-center gap-2">
                           <ThumbsDown className="h-4 w-4" /> Top Complaints
                         </h4>
                         <ul className="space-y-2">
                           {reputationData.topComplaints.map((item, i) => (
                             <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                               <span className="mt-1.5 w-1.5 h-1.5 bg-red-500 rounded-full shrink-0"></span>{item}
                             </li>
                           ))}
                         </ul>
                       </div>
                    </div>

                    <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
                       <h4 className="font-bold text-blue-900 mb-3 flex items-center gap-2">
                         <Lightbulb className="h-5 w-5 text-blue-600" /> Recommended Actions
                       </h4>
                       <div className="space-y-3">
                         {reputationData.actionItems.map((action, i) => (
                           <div key={i} className="flex gap-3 items-start bg-white p-3 rounded-lg border border-blue-100/50 shadow-sm">
                             <div className="bg-blue-100 text-blue-600 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0">{i+1}</div>
                             <p className="text-sm text-blue-900">{action}</p>
                           </div>
                         ))}
                       </div>
                    </div>
                 </div>
               </div>
             ) : (
               <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400 bg-gray-50/30">
                 <Activity className="h-16 w-16 mb-4 opacity-20" />
                 <p className="font-medium text-gray-500">Run analysis to see report</p>
               </div>
             )}
           </Card>
        </div>
      </div>
    </div>
  );

  const renderCompetitors = () => (
    <div className="space-y-6 animate-in fade-in">
       <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Competitor Scout</h2>
        <Badge color="red">Market Intelligence</Badge>
      </div>
      <p className="text-gray-500">Analyze your niche to find gaps and opportunities.</p>

      <Card className="p-8 bg-gradient-to-r from-red-50 to-orange-50 border-red-100">
        <div className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <label className={labelStyle}>Enter Product Niche</label>
            <input 
               type="text"
               value={competitorNiche}
               onChange={(e: any) => setCompetitorNiche(e.target.value)}
               placeholder="e.g. Wireless Noise Cancelling Headphones under $200"
               className={inputStyle}
               onKeyDown={(e) => e.key === 'Enter' && handleCompetitorAnalysis()}
             />
          </div>
          <Button 
            onClick={handleCompetitorAnalysis} 
            disabled={loadingCompetitors || !competitorNiche} 
            className="w-full md:w-auto bg-red-600 hover:bg-red-700 text-white shadow-xl shadow-red-500/30 py-4 px-8 rounded-xl font-bold h-[58px]"
          >
            {loadingCompetitors ? <Spinner /> : <><Target className="h-5 w-5 mr-2" /> Scout Market</>}
          </Button>
        </div>
      </Card>

      {competitorData && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in slide-in-from-bottom-8">
           {/* Competitors List */}
           <div className="lg:col-span-2 space-y-4">
             <h3 className="font-bold text-gray-900">Top Competitors Detected</h3>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
               {competitorData.competitors.map((comp, i) => (
                 <Card key={i} className="p-4 border-l-4 border-l-red-500 hover:shadow-lg transition-shadow">
                   <h4 className="font-bold text-lg mb-1">{comp.name}</h4>
                   <p className="text-sm text-gray-500 mb-3">{comp.price}</p>
                   <div className="bg-red-50 p-2 rounded text-xs text-red-700">
                     <span className="font-bold block mb-0.5">Weakness:</span> {comp.weakness}
                   </div>
                 </Card>
               ))}
             </div>
           </div>

           {/* Strategy Card */}
           <div className="space-y-4">
             <h3 className="font-bold text-gray-900">Gemini Strategy</h3>
             <Card className="p-6 bg-slate-900 text-white h-full relative overflow-hidden">
                <div className="relative z-10 space-y-6">
                  <div>
                    <div className="flex items-center gap-2 text-yellow-400 mb-2 font-bold text-sm uppercase tracking-wide">
                      <Lightbulb className="h-4 w-4" /> Market Gap
                    </div>
                    <p className="text-slate-300 text-sm leading-relaxed">{competitorData.marketGap}</p>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-green-400 mb-2 font-bold text-sm uppercase tracking-wide">
                      <TrendingUp className="h-4 w-4" /> Recommendation
                    </div>
                    <p className="text-slate-300 text-sm leading-relaxed">{competitorData.strategyRecommendation}</p>
                  </div>
                </div>
                {/* Background Decor */}
                <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-red-600 rounded-full blur-3xl opacity-20"></div>
             </Card>
           </div>
        </div>
      )}
    </div>
  );

  const renderCustomers = () => (
    <div className="space-y-6 animate-in fade-in">
       <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Customer Persona AI</h2>
        <Badge color="orange">Deep Profiling</Badge>
      </div>
      <p className="text-gray-500">Understand who is buying your products and why.</p>

      <Card className="p-8 bg-gradient-to-r from-orange-50 to-amber-50 border-orange-100">
        <div className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <label className={labelStyle}>Select Product Category</label>
            <div className="relative">
              <select 
                value={customerCategory}
                onChange={(e) => setCustomerCategory(e.target.value)}
                className={`${inputStyle} appearance-none cursor-pointer`}
              >
                {Array.from(new Set(MOCK_PRODUCTS.map(p => p.category))).map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
               <ChevronDown className="absolute right-5 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none h-5 w-5" />
            </div>
          </div>
          <Button 
            onClick={handleCustomerPersona} 
            disabled={loadingCustomer} 
            className="w-full md:w-auto bg-orange-600 hover:bg-orange-700 text-white shadow-xl shadow-orange-500/30 py-4 px-8 rounded-xl font-bold h-[58px]"
          >
            {loadingCustomer ? <Spinner /> : <><Users className="h-5 w-5 mr-2" /> Generate Persona</>}
          </Button>
        </div>
      </Card>

      {customerData ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in slide-in-from-bottom-8">
           {/* Profile Card */}
           <Card className="p-8 bg-white border-0 shadow-xl shadow-orange-100 flex flex-col items-center text-center relative overflow-hidden">
             <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-b from-orange-100 to-transparent"></div>
             <div className="w-24 h-24 bg-orange-200 rounded-full flex items-center justify-center mb-4 relative z-10 ring-4 ring-white">
               <User className="h-12 w-12 text-orange-600" />
             </div>
             <h3 className="text-2xl font-bold text-gray-900">{customerData.name}</h3>
             <p className="text-orange-600 font-medium mb-1">{customerData.occupation}</p>
             <p className="text-sm text-gray-400 mb-6">{customerData.age}</p>
             
             <div className="w-full bg-orange-50 p-6 rounded-2xl text-left">
               <span className="text-xs font-bold text-orange-400 uppercase tracking-widest mb-2 block">Bio & Lifestyle</span>
               <p className="text-gray-700 leading-relaxed italic">"{customerData.bio}"</p>
             </div>
           </Card>

           {/* Insights */}
           <div className="space-y-6">
             <Card className="p-6 border-l-4 border-l-red-400">
               <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                 <AlertCircle className="h-5 w-5 text-red-400" /> Pain Points
               </h4>
               <ul className="space-y-3">
                 {customerData.painPoints.map((point, i) => (
                   <li key={i} className="flex items-start gap-3 text-gray-700">
                     <span className="bg-red-100 text-red-600 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0">{i+1}</span>
                     {point}
                   </li>
                 ))}
               </ul>
             </Card>

             <Card className="p-6 border-l-4 border-l-green-400">
               <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                 <Target className="h-5 w-5 text-green-400" /> Motivations
               </h4>
               <ul className="space-y-3">
                 {customerData.motivations.map((motiv, i) => (
                   <li key={i} className="flex items-start gap-3 text-gray-700">
                     <Check className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                     {motiv}
                   </li>
                 ))}
               </ul>
             </Card>
           </div>
        </div>
      ) : (
        <div className="text-center py-20 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
           <Users className="h-16 w-16 text-gray-300 mx-auto mb-4" />
           <p className="text-gray-400">Select a category to reveal your ideal customer.</p>
        </div>
      )}
    </div>
  );

  const renderInventory = () => {
    // Inventory Calculations
    const totalInventoryValue = inventoryItems.reduce((acc, item) => acc + (item.price * item.stock), 0);
    const lowStockItems = inventoryItems.filter(item => item.stock < 20).length;
    
    return (
    <div className="space-y-8 animate-in fade-in pb-10">
       {/* Header */}
       <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Inventory Command Center</h2>
          <p className="text-gray-500 mt-1">Real-time supply chain analytics and AI forecasting.</p>
        </div>
        <Badge color="blue">Automated Tracking</Badge>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden">
           <div className="flex justify-between items-start z-10 relative">
             <div>
               <p className="text-sm font-bold text-gray-400 uppercase tracking-wider">Total Asset Value</p>
               <h3 className="text-3xl font-bold text-gray-900 mt-2">${totalInventoryValue.toLocaleString()}</h3>
             </div>
             <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
               <DollarSign className="h-6 w-6" />
             </div>
           </div>
           <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-blue-400 to-indigo-500"></div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden">
           <div className="flex justify-between items-start z-10 relative">
             <div>
               <p className="text-sm font-bold text-gray-400 uppercase tracking-wider">Stockout Risks</p>
               <h3 className="text-3xl font-bold text-gray-900 mt-2">{lowStockItems} Items</h3>
               <p className="text-xs text-red-500 font-medium mt-1 flex items-center gap-1">
                 <AlertTriangle className="h-3 w-3" /> Critical Levels
               </p>
             </div>
             <div className={`p-3 rounded-xl ${lowStockItems > 0 ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
               <AlertCircle className="h-6 w-6" />
             </div>
           </div>
           <div className={`absolute bottom-0 left-0 w-full h-1 ${lowStockItems > 0 ? 'bg-red-500' : 'bg-green-500'}`}></div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden">
           <div className="flex justify-between items-start z-10 relative">
             <div>
               <p className="text-sm font-bold text-gray-400 uppercase tracking-wider">Avg Lead Time</p>
               <h3 className="text-3xl font-bold text-gray-900 mt-2">8.4 Days</h3>
               <p className="text-xs text-gray-500 mt-1">Based on supplier data</p>
             </div>
             <div className="p-3 bg-orange-50 text-orange-600 rounded-xl">
               <Truck className="h-6 w-6" />
             </div>
           </div>
           <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-orange-400 to-yellow-500"></div>
        </div>
      </div>

      {/* AI Action Bar */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-6 text-white flex flex-col md:flex-row justify-between items-center shadow-xl">
        <div className="flex items-center gap-4 mb-4 md:mb-0">
          <div className="p-3 bg-white/10 rounded-full backdrop-blur-sm">
            <Sparkles className="h-6 w-6 text-yellow-400" />
          </div>
          <div>
            <h3 className="font-bold text-lg">AI Demand Forecasting</h3>
            <p className="text-slate-300 text-sm">Predict stockouts and generate smart reorder plans using sales velocity.</p>
          </div>
        </div>
        <Button onClick={handleInventoryForecast} disabled={loadingForecast} className="bg-white text-slate-900 hover:bg-slate-100 border-none px-6 shadow-lg shadow-white/10">
          {loadingForecast ? <Spinner /> : <><ClipboardList className="h-5 w-5" /> Run Forecast Analysis</>}
        </Button>
      </div>

      {/* Advanced Table */}
      <div className="overflow-hidden bg-white rounded-2xl shadow-sm border border-gray-100">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="p-5 font-medium text-gray-500 text-sm tracking-wide">Product Details</th>
              <th className="p-5 font-medium text-gray-500 text-sm tracking-wide w-1/4">Stock Health</th>
              <th className="p-5 font-medium text-gray-500 text-sm tracking-wide">Velocity</th>
              <th className="p-5 font-medium text-gray-500 text-sm tracking-wide">AI Recommendation</th>
              <th className="p-5 font-medium text-gray-500 text-sm tracking-wide text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {inventoryItems.map((p) => {
              const forecast = inventoryForecasts.find(f => f.id === p.id);
              const stockPercent = Math.min(100, (p.stock / 150) * 100); // Mock max capacity
              const statusColor = p.stock < 20 ? 'bg-red-500' : p.stock < 50 ? 'bg-yellow-500' : 'bg-green-500';

              return (
                <tr key={p.id} className="hover:bg-gray-50/50 transition-colors group">
                  <td className="p-5">
                    <div className="flex items-center gap-4">
                      <img src={p.image} alt={p.name} className="h-12 w-12 rounded-lg object-cover border border-gray-200" />
                      <div>
                        <h4 className="font-bold text-gray-900 text-sm">{p.name}</h4>
                        <span className="text-xs text-gray-500">{p.category} • SKU-{p.id.toUpperCase()}</span>
                      </div>
                    </div>
                  </td>
                  <td className="p-5">
                    <div className="w-full">
                      <div className="flex justify-between text-xs mb-1 font-medium">
                        <span className="text-gray-700">{p.stock} units</span>
                        <span className={p.stock < 20 ? 'text-red-600' : 'text-gray-500'}>{p.stock < 20 ? 'Restock Now' : 'Healthy'}</span>
                      </div>
                      <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                        <div className={`h-full ${statusColor} rounded-full transition-all duration-500`} style={{ width: `${stockPercent}%` }}></div>
                      </div>
                    </div>
                  </td>
                  <td className="p-5">
                    <div className="flex items-center gap-2">
                       <TrendingDown className="h-4 w-4 text-gray-400" />
                       <span className="text-sm font-medium text-gray-700">{p.velocity} / day</span>
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">{p.leadTime}d lead time</p>
                  </td>
                  <td className="p-5">
                    {forecast ? (
                      <div className="animate-in fade-in slide-in-from-left-2">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge color={forecast.reorderRecommendation === 'Immediate' ? 'red' : forecast.reorderRecommendation === 'Soon' ? 'yellow' : 'green'}>
                            {forecast.reorderRecommendation}
                          </Badge>
                          {forecast.recommendedQuantity > 0 && (
                            <span className="text-xs font-bold text-gray-700">+ {forecast.recommendedQuantity} units</span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 leading-tight max-w-[200px]">{forecast.reasoning}</p>
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400 italic">Run analysis to see forecast</span>
                    )}
                  </td>
                  <td className="p-5 text-right">
                     <button className="text-blue-600 hover:text-blue-800 text-sm font-medium hover:underline">Manage</button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )};

  return (
    <div className="p-6 max-w-7xl mx-auto flex flex-col md:flex-row gap-8">
      {renderSidebar()}
      <div className="flex-1 min-w-0">
        {activeTab === DashboardTab.OVERVIEW && renderOverview()}
        {activeTab === DashboardTab.INVENTORY && renderInventory()}
        {activeTab === DashboardTab.SMART_PRICING && renderSmartPricing()}
        {activeTab === DashboardTab.MARKETING && renderMarketing()}
        {activeTab === DashboardTab.LISTING && renderListing()}
        {activeTab === DashboardTab.COMPETITORS && renderCompetitors()}
        {activeTab === DashboardTab.CUSTOMERS && renderCustomers()}
        {activeTab === DashboardTab.REPUTATION && renderReputation()}
      </div>
    </div>
  );
};