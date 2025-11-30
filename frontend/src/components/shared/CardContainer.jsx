import React from 'react';

/**
 * CardContainer Component
 * Reusable light-themed card with white background, subtle border, and shadow
 */
export const CardContainer = ({ 
  children, 
  className = '',
  padding = 'p-6',
  onClick,
  interactive = false
}) => {
  const interactiveClasses = interactive 
    ? 'cursor-pointer transition-all hover:bg-gray-50' 
    : '';
  
  return (
    <div 
      onClick={onClick}
      className={`bg-white rounded-lg transition-colors ${interactiveClasses} ${padding} ${className}`}
      style={{ 
        borderColor: '#E0E0E0',
        border: '1px solid #E0E0E0'
      }}
    >
      {children}
    </div>
  );
};

export default CardContainer;
