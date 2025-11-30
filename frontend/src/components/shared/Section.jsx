import React from 'react';

/**
 * Section Component
 * Container for grouped content with optional header
 */
export const Section = ({ 
  title,
  description,
  children,
  className = '',
  noPadding = false
}) => {
  return (
    <div className={`bg-white rounded-lg border overflow-hidden ${className}`} style={{ borderColor: '#E0E0E0' }}>
      {title && (
        <div className={`${noPadding ? '' : 'p-6'}`} style={{ borderBottom: '1px solid #E0E0E0' }}>
          <h2 className="text-lg font-semibold" style={{ color: '#202124' }}>{title}</h2>
          {description && (
            <p className="text-sm mt-1" style={{ color: '#5F6368' }}>{description}</p>
          )}
        </div>
      )}
      <div className={noPadding ? '' : 'p-6'}>
        {children}
      </div>
    </div>
  );
};

export default Section;
