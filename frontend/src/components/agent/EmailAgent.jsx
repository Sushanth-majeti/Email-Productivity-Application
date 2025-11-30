import React, { useState, useEffect, useRef, useContext } from 'react';
import { Send, Bot, User, RefreshCw, Zap, FileText, Mail, Clock, Star, ThumbsUp, ThumbsDown, Copy, Download, Loader } from 'lucide-react';
import { EmailContext } from '../../context/EmailContext';
import { PageHeader, Button, Badge, LoadingSpinner, CardContainer } from '../shared';

const EmailAgent = () => {
  const { emails, selectedEmail, setSelectedEmail } = useContext(EmailContext);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const conversationStarters = [
    "Summarize my latest emails",
    "What urgent tasks do I have?",
    "Draft a reply to the most important email",
    "Show me emails from this week",
    "Categorize my unread emails"
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    setMessages([{
      id: 1,
      type: 'agent',
      content: "Hello! I'm your Email Productivity Agent. I can help you manage your inbox, summarize emails, extract tasks, and draft responses. How can I assist you today?",
      timestamp: new Date().toISOString()
    }]);
  }, []);

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    setTimeout(() => {
      const responses = {
        "summarize": `I've analyzed your inbox. You have ${emails.length} emails:\n• ${emails.filter(e => e.category === 'Important').length} important\n• ${emails.filter(e => e.category === 'To-Do').length} actionable\n• ${emails.filter(e => e.category === 'Newsletter').length} newsletters\n\nThe most urgent is from ${emails[0]?.sender}.`,
        "tasks": `Here are your pending tasks:\n${emails.filter(e => e.action_items?.length > 0)
          .map(email => email.action_items.map(item => `• ${item.task} (${item.priority || 'medium'})`).join('\n'))
          .join('\n') || 'No specific tasks found.'}`,
        "draft": `I can help draft a reply! Please specify which email or provide these details:\n• Draft reply to [sender]\n• Write professional response to meeting\n• Create casual reply`,
        "default": `I understand you're asking about: "${inputMessage}". I can help with:\n• Email summarization\n• Task extraction\n• Drafting responses\n• Categorization\n• Inbox management\n\nWhat would you like?`
      };

      let responseContent = responses.default;
      if (inputMessage.toLowerCase().includes('summarize')) responseContent = responses.summarize;
      else if (inputMessage.toLowerCase().includes('task')) responseContent = responses.tasks;
      else if (inputMessage.toLowerCase().includes('draft') || inputMessage.toLowerCase().includes('reply')) responseContent = responses.draft;

      const agentMessage = {
        id: Date.now() + 1,
        type: 'agent',
        content: responseContent,
        timestamp: new Date().toISOString()
      };

      setMessages(prev => [...prev, agentMessage]);
      setIsLoading(false);
    }, 1000);
  };

  return (
    <div className="h-full flex flex-col space-y-6">
      {/* Header */}
      <PageHeader
        title="Email Agent"
        subtitle="AI-powered email management assistant"
      >
        <Button variant="secondary" size="md" icon={RefreshCw}>
          Clear Conversation
        </Button>
      </PageHeader>

      {/* Main Content */}
      <div className="flex-1 flex gap-6 min-h-0">
        {/* Chat Area */}
        <div className="flex-1 flex flex-col min-h-0">
          <CardContainer className="flex-1 overflow-hidden flex flex-col" padding="p-0">
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.length === 0 ? (
                <div className="text-center py-12" style={{ color: '#5F6368' }}>
                  <Bot className="h-12 w-12 mx-auto mb-4" style={{ color: '#9AA0A6' }} />
                  <p>Start a conversation with your Email Agent</p>
                </div>
              ) : (
                <>
                  {messages.map((msg) => (
                    <div key={msg.id} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div 
                        className="max-w-xs lg:max-w-md px-4 py-3 rounded-lg"
                        style={{
                          backgroundColor: msg.type === 'user' ? '#1A73E8' : '#F1F3F4',
                          color: msg.type === 'user' ? '#FFFFFF' : '#202124',
                          borderRadius: msg.type === 'user' ? '18px 18px 2px 18px' : '18px 18px 18px 2px',
                        }}
                      >
                        <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                        <p className="text-xs mt-2" style={{ color: msg.type === 'user' ? '#B3D9F2' : '#9AA0A6' }}>
                          {new Date(msg.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  ))}
                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="px-4 py-3 rounded-lg" style={{ backgroundColor: '#F1F3F4', borderRadius: '18px 18px 18px 2px' }}>
                        <LoadingSpinner size="sm" text="" />
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* Input */}
            <div className="border-t p-4" style={{ borderColor: '#E0E0E0', backgroundColor: '#F8F9FA' }}>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Ask me anything about your emails..."
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  className="flex-1 px-4 py-2 border rounded-lg focus:outline-none"
                  style={{
                    borderColor: '#E0E0E0',
                    color: '#202124',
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
                <Button
                  variant="primary"
                  size="md"
                  icon={isLoading ? Loader : Send}
                  onClick={handleSendMessage}
                  disabled={isLoading || !inputMessage.trim()}
                  className={isLoading ? 'animate-pulse' : ''}
                >
                  Send
                </Button>
              </div>

              {/* Quick Starters */}
              {messages.length === 1 && (
                <div className="mt-3 space-y-2">
                  <p className="text-xs font-medium" style={{ color: '#5F6368' }}>Quick suggestions:</p>
                  <div className="flex flex-wrap gap-2">
                    {conversationStarters.map((starter) => (
                      <button
                        key={starter}
                        onClick={() => {
                          setInputMessage(starter);
                        }}
                        className="px-3 py-1 text-xs border rounded-full transition-colors"
                        style={{
                          backgroundColor: '#FFFFFF',
                          borderColor: '#E0E0E0',
                          color: '#202124',
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.backgroundColor = '#F8F9FA';
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.backgroundColor = '#FFFFFF';
                        }}
                      >
                        {starter}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardContainer>
        </div>

        {/* Email Context Sidebar */}
        {selectedEmail && (
          <div className="w-80 flex flex-col min-h-0">
            <CardContainer className="flex-1 overflow-auto" padding="p-4">
              <h3 className="font-semibold mb-4 flex items-center gap-2" style={{ color: '#202124' }}>
                <Mail className="h-4 w-4" />
                Email Context
              </h3>
              
              <div className="space-y-4">
                <div>
                  <p className="text-xs mb-1 font-medium" style={{ color: '#5F6368' }}>Subject</p>
                  <p className="text-sm font-medium line-clamp-2" style={{ color: '#202124' }}>{selectedEmail.subject}</p>
                </div>

                <div>
                  <p className="text-xs mb-1 font-medium" style={{ color: '#5F6368' }}>From</p>
                  <p className="text-sm" style={{ color: '#202124' }}>{selectedEmail.sender}</p>
                </div>

                <div>
                  <p className="text-xs mb-1 font-medium" style={{ color: '#5F6368' }}>Category</p>
                  <Badge variant={
                    selectedEmail.category === 'Important' ? 'important' :
                    selectedEmail.category === 'To-Do' ? 'todo' :
                    selectedEmail.category === 'Newsletter' ? 'newsletter' :
                    'default'
                  }>
                    {selectedEmail.category}
                  </Badge>
                </div>

                <div>
                  <p className="text-xs mb-1 font-medium" style={{ color: '#5F6368' }}>Date</p>
                  <p className="text-xs flex items-center gap-1" style={{ color: '#9AA0A6' }}>
                    <Clock className="h-3 w-3" />
                    {new Date(selectedEmail.timestamp).toLocaleString()}
                  </p>
                </div>

                <div>
                  <p className="text-xs mb-2 font-medium" style={{ color: '#5F6368' }}>Preview</p>
                  <p className="text-xs line-clamp-4 p-2 rounded" style={{ backgroundColor: '#F8F9FA', color: '#5F6368' }}>{selectedEmail.body}</p>
                </div>
              </div>
            </CardContainer>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmailAgent;
