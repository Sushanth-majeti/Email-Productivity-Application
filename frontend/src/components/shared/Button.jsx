import React from 'react';

/**
 * ActionButtons Component
 * Consistent button styles for primary, secondary, and ghost actions
 */
export const Button = ({ 
  variant = 'primary',
  size = 'md',
  icon: Icon,
  children,
  className = '',
  ...props
}) => {
  const baseClasses = 'inline-flex items-center justify-center font-medium rounded-lg transition-all focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed';
  
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };
  
  // Gmail color palette: Primary Blue #1A73E8, Secondary Blue #185ABC
  const variantClasses = {
    primary: 'text-white hover:shadow-md focus:ring-2 focus:ring-offset-1 focus:ring-blue-500',
    secondary: 'border text-gray-900 hover:bg-gray-50 focus:ring-2 focus:ring-offset-1 focus:ring-blue-400',
    danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-2 focus:ring-offset-1 focus:ring-red-500',
    ghost: 'text-gray-700 hover:bg-gray-100 focus:ring-2 focus:ring-offset-1 focus:ring-gray-400',
    success: 'bg-green-600 text-white hover:bg-green-700 focus:ring-2 focus:ring-offset-1 focus:ring-green-500',
  };
  
  const getInlineStyles = () => {
    if (variant === 'primary') {
      return { backgroundColor: '#1A73E8', color: '#FFFFFF' };
    } else if (variant === 'secondary') {
      return { borderColor: '#E0E0E0', color: '#202124' };
    }
    return {};
  };
  
  return (
    <button
      className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
      style={getInlineStyles()}
      onMouseEnter={(e) => {
        if (variant === 'primary') e.target.style.backgroundColor = '#185ABC';
      }}
      onMouseLeave={(e) => {
        if (variant === 'primary') e.target.style.backgroundColor = '#1A73E8';
      }}
      {...props}
    >
      {Icon && <Icon className="h-4 w-4 mr-2" />}
      {children}
    </button>
  );
};

export default Button;
