import React from 'react';

/**
 * Input Component
 * Consistent input styling
 */
export const Input = ({ 
  label,
  placeholder,
  value,
  onChange,
  type = 'text',
  error,
  icon: Icon,
  className = '',
  ...props
}) => {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium mb-2" style={{ color: '#202124' }}>
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 pointer-events-none" style={{ color: '#9AA0A6' }} />
        )}
        <input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className={`w-full ${Icon ? 'pl-10' : 'px-4'} py-2 border rounded-lg transition-all focus:outline-none ${className}`}
          style={{
            borderColor: error ? '#EA4335' : '#E0E0E0',
            color: '#202124',
            backgroundColor: '#FFFFFF',
          }}
          onFocus={(e) => {
            e.target.style.boxShadow = '0 0 0 3px rgba(26, 115, 232, 0.1)';
            e.target.style.borderColor = '#1A73E8';
          }}
          onBlur={(e) => {
            e.target.style.boxShadow = 'none';
            e.target.style.borderColor = error ? '#EA4335' : '#E0E0E0';
          }}
          {...props}
        />
      </div>
      {error && (
        <p className="text-sm mt-1" style={{ color: '#EA4335' }}>{error}</p>
      )}
    </div>
  );
};

export default Input;
