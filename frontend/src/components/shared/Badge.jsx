import React from 'react';

/**
 * Badge Component
 * Display labels and status indicators
 */
export const Badge = ({ 
  children, 
  variant = 'default',
  icon: Icon,
  className = ''
}) => {
  // Gmail-inspired badge colors
  const variantClasses = {
    default: 'text-gray-800',
    primary: 'text-blue-700',
    success: 'text-green-700',
    warning: 'text-yellow-700',
    danger: 'text-red-700',
    important: 'text-red-700',
    personal: 'text-gray-700',
    newsletter: 'text-gray-700',
    todo: 'text-green-700',
    spam: 'text-gray-700',
  };

  const bgColors = {
    default: '#F1F3F4',
    primary: '#E8F0FE',
    success: '#E6F4EA',
    warning: '#FEF7E0',
    danger: '#FCE8E6',
    important: '#FCE8E6',
    personal: '#F1F3F4',
    newsletter: '#F1F3F4',
    todo: '#E6F4EA',
    spam: '#F1F3F4',
  };
  
  return (
    <span 
      className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${variantClasses[variant]} ${className}`}
      style={{ backgroundColor: bgColors[variant] }}
    >
      {Icon && <Icon className="h-3 w-3 mr-1" />}
      {children}
    </span>
  );
};

export default Badge;
