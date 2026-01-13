import React from 'react';
import { Button } from './UI';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;

  return (
    <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mt-12 py-8 border-t border-gray-100 bg-white rounded-2xl shadow-sm border border-gray-100 px-6 animate-in slide-in-from-bottom-4">
      <Button 
        variant="outline" 
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="px-6 border-gray-200 hover:border-blue-300 hover:bg-blue-50 text-gray-600 w-full sm:w-auto font-bold"
      >
        <ChevronLeft className="h-4 w-4 mr-2" /> Previous
      </Button>
      
      <div className="flex items-center gap-2 overflow-x-auto max-w-full px-2 no-scrollbar">
        {[...Array(totalPages)].map((_, i) => {
          const p = i + 1;
          const isPageVisible = p === 1 || p === totalPages || (p >= currentPage - 1 && p <= currentPage + 1);
          const isEllipsis = (p === currentPage - 2 && p > 1) || (p === currentPage + 2 && p < totalPages);

          if (isPageVisible) {
             return (
              <button 
                key={p}
                onClick={() => onPageChange(p)}
                className={`w-10 h-10 flex-shrink-0 rounded-lg text-sm font-bold transition-all duration-200 flex items-center justify-center ${currentPage === p ? 'bg-blue-600 text-white shadow-lg shadow-blue-200 scale-110' : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-200'}`}
              >
                {p}
              </button>
            );
          } else if (isEllipsis) {
            return <span key={p} className="text-gray-400 px-1 font-bold">...</span>;
          }
          return null;
        })}
      </div>

      <Button 
        variant="primary"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="px-6 w-full sm:w-auto font-bold"
      >
        Next <ChevronRight className="h-4 w-4 ml-2" />
      </Button>
    </div>
  );
};