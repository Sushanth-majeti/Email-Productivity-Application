import React from 'react';
import { AlertCircle, CheckCircle, Info, X } from 'lucide-react';

/**
 * Alert Component
 * Display informational, success, warning, or error messages
 */
export const Alert = ({ 
  type = 'info',
  title,
  message,
  onClose,
  icon: CustomIcon,
  actions
}) => {
  const typeClasses = {
    info: 'border-blue-200',
    success: 'border-green-200',
    warning: 'border-yellow-200',
    error: 'border-red-200',
  };
  
  const typeColors = {
    info: { bg: '#E8F0FE', text: '#1A73E8', icon: '#1A73E8' },
    success: { bg: '#E6F4EA', text: '#137333', icon: '#34A853' },
    warning: { bg: '#FEF7E0', text: '#9C6C06', icon: '#FBBC05' },
    error: { bg: '#FCE8E6', text: '#C5221F', icon: '#EA4335' },
  };
  
  const getDefaultIcon = () => {
    switch (type) {
      case 'success': return CheckCircle;
      case 'error': return AlertCircle;
      case 'warning': return AlertCircle;
      default: return Info;
    }
  };
  
  const IconComponent = CustomIcon || getDefaultIcon();
  const colors = typeColors[type];
  
  return (
    <div className={`border rounded-lg p-4 ${typeClasses[type]}`} style={{ backgroundColor: colors.bg }}>
      <div className="flex gap-4">
        <IconComponent className="h-5 w-5 flex-shrink-0 mt-0.5" style={{ color: colors.icon }} />
        
        <div className="flex-1">
          {title && (
            <h3 className="font-semibold mb-1" style={{ color: colors.text }}>{title}</h3>
          )}
          {message && (
            <p className="text-sm mb-3" style={{ color: colors.text }}>{message}</p>
          )}
          {actions && (
            <div className="flex gap-2 mt-3">
              {actions}
            </div>
          )}
        </div>
        
        {onClose && (
          <button
            onClick={onClose}
            className="flex-shrink-0 opacity-70 hover:opacity-100 transition-opacity"
            style={{ color: colors.icon }}
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
};

export default Alert;
