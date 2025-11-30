import React, { useState, useEffect, useContext } from 'react';
import { Plus, Save, Edit, Trash2, Send, Copy, Eye, EyeOff, Clock, User, Mail, FileText } from 'lucide-react';
import { EmailContext } from '../../context/EmailContext';
import { draftApi } from '../../services/api';
import { PageHeader, Button, Badge, LoadingSpinner, CardContainer, TextArea, StatsCard, Alert } from '../shared';

const DraftManager = () => {
  const { emails } = useContext(EmailContext);
  const [drafts, setDrafts] = useState([]);
  const [selectedDraft, setSelectedDraft] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showPreview, setShowPreview] = useState(true);
  const [isSendingDraft, setIsSendingDraft] = useState(false);
  const [sendError, setSendError] = useState(null);
  const [sendSuccess, setSendSuccess] = useState(null);

  const mockDrafts = [
    {
      id: 'draft-1',
      subject: 'Re: Q4 Project Review Meeting',
      body: `Dear Sarah,\n\nThank you for scheduling the Q4 project review meeting. I have reviewed the attached project report and would like to discuss the following points:\n\n1. The budget utilization seems to be on track, but I have some questions about the Q1 resource allocation.\n2. I've identified potential risks in the current timeline that we should address.\n\nI'm available on Tuesday at 2:00 PM or Wednesday morning. Please let me know what works best for your schedule.\n\nBest regards,\n[Your Name]`,
      recipient: 'project.manager@company.com',
      status: 'draft',
      tone: 'professional',
      metadata: { ai_generated: true, word_count: 98 },
      created_at: '2024-01-08T14:30:00Z',
      updated_at: '2024-01-08T14:30:00Z'
    },
    {
      id: 'draft-2',
      subject: 'Follow-up: Benefits Enrollment',
      body: `Hello HR Team,\n\nI wanted to follow up on the benefits enrollment deadline. I've completed my selections but have a question about dependent coverage.\n\nCould you please clarify if part-time dependents are eligible for coverage under the new plan?\n\nThank you for your assistance.\n\nBest regards,\n[Your Name]`,
      recipient: 'hr@company.com',
      status: 'ready',
      tone: 'formal',
      metadata: { ai_generated: true, word_count: 65 },
      created_at: '2024-01-08T15:45:00Z',
      updated_at: '2024-01-08T16:20:00Z'
    },
    {
      id: 'draft-3',
      subject: 'Lunch Meeting Confirmation',
      body: `Hey Mike!\n\nThe new Italian place sounds great! I'd love to discuss the marketing campaign and share some ideas I've been working on.\n\n12:30 PM tomorrow works perfectly for me. Looking forward to it!\n\nCheers,\n[Your Name]`,
      recipient: 'colleague@company.com',
      status: 'draft',
      tone: 'casual',
      metadata: { ai_generated: true, word_count: 45 },
      created_at: '2024-01-08T16:15:00Z',
      updated_at: '2024-01-08T16:15:00Z'
    }
  ];

  useEffect(() => {
    setDrafts(mockDrafts);
    if (mockDrafts.length > 0 && !selectedDraft) {
      setSelectedDraft(mockDrafts[0]);
    }
  }, []);

  const filteredDrafts = drafts.filter(draft => {
    const matchesSearch = draft.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         draft.recipient.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         draft.body.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || draft.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleCreateDraft = () => {
    const newDraft = {
      id: `draft-${Date.now()}`,
      subject: '',
      body: '',
      recipient: '',
      status: 'draft',
      tone: 'professional',
      metadata: { ai_generated: false, word_count: 0 },
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    setDrafts(prev => [newDraft, ...prev]);
    setSelectedDraft(newDraft);
    setIsEditing(true);
  };

  const handleSaveDraft = () => {
    if (!selectedDraft) return;
    setDrafts(prev => prev.map(draft => draft.id === selectedDraft.id ? { ...selectedDraft, updated_at: new Date().toISOString() } : draft));
    setIsEditing(false);
  };

  const handleDeleteDraft = (draftId) => {
    setDrafts(prev => prev.filter(draft => draft.id !== draftId));
    if (selectedDraft?.id === draftId) {
      setSelectedDraft(filteredDrafts.find(draft => draft.id !== draftId) || null);
    }
  };

  const handleInputChange = (field, value) => {
    if (!selectedDraft) return;
    setSelectedDraft(prev => ({
      ...prev,
      [field]: value,
      metadata: {
        ...prev.metadata,
        word_count: field === 'body' ? value.split(/\s+/).filter(word => word.length > 0).length : prev.metadata.word_count
      }
    }));
  };

  const getStatusColor = (status) => ({
    'draft': 'warning',
    'ready': 'success',
    'sent': 'primary',
  }[status] || 'default');

  const formatDate = (dateString) => new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const handleSendDraft = async () => {
    if (!selectedDraft) {
      setSendError('No draft selected');
      return;
    }

    // Validate required fields
    if (!selectedDraft.recipient || !selectedDraft.subject || !selectedDraft.body) {
      setSendError('Please fill in all required fields: recipient, subject, and body');
      return;
    }

    setIsSendingDraft(true);
    setSendError(null);
    setSendSuccess(null);

    try {
      console.log('📧 [Draft] Attempting to send draft:', selectedDraft.id);
      
      // Call API to send draft
      await draftApi.sendDraft(selectedDraft.id, {
        subject: selectedDraft.subject,
        body: selectedDraft.body,
        recipient: selectedDraft.recipient,
        tone: selectedDraft.tone,
      });

      console.log('✅ [Draft] Draft sent successfully:', selectedDraft.id);

      // Update local state: mark draft as sent
      setDrafts(prev => prev.map(d => 
        d.id === selectedDraft.id 
          ? { ...d, status: 'sent', updated_at: new Date().toISOString() }
          : d
      ));

      setSelectedDraft(prev => prev ? { ...prev, status: 'sent', updated_at: new Date().toISOString() } : null);
      setSendSuccess(`Draft "${selectedDraft.subject}" sent successfully!`);

      // Auto-clear success message after 3 seconds
      setTimeout(() => setSendSuccess(null), 3000);
    } catch (error) {
      console.error('❌ [Draft] Failed to send draft:', error);
      const errorMessage = error.response?.data?.detail || error.message || 'Failed to send draft. Please try again.';
      setSendError(errorMessage);
    } finally {
      setIsSendingDraft(false);
    }
  };

  return (
    <div className="h-full flex flex-col space-y-6">
      {/* Header */}
      <PageHeader
        title="Email Drafts"
        subtitle="Create, edit, and manage your email drafts"
      >
        <Button variant="primary" size="md" icon={Plus} onClick={handleCreateDraft}>
          New Draft
        </Button>
      </PageHeader>

      {/* Alerts */}
      {sendError && (
        <Alert 
          variant="error" 
          title="Send Failed" 
          message={sendError}
          onClose={() => setSendError(null)}
        />
      )}
      {sendSuccess && (
        <Alert 
          variant="success" 
          title="Success" 
          message={sendSuccess}
          onClose={() => setSendSuccess(null)}
        />
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatsCard value={drafts.length} label="Total Drafts" />
        <StatsCard value={drafts.filter(d => d.status === 'draft').length} label="In Progress" />
        <StatsCard value={drafts.filter(d => d.status === 'ready').length} label="Ready to Send" />
        <StatsCard value={drafts.filter(d => d.metadata?.ai_generated).length} label="AI Generated" />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex gap-6 min-h-0">
        {/* Drafts List */}
        <div className={`${selectedDraft ? 'lg:w-2/5' : 'w-full'} flex flex-col min-h-0`}>
          <CardContainer padding="p-4" className="mb-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <input type="text" placeholder="Search drafts..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1 px-4 py-2 border rounded-lg focus:outline-none"
                style={{ borderColor: '#E0E0E0', color: '#202124' }}
                onFocus={(e) => {
                  e.target.style.boxShadow = '0 0 0 3px rgba(26, 115, 232, 0.1)';
                  e.target.style.borderColor = '#1A73E8';
                }}
                onBlur={(e) => {
                  e.target.style.boxShadow = 'none';
                  e.target.style.borderColor = '#E0E0E0';
                }}
              />
              <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2 border rounded-lg focus:outline-none bg-white"
                style={{ borderColor: '#E0E0E0', color: '#202124' }}
                onFocus={(e) => {
                  e.target.style.boxShadow = '0 0 0 3px rgba(26, 115, 232, 0.1)';
                  e.target.style.borderColor = '#1A73E8';
                }}
                onBlur={(e) => {
                  e.target.style.boxShadow = 'none';
                  e.target.style.borderColor = '#E0E0E0';
                }}
              >
                <option value="all">All Status</option>
                <option value="draft">Draft</option>
                <option value="ready">Ready</option>
                <option value="sent">Sent</option>
              </select>
            </div>
          </CardContainer>

          <CardContainer className="flex-1 overflow-hidden flex flex-col" padding="p-0">
            {filteredDrafts.length === 0 ? (
              <div className="text-center py-12 flex-1 flex flex-col items-center justify-center" style={{ color: '#5F6368' }}>
                <FileText className="h-12 w-12 mx-auto mb-4" style={{ color: '#9AA0A6' }} />
                <p className="font-medium">No drafts found</p>
                <p className="text-sm">Create your first draft to get started</p>
              </div>
            ) : (
              <div className="overflow-y-auto" style={{ borderTopColor: '#E0E0E0' }}>
                {filteredDrafts.map((draft) => (
                  <div key={draft.id} onClick={() => { setSelectedDraft(draft); setIsEditing(false); }}
                    className="p-4 cursor-pointer transition-colors"
                    style={{
                      backgroundColor: selectedDraft?.id === draft.id ? '#F1F3F4' : '#FFFFFF',
                      borderLeftColor: selectedDraft?.id === draft.id ? '#1A73E8' : 'transparent',
                      borderLeftWidth: selectedDraft?.id === draft.id ? '4px' : '0px',
                      borderBottomColor: '#E0E0E0',
                      borderBottomWidth: '1px',
                    }}>
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold truncate text-sm" style={{ color: '#202124' }}>{draft.subject || 'Untitled Draft'}</h3>
                      <Badge variant={getStatusColor(draft.status)} className="text-xs">{draft.status}</Badge>
                    </div>
                    <div className="flex items-center text-sm mb-2" style={{ color: '#5F6368' }}>
                      <User className="h-3 w-3 mr-1" />
                      <span className="truncate text-xs">{draft.recipient || 'No recipient'}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs" style={{ color: '#9AA0A6' }}>
                      <span>{formatDate(draft.updated_at)}</span>
                      {draft.metadata?.ai_generated && <Badge variant="primary" className="text-xs">AI</Badge>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContainer>
        </div>

        {/* Draft Editor */}
        {selectedDraft && (
          <div className="lg:w-3/5 flex flex-col min-h-0">
            <CardContainer className="flex-1 overflow-hidden flex flex-col" padding="p-0">
              {/* Header */}
              <div className="border-b p-6" style={{ borderColor: '#E0E0E0' }}>
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    {isEditing ? (
                      <input type="text" value={selectedDraft.subject} onChange={(e) => handleInputChange('subject', e.target.value)}
                        placeholder="Email subject..." className="w-full text-lg font-semibold focus:outline-none pb-2"
                        style={{ borderBottomColor: '#1A73E8', borderBottomWidth: '2px', color: '#202124' }}
                      />
                    ) : (
                      <h2 className="text-lg font-semibold" style={{ color: '#202124' }}>{selectedDraft.subject || 'Untitled Draft'}</h2>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" icon={showPreview ? EyeOff : Eye}
                      onClick={() => setShowPreview(!showPreview)} />
                    <Button variant="ghost" size="sm" icon={Copy} />
                    <Button variant="danger" size="sm" icon={Trash2} onClick={() => handleDeleteDraft(selectedDraft.id)} />
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4" style={{ color: '#9AA0A6' }} />
                    <span style={{ color: '#5F6368' }}>To:</span>
                    {isEditing ? (
                      <input type="text" value={selectedDraft.recipient} onChange={(e) => handleInputChange('recipient', e.target.value)}
                        placeholder="recipient@example.com" className="flex-1 min-w-0 focus:outline-none"
                        style={{ borderBottomColor: '#E0E0E0', borderBottomWidth: '1px', color: '#202124' }}
                        onFocus={(e) => e.target.style.borderBottomColor = '#1A73E8'}
                        onBlur={(e) => e.target.style.borderBottomColor = '#E0E0E0'}
                      />
                    ) : (
                      <span style={{ color: '#202124' }}>{selectedDraft.recipient || 'No recipient'}</span>
                    )}
                  </div>
                  <div><span style={{ color: '#5F6368' }}>Tone:</span> <Badge variant="default">{selectedDraft.tone}</Badge></div>
                  <div><span style={{ color: '#5F6368' }}>Words:</span> <span className="font-medium" style={{ color: '#202124' }}>{selectedDraft.metadata?.word_count || 0}</span></div>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 flex flex-col min-h-0">
                {isEditing ? (
                  <textarea value={selectedDraft.body} onChange={(e) => handleInputChange('body', e.target.value)}
                    placeholder="Write your email here..." className="flex-1 p-6 resize-none border-none focus:outline-none focus:ring-0 font-sans"
                    style={{ color: '#202124' }}
                  />
                ) : (
                  <div className="flex-1 p-6 overflow-y-auto">
                    {selectedDraft.body ? (
                      <pre className="whitespace-pre-wrap font-sans text-sm" style={{ color: '#202124' }}>{selectedDraft.body}</pre>
                    ) : (
                      <p className="italic" style={{ color: '#9AA0A6' }}>No content yet. Start editing to add your email content.</p>
                    )}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="border-t p-4" style={{ borderColor: '#E0E0E0', backgroundColor: '#F8F9FA' }}>
                <div className="flex justify-between items-center gap-4">
                  <div className="flex items-center gap-2 text-sm" style={{ color: '#5F6368' }}>
                    <Clock className="h-4 w-4" />
                    Updated: {formatDate(selectedDraft.updated_at)}
                  </div>
                  <div className="flex gap-2">
                    {isEditing ? (
                      <>
                        <Button variant="secondary" size="md" onClick={() => setIsEditing(false)}>Cancel</Button>
                        <Button variant="primary" size="md" icon={Save} onClick={handleSaveDraft}>Save</Button>
                      </>
                    ) : (
                      <>
                        <Button variant="secondary" size="md" icon={Edit} onClick={() => setIsEditing(true)}>Edit</Button>
                        <Button 
                          variant="success" 
                          size="md" 
                          icon={isSendingDraft ? undefined : Send}
                          onClick={handleSendDraft}
                          disabled={isSendingDraft}
                        >
                          {isSendingDraft ? (
                            <>
                              <LoadingSpinner size="sm" className="inline-block mr-2" />
                              Sending...
                            </>
                          ) : (
                            'Send'
                          )}
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </CardContainer>
          </div>
        )}
      </div>
    </div>
  );
};

export default DraftManager;
