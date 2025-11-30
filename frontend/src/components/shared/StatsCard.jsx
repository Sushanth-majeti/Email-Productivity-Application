import React from 'react';

/**
 * StatsCard Component
 * Display statistics with large number and label
 */
export const StatsCard = ({ 
  value, 
  label, 
  icon: Icon,
  trend,
  className = '',
  color = '#E8F0FE'
}) => {
  return (
    <div className={`bg-white rounded-lg border p-6 ${className}`} style={{ borderColor: '#E0E0E0' }}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="text-sm mb-1" style={{ color: '#5F6368' }}>{label}</div>
          <div className="text-3xl font-bold" style={{ color: '#202124' }}>{value}</div>
          {trend && (
            <div className="text-xs mt-2" style={{ color: trend.positive ? '#34A853' : '#EA4335' }}>
              {trend.positive ? '↑' : '↓'} {trend.value}
            </div>
          )}
        </div>
        {Icon && (
          <div className="p-3 rounded-lg" style={{ backgroundColor: color }}>
            <Icon className="h-6 w-6" style={{ color: '#1A73E8' }} />
          </div>
        )}
      </div>
    </div>
  );
};

export default StatsCard;
