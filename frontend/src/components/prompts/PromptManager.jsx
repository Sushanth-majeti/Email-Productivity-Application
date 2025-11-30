import React, { useState, useEffect, useContext } from 'react';
import {
  Plus,
  Save,
  Edit,
  Trash2,
  Copy,
  CheckCircle,
  Filter,
  Zap,
  Brain,
  MessageSquare,
  FileText,
  Settings,
  Play,
  TestTube,
  X
} from 'lucide-react';
import { PromptContext } from '../../context/PromptContext';
import {
  PageHeader,
  Button,
  Badge,
  LoadingSpinner,
  Alert,
  CardContainer,
  TextArea,
  Input
} from '../shared';

const PromptManager = () => {
  const { prompts, createPrompt, updatePrompt, deletePrompt, testPrompt, loading } = useContext(PromptContext);
  const [selectedPrompt, setSelectedPrompt] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [newPrompt, setNewPrompt] = useState({
    name: '',
    description: '',
    template: '',
    category: 'categorization',
    is_active: true
  });
  const [showTestPanel, setShowTestPanel] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [testInput, setTestInput] = useState('');
  const [testOutput, setTestOutput] = useState('');
  const [isTesting, setIsTesting] = useState(false);
  const [error, setError] = useState('');

  const categories = [
    { id: 'categorization', name: 'Categorization', icon: Filter, bg: '#E8F0FE', text: '#1A73E8' },
    { id: 'action_extraction', name: 'Action Extraction', icon: Zap, bg: '#E6F4EA', text: '#137333' },
    { id: 'reply_draft', name: 'Reply Drafting', icon: MessageSquare, bg: '#FCE8E6', text: '#C5221F' },
    { id: 'summary', name: 'Summarization', icon: FileText, bg: '#FEF7E0', text: '#9C6C06' },
    { id: 'analysis', name: 'Analysis', icon: Brain, bg: '#E8F0FE', text: '#1A73E8' }
  ];

  useEffect(() => {
    if (prompts.length > 0 && !selectedPrompt) {
      setSelectedPrompt(prompts[0]);
    }
  }, [prompts, selectedPrompt]);

  const filteredPrompts = prompts.filter(prompt => {
    const matchesSearch = prompt.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         prompt.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         prompt.template.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = filterCategory === 'all' || prompt.category === filterCategory;
    
    return matchesSearch && matchesCategory;
  });

  const handleCreatePrompt = async () => {
    if (!newPrompt.name || !newPrompt.template) {
      setError('Please fill in required fields (Name and Template)');
      return;
    }

    setError('');

    try {
      await createPrompt(newPrompt);
      setNewPrompt({
        name: '',
        description: '',
        template: '',
        category: 'categorization',
        is_active: true
      });
      setShowCreateModal(false);
    } catch (error) {
      console.error('Failed to create prompt:', error);
      setError('Failed to create prompt: ' + (error.message || 'Unknown error'));
    }
  };

  const handleSavePrompt = async () => {
    if (!selectedPrompt) return;

    setError('');

    try {
      await updatePrompt(selectedPrompt.id, selectedPrompt);
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update prompt:', error);
      setError('Failed to update prompt: ' + (error.message || 'Unknown error'));
    }
  };

  const handleDeletePrompt = async (promptId) => {
    if (!window.confirm('Are you sure you want to delete this prompt?')) return;

    setError('');

    try {
      await deletePrompt(promptId);
      if (selectedPrompt?.id === promptId) {
        setSelectedPrompt(filteredPrompts.find(p => p.id !== promptId) || null);
      }
    } catch (error) {
      console.error('Failed to delete prompt:', error);
      setError('Failed to delete prompt: ' + (error.message || 'Unknown error'));
    }
  };

  const handleTestPrompt = async () => {
    if (!selectedPrompt || !testInput) return;

    setIsTesting(true);
    setError('');
    setTestOutput('Testing prompt...');

    try {
      const result = await testPrompt(selectedPrompt.id, testInput);
      setTestOutput(result.output || 'No output generated');
    } catch (error) {
      console.error('Failed to test prompt:', error);
      setError('Failed to test prompt: ' + (error.message || 'Unknown error'));
      setTestOutput('Error: ' + (error.message || 'Failed to test prompt'));
    } finally {
      setIsTesting(false);
    }
  };

  const systemPrompts = prompts.filter(p => p.is_system);
  const userPrompts = prompts.filter(p => !p.is_system);

  return (
    <div className="h-full flex flex-col space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Prompt Brain"
        subtitle="Manage and customize AI prompt templates"
      >
        <Button
          variant="primary"
          size="md"
          icon={Plus}
          onClick={() => setShowCreateModal(true)}
        >
          New Prompt
        </Button>
      </PageHeader>

      {/* Error Alert */}
      {error && (
        <Alert
          type="error"
          title="Error"
          message={error}
          onClose={() => setError('')}
        />
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex gap-6 min-h-0">
        {/* Prompts List */}
        <div className={`${selectedPrompt ? 'lg:w-2/5' : 'w-full'} flex flex-col min-h-0`}>
          {/* Search and Filter */}
          <CardContainer padding="p-4" className="mb-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Search prompts..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg transition-colors"
                  style={{
                    borderColor: '#E0E0E0',
                    backgroundColor: '#FFFFFF',
                    color: '#202124'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#1A73E8';
                    e.target.style.boxShadow = '0 0 0 3px rgba(26, 115, 232, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#E0E0E0';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="px-4 py-2 border rounded-lg transition-colors"
                style={{
                  borderColor: '#E0E0E0',
                  backgroundColor: '#FFFFFF',
                  color: '#202124'
                }}
              >
                <option value="all">All Categories</option>
                {categories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
          </CardContainer>

          {/* Prompts List Container */}
          <CardContainer className="flex-1 overflow-hidden flex flex-col" padding="p-0">
            {loading ? (
              <div className="flex items-center justify-center py-12 flex-1">
                <LoadingSpinner text="Loading prompts..." />
              </div>
            ) : filteredPrompts.length === 0 ? (
              <div className="text-center py-12 text-gray-500 flex-1 flex flex-col items-center justify-center">
                <Brain className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p className="font-medium">No prompts found</p>
                <p className="text-sm">Create your first prompt to get started</p>
              </div>
            ) : (
              <div className="divide-y overflow-y-auto" style={{ borderTopColor: '#E0E0E0', divideColor: '#E0E0E0' }}>
                {/* System Prompts Section */}
                {systemPrompts.length > 0 && (
                  <>
                    <div className="px-4 py-3 border-b sticky top-0" style={{ backgroundColor: '#F8F9FA', borderBottomColor: '#E0E0E0' }}>
                      <h3 className="text-sm font-semibold flex items-center gap-2" style={{ color: '#202124' }}>
                        <Settings className="h-4 w-4" style={{ color: '#9AA0A6' }} />
                        System Prompts
                      </h3>
                    </div>
                    {systemPrompts.map((prompt) => (
                      <div
                        key={prompt.id}
                        onClick={() => {
                          setSelectedPrompt(prompt);
                          setIsEditing(false);
                          setShowTestPanel(false);
                        }}
                        className="p-4 cursor-pointer transition-colors border-l-4"
                        style={{
                          backgroundColor: selectedPrompt?.id === prompt.id ? '#E8F0FE' : '#FFFFFF',
                          borderLeftColor: selectedPrompt?.id === prompt.id ? '#1A73E8' : 'transparent'
                        }}
                        onMouseEnter={(e) => {
                          if (selectedPrompt?.id !== prompt.id) {
                            e.currentTarget.style.backgroundColor = '#F8F9FA';
                          }
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = selectedPrompt?.id === prompt.id ? '#E8F0FE' : '#FFFFFF';
                        }}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-semibold text-sm" style={{ color: '#202124' }}>
                            {prompt.name}
                          </h3>
                          <div className="flex items-center gap-1">
                            {prompt.is_active && (
                              <CheckCircle className="h-4 w-4" style={{ color: '#34A853' }} />
                            )}
                            <Badge variant="warning" className="text-xs">
                              System
                            </Badge>
                          </div>
                        </div>
                        
                        <p className="text-xs mb-2 line-clamp-2" style={{ color: '#5F6368' }}>
                          {prompt.description || 'No description'}
                        </p>
                        
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant="default" className="text-xs">
                            {categories.find(c => c.id === prompt.category)?.name || prompt.category}
                          </Badge>
                          <span className="text-xs" style={{ color: '#9AA0A6' }}>v{prompt.version}</span>
                        </div>
                      </div>
                    ))}
                  </>
                )}

                {/* User Prompts Section */}
                {userPrompts.length > 0 && (
                  <>
                    <div className="px-4 py-3 border-b sticky top-0" style={{ backgroundColor: '#F8F9FA', borderBottomColor: '#E0E0E0', borderTopColor: '#E0E0E0' }}>
                      <h3 className="text-sm font-semibold" style={{ color: '#202124' }}>Your Prompts</h3>
                    </div>
                    {userPrompts.map((prompt) => (
                      <div
                        key={prompt.id}
                        onClick={() => {
                          setSelectedPrompt(prompt);
                          setIsEditing(false);
                          setShowTestPanel(false);
                        }}
                        className="p-4 cursor-pointer transition-colors border-l-4"
                        style={{
                          backgroundColor: selectedPrompt?.id === prompt.id ? '#E8F0FE' : '#FFFFFF',
                          borderLeftColor: selectedPrompt?.id === prompt.id ? '#1A73E8' : 'transparent'
                        }}
                        onMouseEnter={(e) => {
                          if (selectedPrompt?.id !== prompt.id) {
                            e.currentTarget.style.backgroundColor = '#F8F9FA';
                          }
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = selectedPrompt?.id === prompt.id ? '#E8F0FE' : '#FFFFFF';
                        }}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-semibold text-sm" style={{ color: '#202124' }}>
                            {prompt.name}
                          </h3>
                          {prompt.is_active && (
                            <CheckCircle className="h-4 w-4" style={{ color: '#34A853' }} />
                          )}
                        </div>
                        
                        <p className="text-xs mb-2 line-clamp-2" style={{ color: '#5F6368' }}>
                          {prompt.description || 'No description'}
                        </p>
                        
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant="default" className="text-xs">
                            {categories.find(c => c.id === prompt.category)?.name || prompt.category}
                          </Badge>
                          <span className="text-xs" style={{ color: '#9AA0A6' }}>v{prompt.version}</span>
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>
            )}
          </CardContainer>
        </div>

        {/* Prompt Editor Panel */}
        {selectedPrompt && (
          <div className="lg:w-3/5 flex flex-col min-h-0">
            <CardContainer className="flex-1 overflow-hidden flex flex-col" padding="p-0">
              {/* Editor Header */}
              <div className="p-6" style={{ borderBottomColor: '#E0E0E0', borderBottomWidth: '1px' }}>
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    {isEditing ? (
                      <input
                        type="text"
                        value={selectedPrompt.name}
                        onChange={(e) => setSelectedPrompt(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full text-lg font-semibold pb-2"
                        style={{
                          borderBottomColor: '#1A73E8',
                          borderBottomWidth: '2px',
                          color: '#202124',
                          backgroundColor: 'transparent',
                          outline: 'none'
                        }}
                        placeholder="Prompt name..."
                      />
                    ) : (
                      <h2 className="text-lg font-semibold" style={{ color: '#202124' }}>
                        {selectedPrompt.name}
                      </h2>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant={showTestPanel ? 'primary' : 'secondary'}
                      size="sm"
                      icon={TestTube}
                      onClick={() => setShowTestPanel(!showTestPanel)}
                    >
                      Test
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={Copy}
                      onClick={() => {
                        navigator.clipboard.writeText(selectedPrompt.template);
                        alert('Prompt copied to clipboard!');
                      }}
                    />
                    {!selectedPrompt.is_system && (
                      <Button
                        variant="danger"
                        size="sm"
                        icon={Trash2}
                        onClick={() => handleDeletePrompt(selectedPrompt.id)}
                        disabled={loading}
                      />
                    )}
                  </div>
                </div>

                {/* Metadata */}
                <div className="flex flex-wrap gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <span style={{ color: '#5F6368' }}>Category:</span>
                    {isEditing ? (
                      <select
                        value={selectedPrompt.category}
                        onChange={(e) => setSelectedPrompt(prev => ({ ...prev, category: e.target.value }))}
                        className="border rounded px-2 py-1 text-sm"
                        style={{ borderColor: '#E0E0E0', backgroundColor: '#FFFFFF', color: '#202124' }}
                      >
                        {categories.map(category => (
                          <option key={category.id} value={category.id}>
                            {category.name}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <Badge variant="default">
                        {categories.find(c => c.id === selectedPrompt.category)?.name || selectedPrompt.category}
                      </Badge>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <span style={{ color: '#5F6368' }}>Status:</span>
                    {isEditing ? (
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedPrompt.is_active}
                          onChange={(e) => setSelectedPrompt(prev => ({ ...prev, is_active: e.target.checked }))}
                          className="rounded"
                          style={{ borderColor: '#E0E0E0', accentColor: '#1A73E8' }}
                        />
                        <span className="text-sm" style={{ color: '#202124' }}>Active</span>
                      </label>
                    ) : (
                      <span className="text-sm font-medium" style={{ color: selectedPrompt.is_active ? '#34A853' : '#9AA0A6' }}>
                        {selectedPrompt.is_active ? '● Active' : '○ Inactive'}
                      </span>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <span style={{ color: '#5F6368' }}>Version:</span>
                    <span className="font-medium" style={{ color: '#202124' }}>v{selectedPrompt.version}</span>
                  </div>
                </div>
              </div>

              {/* Editor Content */}
              <div className="flex-1 overflow-y-auto flex flex-col min-h-0">
                {isEditing ? (
                  <>
                    <div className="p-6" style={{ borderBottomColor: '#E0E0E0', borderBottomWidth: '1px' }}>
                      <TextArea
                        label="Description"
                        placeholder="Describe what this prompt does..."
                        value={selectedPrompt.description}
                        onChange={(e) => setSelectedPrompt(prev => ({ ...prev, description: e.target.value }))}
                        rows={3}
                      />
                    </div>
                    
                    <div className="flex-1 p-6 flex flex-col min-h-0">
                      <label className="block text-sm font-semibold mb-3" style={{ color: '#202124' }}>
                        Prompt Template <span style={{ color: '#EA4335' }}>*</span>
                      </label>
                      <textarea
                        value={selectedPrompt.template}
                        onChange={(e) => setSelectedPrompt(prev => ({ ...prev, template: e.target.value }))}
                        placeholder="Enter your prompt template here..."
                        className="flex-1 w-full p-4 rounded-lg font-mono text-sm resize-none transition-colors border"
                        style={{
                          borderColor: '#E0E0E0',
                          backgroundColor: '#FFFFFF',
                          color: '#202124'
                        }}
                        onFocus={(e) => {
                          e.target.style.borderColor = '#1A73E8';
                          e.target.style.boxShadow = '0 0 0 3px rgba(26, 115, 232, 0.1)';
                        }}
                        onBlur={(e) => {
                          e.target.style.borderColor = '#E0E0E0';
                          e.target.style.boxShadow = 'none';
                        }}
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="p-6" style={{ borderBottomColor: '#E0E0E0', borderBottomWidth: '1px' }}>
                      <h3 className="text-sm font-semibold mb-2" style={{ color: '#202124' }}>Description</h3>
                      <p className="text-sm" style={{ color: selectedPrompt.description ? '#202124' : '#9AA0A6' }}>
                        {selectedPrompt.description || 'No description provided.'}
                      </p>
                    </div>
                    
                    <div className="flex-1 p-6 overflow-y-auto">
                      <div className="flex items-center gap-2 mb-3">
                        <h3 className="text-sm font-semibold" style={{ color: '#202124' }}>Template</h3>
                        <div className="flex-1" style={{ height: '1px', backgroundColor: '#E0E0E0' }}></div>
                      </div>
                      <pre className="p-4 rounded-lg border font-mono text-sm whitespace-pre-wrap overflow-x-auto" style={{ borderColor: '#E0E0E0', backgroundColor: '#F8F9FA', color: '#202124' }}>
                        {selectedPrompt.template}
                      </pre>
                    </div>
                  </>
                )}

                {/* Test Panel */}
                {showTestPanel && (
                  <div className="p-6" style={{ borderTopColor: '#E0E0E0', borderTopWidth: '1px', backgroundColor: '#F8F9FA' }}>
                    <h3 className="text-sm font-semibold mb-4" style={{ color: '#202124' }}>Test Prompt</h3>
                    <div className="space-y-4">
                      <TextArea
                        label="Test Input"
                        placeholder="Enter test email content..."
                        value={testInput}
                        onChange={(e) => setTestInput(e.target.value)}
                        rows={3}
                      />
                      
                      <div>
                        <label className="block text-sm font-medium mb-2" style={{ color: '#202124' }}>Output</label>
                        <div className="p-4 rounded-lg border min-h-[120px] font-mono text-sm" style={{ borderColor: '#E0E0E0', backgroundColor: '#FFFFFF', color: '#202124' }}>
                          {isTesting ? (
                            <LoadingSpinner text="Running test..." size="sm" />
                          ) : (
                            <pre className="whitespace-pre-wrap">
                              {testOutput || 'Run test to see output...'}
                            </pre>
                          )}
                        </div>
                      </div>
                      
                      <Button
                        variant="success"
                        size="md"
                        icon={Play}
                        onClick={handleTestPrompt}
                        disabled={!testInput || isTesting}
                        className="w-full"
                      >
                        Run Test
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer Actions */}
              <div className="p-4" style={{ borderTopColor: '#E0E0E0', borderTopWidth: '1px', backgroundColor: '#F8F9FA' }}>
                <div className="flex justify-between items-center gap-2">
                  <div>
                    {selectedPrompt.is_system && (
                      <span className="text-xs flex items-center gap-1" style={{ color: '#5F6368' }}>
                        <Settings className="h-3 w-3" />
                        System Prompt
                      </span>
                    )}
                  </div>
                  
                  <div className="flex gap-2">
                    {isEditing ? (
                      <>
                        <Button
                          variant="secondary"
                          size="md"
                          onClick={() => setIsEditing(false)}
                          disabled={loading}
                        >
                          Cancel
                        </Button>
                        <Button
                          variant="primary"
                          size="md"
                          icon={Save}
                          onClick={handleSavePrompt}
                          disabled={loading}
                        >
                          Save Prompt
                        </Button>
                      </>
                    ) : (
                      !selectedPrompt.is_system && (
                        <Button
                          variant="primary"
                          size="md"
                          icon={Edit}
                          onClick={() => setIsEditing(true)}
                        >
                          Edit Prompt
                        </Button>
                      )
                    )}
                  </div>
                </div>
              </div>
            </CardContainer>
          </div>
        )}
      </div>

      {/* Create Prompt Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <CardContainer className="w-full max-w-2xl max-h-[90vh] overflow-y-auto" padding="p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-gray-900">Create New Prompt</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1 hover:bg-gray-100 rounded transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="space-y-4 mb-6">
              <Input
                label="Name *"
                placeholder="Enter prompt name..."
                value={newPrompt.name}
                onChange={(e) => setNewPrompt(prev => ({ ...prev, name: e.target.value }))}
              />
              
              <TextArea
                label="Description"
                placeholder="Describe what this prompt does..."
                value={newPrompt.description}
                onChange={(e) => setNewPrompt(prev => ({ ...prev, description: e.target.value }))}
                rows={3}
              />
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category *
                </label>
                <select
                  value={newPrompt.category}
                  onChange={(e) => setNewPrompt(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                >
                  {categories.map(category => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <TextArea
                label="Template *"
                placeholder="Enter your prompt template..."
                value={newPrompt.template}
                onChange={(e) => setNewPrompt(prev => ({ ...prev, template: e.target.value }))}
                rows={8}
              />
            </div>
            
            <div className="flex justify-end gap-2">
              <Button
                variant="secondary"
                size="md"
                onClick={() => setShowCreateModal(false)}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="md"
                onClick={handleCreatePrompt}
                disabled={!newPrompt.name || !newPrompt.template || loading}
                icon={loading ? undefined : Plus}
              >
                {loading ? 'Creating...' : 'Create Prompt'}
              </Button>
            </div>
          </CardContainer>
        </div>
      )}
    </div>
  );
};

export default PromptManager;
