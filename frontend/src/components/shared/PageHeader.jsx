import React from 'react';

/**
 * PageHeader Component
 * Consistent header for all pages with title, description, and action button
 */
export const PageHeader = ({ 
  title, 
  subtitle, 
  children,
  className = '' 
}) => {
  return (
    <div className={`flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 ${className}`}>
      <div>
        <h1 className="text-3xl font-bold" style={{ color: '#202124' }}>{title}</h1>
        {subtitle && <p className="mt-1 text-sm" style={{ color: '#5F6368' }}>{subtitle}</p>}
      </div>
      {children && <div className="flex gap-3 flex-wrap">{children}</div>}
    </div>
  );
};

export default PageHeader;
