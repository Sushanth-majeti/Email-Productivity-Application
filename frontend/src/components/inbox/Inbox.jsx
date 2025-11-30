import React, { useState, useEffect, useContext } from 'react';
import { 
  RefreshCw, 
  Mail, 
  Star, 
  Archive, 
  Clock, 
  AlertCircle,
  CheckCircle, 
  MessageSquare, 
  Eye,
  Play,
  Loader
} from 'lucide-react';
import { EmailContext } from '../../context/EmailContext';
import { emailApi, agentApi } from '../../services/api';
import { PageHeader, Button, SearchAndFilter, Badge, LoadingSpinner, Alert, CardContainer, Section } from '../../components/shared';

const Inbox = () => {
  const { 
    emails, 
    loadEmails, 
    loading, 
    selectedEmail, 
    setSelectedEmail, 
    loadMockEmails,
    setEmails 
  } = useContext(EmailContext);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  
  const [processing, setProcessing] = useState(false);
  const [agentResult, setAgentResult] = useState(null);
  const [agentError, setAgentError] = useState(null);

  useEffect(() => {
    loadMockEmails();
  }, []);

  // Archive/Unarchive email function
  const archiveEmail = async (emailId) => {
    if (!emailId) return;
    
    try {
      console.log('📦 [Inbox] Toggling archive for email:', emailId);
      
      // Update local state first for immediate UI feedback
      setEmails(prev => prev.map(email => 
        email.id === emailId 
          ? { ...email, is_archived: !email.is_archived }
          : email
      ));
      
      if (selectedEmail && selectedEmail.id === emailId) {
        setSelectedEmail(prev => ({ 
          ...prev, 
          is_archived: !prev.is_archived 
        }));
      }
      
      console.log('✅ [Inbox] Email archive toggled successfully');
      
    } catch (err) {
      console.error('❌ [Inbox] Failed to toggle archive:', err);
    }
  };

  // Star/Unstar email function
  const toggleStarEmail = async (emailId) => {
    if (!emailId) return;
    
    try {
      console.log('⭐ [Inbox] Toggling star for email:', emailId);
      
      // Update local state first for immediate UI feedback
      setEmails(prev => prev.map(email => 
        email.id === emailId 
          ? { ...email, is_starred: !email.is_starred }
          : email
      ));
      
      if (selectedEmail && selectedEmail.id === emailId) {
        setSelectedEmail(prev => ({ 
          ...prev, 
          is_starred: !prev.is_starred 
        }));
      }
      
      console.log('✅ [Inbox] Email star toggled successfully');
      
    } catch (err) {
      console.error('❌ [Inbox] Failed to toggle star:', err);
    }
  };

  const generateReply = async () => {
    if (!selectedEmail || !selectedEmail.id) {
      console.error('❌ [Inbox] No email selected or email ID missing');
      setAgentError('Please select an email first');
      return;
    }
    
    setProcessing(true);
    setAgentResult(null);
    setAgentError(null);
    
    console.log('🔄 [Inbox] Generating reply for email:', {
      id: selectedEmail.id,
      subject: selectedEmail.subject,
      sender: selectedEmail.sender
    });
    
    try {
      console.log('🔍 [Inbox] Testing backend connection...');
      const healthCheck = await fetch('https://sunny-recreation-production.up.railway.app/health');
      console.log('✅ [Inbox] Backend health check:', healthCheck.status);
      
      if (!healthCheck.ok) {
        throw new Error(`Backend health check failed: ${healthCheck.status}`);
      }

      console.log('🚀 [Inbox] Calling generate-reply endpoint with ID:', selectedEmail.id);
      
      // Use the actual database ID (UUID) for the backend call
      const response = await emailApi.generateReply(selectedEmail.id);
      console.log('✅ [Inbox] Generate-reply response:', response.data);
      
      if (response.data && response.data.reply) {
        setAgentResult(response.data.reply);
        return;
      }

      // Fallback to agent process if generate-reply doesn't return expected format
      console.log('🔄 [Inbox] Trying agent process endpoint...');
      const requestData = {
        email_id: selectedEmail.id, // Using real database ID
        prompt_type: 'reply_draft',
        email_content: selectedEmail.body,
        email_subject: selectedEmail.subject,
        sender: selectedEmail.sender
      };
      
      const agentResponse = await agentApi.processEmail(requestData);
      console.log('✅ [Inbox] Agent process response:', agentResponse.data);
      
      if (agentResponse.data) {
        if (agentResponse.data.result) {
          setAgentResult(agentResponse.data.result);
        } else if (agentResponse.data.reply) {
          setAgentResult(agentResponse.data.reply);
        } else if (agentResponse.data.message) {
          setAgentResult(agentResponse.data.message);
        } else {
          setAgentResult(JSON.stringify(agentResponse.data, null, 2));
          setAgentError('Unexpected response format - showing raw data');
        }
      } else {
        throw new Error('Empty response from server');
      }
      
    } catch (err) {
      console.error('❌ [Inbox] Detailed error:', {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status,
        statusText: err.response?.statusText
      });
      
      const errorDetails = err.response?.data?.detail || err.message;
      const statusCode = err.response?.status;
      
      let errorMessage = `Backend Error: ${statusCode ? `Status ${statusCode}` : 'No response'}`;
      if (errorDetails) {
        errorMessage += ` - ${errorDetails}`;
      }
      
      setAgentError(errorMessage);
      
      const mockReply = `Dear ${selectedEmail.sender.split('@')[0]},\n\nThank you for your email regarding "${selectedEmail.subject}".\n\nI have received your message and will review it carefully. Please expect a response within 24-48 hours.\n\nIf this matter requires immediate attention, please don't hesitate to contact me directly.\n\nBest regards,\nUser\n\n---\n[This is a demo reply - Backend connection needs configuration]`;
      setAgentResult(mockReply);
    } finally {
      setProcessing(false);
    }
  };

  const categories = ['all', 'Important', 'Newsletter', 'Spam', 'To-Do'];
  
  const filteredEmails = emails.filter(email => {
    const matchesSearch = email.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         email.sender.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         email.body.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = filterCategory === 'all' || email.category === filterCategory;
    
    return matchesSearch && matchesCategory;
  });

  const sortedEmails = [...filteredEmails].sort((a, b) => {
    if (sortBy === 'newest') {
      return new Date(b.timestamp) - new Date(a.timestamp);
    } else if (sortBy === 'oldest') {
      return new Date(a.timestamp) - new Date(b.timestamp);
    } else if (sortBy === 'sender') {
      return a.sender.localeCompare(b.sender);
    }
    return 0;
  });

  const getCategoryStats = () => {
    const stats = {
      all: emails.length,
      Important: emails.filter(e => e.category === 'Important').length,
      Newsletter: emails.filter(e => e.category === 'Newsletter').length,
      Spam: emails.filter(e => e.category === 'Spam').length,
      'To-Do': emails.filter(e => e.category === 'To-Do').length,
    };
    return stats;
  };

  const categoryStats = getCategoryStats();

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="h-full flex flex-col space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Inbox"
        subtitle="Manage and process your emails with AI"
      >
        <Button
          variant="secondary"
          size="md"
          onClick={loadMockEmails}
        >
          Load Mock Inbox
        </Button>
        <Button
          variant="secondary"
          size="md"
          onClick={loadEmails}
          disabled={loading}
          icon={RefreshCw}
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </Button>
      </PageHeader>

      {/* Category Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {categories.map(category => (
          <button
            key={category}
            onClick={() => setFilterCategory(category)}
            className="flex items-center px-4 py-2 rounded-lg border whitespace-nowrap transition-colors"
            style={{
              backgroundColor: filterCategory === category ? '#E8F0FE' : '#FFFFFF',
              borderColor: filterCategory === category ? '#1A73E8' : '#E0E0E0',
              color: filterCategory === category ? '#1A73E8' : '#5F6368',
            }}
          >
            <span className="font-medium capitalize">{category}</span>
            <Badge variant="default" className="ml-2 !px-2 !py-0.5">
              {categoryStats[category]}
            </Badge>
          </button>
        ))}
      </div>

      {/* Search and Sort Controls */}
      <CardContainer padding="p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <SearchAndFilter 
              searchValue={searchTerm}
              onSearchChange={setSearchTerm}
              placeholder="Search emails by subject, sender, or content..."
              filterValue={sortBy}
              onFilterChange={setSortBy}
              filterOptions={[
                { value: 'newest', label: 'Newest First' },
                { value: 'oldest', label: 'Oldest First' },
                { value: 'sender', label: 'By Sender' }
              ]}
              filterLabel="Sort"
            />
          </div>
        </div>
      </CardContainer>

      {/* Main Content Area */}
      <div className="flex-1 flex gap-6 min-h-0">
        {/* Email List */}
        <div className={`${selectedEmail ? 'w-1/2' : 'w-full'} flex flex-col min-h-0`}>
          <CardContainer className="flex-1 overflow-hidden flex flex-col" padding="p-0">
            {loading ? (
              <div className="flex items-center justify-center py-12 flex-1">
                <LoadingSpinner text="Loading emails..." />
              </div>
            ) : sortedEmails.length === 0 ? (
              <div className="text-center py-12 text-gray-500 flex-1 flex flex-col items-center justify-center">
                <Mail className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p className="font-medium">No emails found</p>
                <p className="text-sm">Load mock data to get started</p>
              </div>
            ) : (
              <div className="divide-y overflow-y-auto" style={{ borderColor: '#E0E0E0' }}>
                {sortedEmails.map((email) => (
                  <div
                    key={email.id}
                    onClick={() => {
                      setSelectedEmail(email);
                      setAgentResult(null);
                      setAgentError(null);
                    }}
                    className="p-4 cursor-pointer transition-colors"
                    style={{
                      backgroundColor: selectedEmail?.id === email.id ? '#F1F3F4' : '#FFFFFF',
                      borderLeftColor: selectedEmail?.id === email.id ? '#1A73E8' : 'transparent',
                      borderLeftWidth: selectedEmail?.id === email.id ? '4px' : '0px',
                    }}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2 flex-1">
                        {email.is_starred && (
                          <span style={{ color: '#FBBC05' }}>★</span>
                        )}
                        <h3 className="font-semibold truncate text-sm" style={{ color: '#202124' }}>
                          {email.subject}
                        </h3>
                      </div>
                      <Badge variant={
                        email.category === 'Important' ? 'important' :
                        email.category === 'To-Do' ? 'todo' :
                        email.category === 'Newsletter' ? 'newsletter' :
                        'default'
                      } className="ml-2">
                        {email.category}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center text-sm mb-2" style={{ color: '#5F6368' }}>
                      <span className="truncate">{email.sender}</span>
                    </div>
                    
                    <p className="text-sm line-clamp-2 mb-2" style={{ color: '#5F6368' }}>
                      {email.body}
                    </p>
                    
                    <div className="flex items-center justify-between text-xs" style={{ color: '#9AA0A6' }}>
                      <span>{formatDate(email.timestamp)}</span>
                      {email.action_items && email.action_items.length > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <MessageSquare className="h-3 w-3" />
                          {email.action_items.length} action(s)
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContainer>
        </div>

        {/* Email Detail Panel */}
        {selectedEmail && (
          <div className="w-1/2 flex flex-col min-h-0">
            <CardContainer className="flex-1 overflow-hidden flex flex-col" padding="p-0">
              {/* Header */}
              <div className="border-b p-6" style={{ borderColor: '#E0E0E0' }}>
                <div className="flex justify-between items-start mb-4">
                  <h2 className="text-xl font-bold" style={{ color: '#202124' }}>
                    {selectedEmail.subject}
                  </h2>
                  <Badge variant={
                    selectedEmail.category === 'Important' ? 'important' :
                    selectedEmail.category === 'To-Do' ? 'todo' :
                    selectedEmail.category === 'Newsletter' ? 'newsletter' :
                    'default'
                  }>
                    {selectedEmail.category}
                  </Badge>
                </div>
                
                <div className="flex items-center justify-between text-sm" style={{ color: '#5F6368' }}>
                  <div>
                    <span className="font-medium">From: </span>
                    {selectedEmail.sender}
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {formatDate(selectedEmail.timestamp)}
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 p-6 overflow-y-auto">
                <pre className="whitespace-pre-wrap font-sans mb-6" style={{ color: '#202124' }}>
                  {selectedEmail.body}
                </pre>

                {/* Action Items */}
                {selectedEmail.action_items && selectedEmail.action_items.length > 0 && (
                  <Section title="Action Items" className="mb-6">
                    <div className="space-y-3">
                      {selectedEmail.action_items.map((item, index) => (
                        <div key={index} className="flex items-start justify-between p-3 rounded-lg border" style={{ backgroundColor: '#F8F9FA', borderColor: '#E0E0E0' }}>
                          <div>
                            <span className="font-medium" style={{ color: '#202124' }}>{item.task}</span>
                            {item.deadline && (
                              <p className="text-sm mt-1" style={{ color: '#5F6368' }}>
                                Due: {new Date(item.deadline).toLocaleDateString()}
                              </p>
                            )}
                          </div>
                          <Badge variant={
                            item.priority === 'high' ? 'danger' :
                            item.priority === 'medium' ? 'warning' :
                            'success'
                          } className="ml-2">
                            {item.priority || 'medium'}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </Section>
                )}

                {/* AI Summary */}
                {selectedEmail.summary && (
                  <Section title="AI Summary" className="mb-6">
                    <p style={{ color: '#202124' }}>{selectedEmail.summary}</p>
                  </Section>
                )}

                {/* Agent Result */}
                {agentResult && (
                  <Alert 
                    type="success"
                    title="AI Reply Draft"
                    message={
                      <pre className="whitespace-pre-wrap font-mono text-sm mt-2">
                        {agentResult}
                      </pre>
                    }
                  />
                )}

                {/* Error Alert */}
                {agentError && !agentResult && (
                  <Alert 
                    type="error"
                    title="Generation Error"
                    message={agentError}
                  />
                )}
              </div>

              {/* Footer Actions */}
              <div className="border-t p-4" style={{ borderColor: '#E0E0E0', backgroundColor: '#F8F9FA' }}>
                <div className="flex gap-2">
                  <Button
                    variant="primary"
                    size="md"
                    onClick={generateReply}
                    disabled={processing || !selectedEmail}
                    icon={processing ? Loader : Play}
                    className={processing ? 'animate-pulse' : ''}
                  >
                    {processing ? 'Generating Reply...' : 'Generate AI Reply'}
                  </Button>
                  
                  <Button 
                    variant={selectedEmail?.is_archived ? 'success' : 'ghost'}
                    size="md"
                    onClick={() => archiveEmail(selectedEmail.id)}
                    disabled={!selectedEmail}
                    icon={Archive}
                    title={selectedEmail?.is_archived ? "Unarchive email" : "Archive email"}
                  >
                    {selectedEmail?.is_archived ? 'Archived' : 'Archive'}
                  </Button>
                  
                  <Button 
                    variant={selectedEmail?.is_starred ? 'warning' : 'ghost'}
                    size="md"
                    onClick={() => toggleStarEmail(selectedEmail.id)}
                    disabled={!selectedEmail}
                    title={selectedEmail?.is_starred ? "Unstar email" : "Star email"}
                  >
                    {selectedEmail?.is_starred ? '★ Starred' : '☆ Star'}
                  </Button>
                </div>
              </div>
            </CardContainer>
          </div>
        )}
      </div>
    </div>
  );
};

export default Inbox;
