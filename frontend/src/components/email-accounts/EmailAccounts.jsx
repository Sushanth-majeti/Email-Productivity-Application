import React, { useState, useEffect } from 'react';
import { Mail, Plus, RefreshCw, Trash2, CheckCircle, XCircle, Clock, ExternalLink, AlertCircle } from 'lucide-react';
import { useEmailAccounts } from '../../context/EmailAccountsContext';
import ConnectGmailModal from './ConnectGmailModal';
import ConnectOutlookModal from './ConnectOutlookModal';
import { PageHeader, Button, Badge, LoadingSpinner, Alert, CardContainer, StatsCard } from '../shared';

const EmailAccounts = () => {
  const { emailAccounts, loading, syncing, loadEmailAccounts, disconnectAccount, syncAccount } = useEmailAccounts();
  const [showGmailModal, setShowGmailModal] = useState(false);
  const [showOutlookModal, setShowOutlookModal] = useState(false);

  useEffect(() => {
    loadEmailAccounts();
  }, []);

  const handleDisconnect = async (accountId) => {
    if (window.confirm('Are you sure you want to disconnect this email account?')) {
      const result = await disconnectAccount(accountId);
      if (!result.success) {
        alert(result.error);
      }
    }
  };

  const handleSync = async (accountId) => {
    const result = await syncAccount(accountId);
    if (!result.success) {
      alert(result.error);
    }
  };

  const getProviderIcon = (provider) => {
    const color = provider === 'gmail' ? '#EA4335' : '#0078D4';
    return <Mail className="h-5 w-5" style={{ color }} />;
  };

  const getProviderBadgeColor = (provider) => ({
    'gmail': 'primary',
    'outlook': 'primary',
  }[provider] || 'default');

  const formatDate = (dateString) => dateString ? new Date(dateString).toLocaleString() : 'Never';

  return (
    <div className="h-full flex flex-col space-y-6">
      {/* Header */}
      <PageHeader
        title="Email Accounts"
        subtitle="Manage your connected email accounts"
      >
        <Button variant="danger" size="md" icon={Mail} onClick={() => setShowGmailModal(true)}>
          Connect Gmail
        </Button>
        <Button variant="primary" size="md" icon={Mail} onClick={() => setShowOutlookModal(true)}>
          Connect Outlook
        </Button>
      </PageHeader>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatsCard value={emailAccounts.length} label="Connected Accounts" />
        <StatsCard value={emailAccounts.filter(acc => acc.is_active).length} label="Active Accounts" />
        <StatsCard value={emailAccounts.filter(acc => acc.last_sync_time).length} label="Synced Accounts" />
      </div>

      {/* Accounts List */}
      <div className="flex-1">
        <CardContainer className="flex-1 overflow-hidden flex flex-col" padding="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12 flex-1">
              <LoadingSpinner text="Loading accounts..." />
            </div>
          ) : emailAccounts.length === 0 ? (
            <div className="text-center py-12 flex-1 flex flex-col items-center justify-center" style={{ color: '#5F6368' }}>
              <Mail className="h-12 w-12 mx-auto mb-4" style={{ color: '#9AA0A6' }} />
              <p className="font-medium">No connected accounts</p>
              <p className="text-sm mb-4">Connect your first email account to get started</p>
              <div className="flex gap-2">
                <Button variant="primary" size="md" icon={Plus} onClick={() => setShowGmailModal(true)}>Gmail</Button>
                <Button variant="primary" size="md" icon={Plus} onClick={() => setShowOutlookModal(true)}>Outlook</Button>
              </div>
            </div>
          ) : (
            <div className="overflow-y-auto" style={{ borderTopColor: '#E0E0E0' }}>
              {emailAccounts.map((account) => (
                <div key={account.id} className="p-6 transition-colors" style={{ borderBottomColor: '#E0E0E0', borderBottomWidth: '1px', backgroundColor: '#FFFFFF' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F8F9FA'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#FFFFFF'}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-4">
                      <div className="p-3 rounded-lg" style={{ backgroundColor: '#E8F0FE' }}>
                        {getProviderIcon(account.provider)}
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg" style={{ color: '#202124' }}>{account.email}</h3>
                        <p className="text-sm mt-1" style={{ color: '#5F6368' }}>
                          Provider: <Badge variant={getProviderBadgeColor(account.provider)} className="capitalize">
                            {account.provider}
                          </Badge>
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {account.is_active ? (
                        <Badge variant="success">Active</Badge>
                      ) : (
                        <Badge variant="default">Inactive</Badge>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 p-4 rounded-lg" style={{ backgroundColor: '#F8F9FA' }}>
                    <div>
                      <p className="text-xs mb-1" style={{ color: '#5F6368' }}>Status</p>
                      <div className="flex items-center gap-2">
                        {account.is_active ? (
                          <>
                            <CheckCircle className="h-4 w-4" style={{ color: '#34A853' }} />
                            <span className="text-sm font-medium" style={{ color: '#137333' }}>Active</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-4 w-4" style={{ color: '#EA4335' }} />
                            <span className="text-sm font-medium" style={{ color: '#C5221F' }}>Inactive</span>
                          </>
                        )}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs mb-1" style={{ color: '#5F6368' }}>Last Synced</p>
                      <p className="text-sm font-medium flex items-center gap-1" style={{ color: '#202124' }}>
                        <Clock className="h-4 w-4" style={{ color: '#9AA0A6' }} />
                        {formatDate(account.last_sync_time)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs mb-1" style={{ color: '#5F6368' }}>Connected</p>
                      <p className="text-sm font-medium" style={{ color: '#202124' }}>{formatDate(account.created_at)}</p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="secondary"
                      size="md"
                      icon={RefreshCw}
                      onClick={() => handleSync(account.id)}
                      disabled={syncing}
                    >
                      {syncing ? 'Syncing...' : 'Sync'}
                    </Button>
                    <Button
                      variant="danger"
                      size="md"
                      icon={Trash2}
                      onClick={() => handleDisconnect(account.id)}
                    >
                      Disconnect
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContainer>
      </div>

      {/* Modals */}
      {showGmailModal && <ConnectGmailModal onClose={() => setShowGmailModal(false)} />}
      {showOutlookModal && <ConnectOutlookModal onClose={() => setShowOutlookModal(false)} />}
    </div>
  );
};

export default EmailAccounts;
