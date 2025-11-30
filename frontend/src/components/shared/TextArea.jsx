import React from 'react';

/**
 * TextArea Component
 * Consistent textarea styling
 */
export const TextArea = ({ 
  label,
  placeholder,
  value,
  onChange,
  rows = 4,
  error,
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
      <textarea
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        rows={rows}
        className={`w-full px-4 py-2 border rounded-lg font-sans transition-all resize-none focus:outline-none ${className}`}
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
      {error && (
        <p className="text-sm mt-1" style={{ color: '#EA4335' }}>{error}</p>
      )}
    </div>
  );
};

export default TextArea;
