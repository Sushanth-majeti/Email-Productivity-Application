import React from 'react';

/**
 * PromptCard Component
 * Display prompt templates in list view
 */
export const PromptCard = ({ 
  prompt,
  isSelected = false,
  onClick,
  onDelete,
  categories = []
}) => {
  const getCategoryColor = (categoryId) => {
    const category = categories.find(c => c.id === categoryId);
    return category ? { bg: '#E8F0FE', text: '#1A73E8' } : { bg: '#F1F3F4', text: '#5F6368' };
  };
  
  const getCategoryIcon = (categoryId) => {
    const category = categories.find(c => c.id === categoryId);
    return category ? category.icon : null;
  };
  
  const formatTemplatePreview = (template) => {
    if (!template) return 'No template defined';
    return template.length > 100 ? template.substring(0, 100) + '...' : template;
  };
  
  const CategoryIcon = getCategoryIcon(prompt.category);
  const categoryColor = getCategoryColor(prompt.category);
  
  return (
    <div
      onClick={onClick}
      className="p-4 border rounded-lg transition-all cursor-pointer"
      style={{
        borderColor: isSelected ? '#1A73E8' : '#E0E0E0',
        backgroundColor: isSelected ? '#F8F9FA' : '#FFFFFF',
      }}
    >
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2">
          {CategoryIcon && (
            <CategoryIcon className="h-4 w-4" style={{ color: '#1A73E8' }} />
          )}
          <h3 className="font-semibold" style={{ color: '#202124' }}>
            {prompt.name}
          </h3>
        </div>
        <div className="flex items-center gap-2">
          {prompt.is_active && (
            <span className="inline-flex h-2 w-2 rounded-full" style={{ backgroundColor: '#34A853' }} title="Active" />
          )}
          {prompt.is_system && (
            <span 
              className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
              style={{ backgroundColor: '#FEF7E0', color: '#9C6C06' }}
            >
              System
            </span>
          )}
        </div>
      </div>
      
      <p className="text-sm mb-3 line-clamp-2" style={{ color: '#5F6368' }}>
        {prompt.description || 'No description'}
      </p>
      
      <div className="flex items-center justify-between gap-2">
        <span 
          className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium"
          style={{ backgroundColor: categoryColor.bg, color: categoryColor.text }}
        >
          {categories.find(c => c.id === prompt.category)?.name || prompt.category}
        </span>
        <span className="text-xs" style={{ color: '#9AA0A6' }}>v{prompt.version}</span>
      </div>
      
      <div 
        className="mt-3 text-xs font-mono p-2 rounded border truncate"
        style={{ backgroundColor: '#F8F9FA', borderColor: '#E0E0E0', color: '#5F6368' }}
      >
        {formatTemplatePreview(prompt.template)}
      </div>
    </div>
  );
};

export default PromptCard;
