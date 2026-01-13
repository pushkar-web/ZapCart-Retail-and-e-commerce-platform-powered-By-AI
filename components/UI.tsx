
import React, { useEffect, useState } from 'react';
import { X, CheckCircle, AlertCircle, Info, Trophy, Zap } from 'lucide-react';

export const Button = ({ children, onClick, variant = 'primary', className = '', disabled = false, size = 'md' }: any) => {
  const baseStyle = "rounded-xl font-bold transition-all duration-200 flex items-center justify-center gap-2 transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed";
  
  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-5 py-2.5 text-sm",
    lg: "px-8 py-4 text-base"
  };

  const variants = {
    primary: "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 hover:-translate-y-0.5",
    secondary: "bg-white text-gray-800 border border-gray-200 hover:bg-gray-50 hover:border-gray-300 shadow-sm",
    outline: "border-2 border-gray-200 text-gray-700 hover:border-blue-500 hover:text-blue-600 bg-transparent",
    danger: "bg-red-500 text-white hover:bg-red-600 shadow-lg shadow-red-500/30",
    ghost: "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
    gold: "bg-gradient-to-r from-yellow-400 to-orange-500 text-white shadow-lg shadow-orange-500/30 hover:shadow-orange-500/50 hover:-translate-y-0.5"
  };

  return (
    <button 
      onClick={onClick} 
      disabled={disabled}
      className={`${baseStyle} ${sizes[size as keyof typeof sizes]} ${variants[variant as keyof typeof variants]} ${className}`}
    >
      {children}
    </button>
  );
};

export const Input = ({ value, onChange, placeholder, className = '', type="text", onKeyDown, ...props }: any) => (
  <input
    type={type}
    value={value}
    onChange={onChange}
    onKeyDown={onKeyDown}
    placeholder={placeholder}
    className={`w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-gray-50 focus:bg-white transition-all duration-200 font-medium text-gray-900 placeholder-gray-400 ${className}`}
    {...props}
  />
);

export const Card = ({ children, className = '', ...props }: any) => (
  <div 
    className={`bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden ${className}`}
    {...props}
  >
    {children}
  </div>
);

export const Badge = ({ children, color = 'blue', className = '' }: any) => {
  const colors = {
    blue: "bg-blue-50 text-blue-700 border-blue-100",
    green: "bg-green-50 text-green-700 border-green-100",
    yellow: "bg-yellow-50 text-yellow-700 border-yellow-100",
    red: "bg-red-50 text-red-700 border-red-100",
    purple: "bg-purple-50 text-purple-700 border-purple-100",
    orange: "bg-orange-50 text-orange-700 border-orange-100",
    pink: "bg-pink-50 text-pink-700 border-pink-100",
  }
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${colors[color as keyof typeof colors]} ${className}`}>
      {children}
    </span>
  );
};

export const Spinner = () => (
  <svg className="animate-spin h-5 w-5 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
  </svg>
);

// --- Toast System ---

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'levelup' | 'reward';
  title: string;
  message: string;
}

interface ToastItemProps {
  toast: ToastMessage;
  onRemove: (id: string) => void;
}

const ToastItem: React.FC<ToastItemProps> = ({ toast, onRemove }) => {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    // Automatically trigger exit animation before removal
    const timer = setTimeout(() => {
      setIsExiting(true);
      // Wait for animation to finish before actual removal
      setTimeout(() => onRemove(toast.id), 300); 
    }, 5000);

    return () => clearTimeout(timer);
  }, [toast.id, onRemove]);

  const handleManualClose = () => {
    setIsExiting(true);
    setTimeout(() => onRemove(toast.id), 300);
  };

  const getIcon = () => {
    switch(toast.type) {
      case 'success': return <CheckCircle className="h-5 w-5" />;
      case 'error': return <AlertCircle className="h-5 w-5" />;
      case 'levelup': return <Trophy className="h-5 w-5" />;
      case 'reward': return <Zap className="h-5 w-5" />;
      default: return <Info className="h-5 w-5" />;
    }
  };

  const getStyles = () => {
    switch(toast.type) {
      case 'success': return 'bg-green-100 text-green-600';
      case 'error': return 'bg-red-100 text-red-600';
      case 'levelup': return 'bg-gradient-to-br from-yellow-400 to-orange-500 text-white shadow-lg shadow-orange-500/30';
      case 'reward': return 'bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-lg shadow-indigo-500/30';
      default: return 'bg-blue-100 text-blue-600';
    }
  };

  return (
    <div 
      className={`pointer-events-auto bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-gray-100 p-4 w-80 flex gap-3 relative overflow-hidden group transition-all duration-300 ease-in-out ${isExiting ? 'translate-x-full opacity-0' : 'translate-x-0 opacity-100'}`}
    >
      {/* Progress Bar */}
      <div className="absolute bottom-0 left-0 h-1 bg-gray-100 w-full">
        <div 
          className={`h-full ${toast.type === 'error' ? 'bg-red-500' : 'bg-blue-500'} animate-[shrink_5s_linear_forwards]`}
          style={{ width: '100%' }} 
        />
      </div>
      
      <div className={`p-2.5 rounded-xl shrink-0 h-fit ${getStyles()}`}>
        {getIcon()}
      </div>
      
      <div className="flex-1 min-w-0 py-0.5">
        <h4 className={`font-bold text-sm ${['levelup', 'reward'].includes(toast.type) ? 'bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-700' : 'text-gray-900'}`}>
          {toast.title}
        </h4>
        <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{toast.message}</p>
      </div>

      <button 
        onClick={handleManualClose}
        className="text-gray-400 hover:text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity absolute top-2 right-2 p-1 hover:bg-gray-100 rounded-full"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
};

export const ToastContainer = ({ toasts, removeToast }: { toasts: ToastMessage[], removeToast: (id: string) => void }) => {
  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onRemove={removeToast} />
      ))}
    </div>
  );
};
