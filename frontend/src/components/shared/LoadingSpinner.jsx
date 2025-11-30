import React from 'react';

/**
 * LoadingSpinner Component
 * Display loading state
 */
export const LoadingSpinner = ({ 
  text = 'Loading...',
  size = 'md'
}) => {
  const sizeClasses = {
    sm: 'h-6 w-6 border-2',
    md: 'h-8 w-8 border-3',
    lg: 'h-12 w-12 border-4',
  };
  
  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <div 
        className={`animate-spin rounded-full border-gray-200 border-t-transparent ${sizeClasses[size]}`}
        style={{ borderTopColor: '#1A73E8' }}
      />
      {text && <p className="text-sm" style={{ color: '#5F6368' }}>{text}</p>}
    </div>
  );
};

export default LoadingSpinner;
