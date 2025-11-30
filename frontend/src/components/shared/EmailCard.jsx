import React from 'react';

/**
 * EmailCard Component
 * Display individual emails with professional styling
 */
export const EmailCard = ({ 
  email,
  isSelected = false,
  onClick,
  onStar,
  onArchive,
  showPreview = true
}) => {
  const categoryColor = {
    'Important': { bg: '#FCE8E6', text: '#C5221F' },
    'Newsletter': { bg: '#F1F3F4', text: '#5F6368' },
    'To-Do': { bg: '#E6F4EA', text: '#137333' },
    'Spam': { bg: '#F1F3F4', text: '#5F6368' },
    'Personal': { bg: '#E8F0FE', text: '#1A73E8' },
  };
  
  return (
    <div
      onClick={onClick}
      className={`bg-white border rounded-lg p-4 transition-all cursor-pointer`}
      style={{
        borderColor: isSelected ? '#1A73E8' : '#E0E0E0',
        backgroundColor: isSelected ? '#F8F9FA' : '#FFFFFF',
      }}
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold truncate text-sm" style={{ color: '#202124' }}>
              {email.sender}
            </h3>
            {email.is_starred && (
              <span style={{ color: '#FBBC05' }}>★</span>
            )}
          </div>
          <p className="text-sm font-medium truncate" style={{ color: '#202124' }}>
            {email.subject}
          </p>
        </div>
        <div className="text-right flex-shrink-0">
          <div className="text-xs" style={{ color: '#5F6368' }}>
            {new Date(email.timestamp).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </div>
        </div>
      </div>
      
      {showPreview && (
        <p className="text-sm truncate mb-3" style={{ color: '#5F6368' }}>
          {email.body}
        </p>
      )}
      
      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-2">
          {email.category && (
            <span 
              className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
              style={{
                backgroundColor: categoryColor[email.category]?.bg || '#F1F3F4',
                color: categoryColor[email.category]?.text || '#5F6368'
              }}
            >
              {email.category}
            </span>
          )}
          {email.is_archived && (
            <span 
              className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
              style={{ backgroundColor: '#F1F3F4', color: '#5F6368' }}
            >
              Archived
            </span>
          )}
        </div>
        <div className="flex gap-1">
          {onStar && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onStar(email.id);
              }}
              className="p-1 rounded hover:bg-gray-100 transition-colors"
              style={{ color: email.is_starred ? '#FBBC05' : '#9AA0A6' }}
            >
              ★
            </button>
          )}
          {onArchive && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onArchive(email.id);
              }}
              className="p-1 rounded transition-colors text-sm hover:bg-gray-100"
              style={{ color: '#9AA0A6' }}
              title="Archive"
            >
              📦
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmailCard;
