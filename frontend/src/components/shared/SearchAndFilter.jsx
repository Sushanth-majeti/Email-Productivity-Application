import React from 'react';
import { Search, Filter } from 'lucide-react';

/**
 * SearchAndFilter Component
 * Reusable search and filter controls
 */
export const SearchAndFilter = ({ 
  searchValue,
  onSearchChange,
  filterValue,
  onFilterChange,
  filterOptions = [],
  placeholder = 'Search...',
  filterLabel = 'Filter'
}) => {
  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <div className="flex-1 relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 pointer-events-none" style={{ color: '#9AA0A6' }} />
        <input
          type="text"
          placeholder={placeholder}
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border rounded-lg transition-all focus:outline-none"
          style={{
            borderColor: '#E0E0E0',
            color: '#202124',
            backgroundColor: '#FFFFFF',
          }}
          onFocus={(e) => {
            e.target.style.boxShadow = '0 0 0 3px rgba(26, 115, 232, 0.1)';
            e.target.style.borderColor = '#1A73E8';
          }}
          onBlur={(e) => {
            e.target.style.boxShadow = 'none';
            e.target.style.borderColor = '#E0E0E0';
          }}
        />
      </div>
      
      {filterOptions.length > 0 && (
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4" style={{ color: '#9AA0A6' }} />
          <select
            value={filterValue}
            onChange={(e) => onFilterChange(e.target.value)}
            className="px-4 py-2 border rounded-lg transition-all focus:outline-none"
            style={{
              borderColor: '#E0E0E0',
              color: '#202124',
              backgroundColor: '#FFFFFF',
            }}
            onFocus={(e) => {
              e.target.style.boxShadow = '0 0 0 3px rgba(26, 115, 232, 0.1)';
              e.target.style.borderColor = '#1A73E8';
            }}
            onBlur={(e) => {
              e.target.style.boxShadow = 'none';
              e.target.style.borderColor = '#E0E0E0';
            }}
          >
            {filterOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
};

export default SearchAndFilter;
