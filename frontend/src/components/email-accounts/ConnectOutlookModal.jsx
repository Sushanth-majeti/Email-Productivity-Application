import React, { useState } from 'react';
import { X, Mail, Key, AlertCircle, CheckCircle } from 'lucide-react';
import { useEmailAccounts } from '../../context/EmailAccountsContext';
import { Button, LoadingSpinner, Alert } from '../shared';

const ConnectOutlookModal = ({ onClose }) => {
  const { connectOutlook } = useEmailAccounts();
  const [formData, setFormData] = useState({
    email: '',
    client_id: '',
    client_secret: '',
    tenant_id: '',
    access_token: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = await connectOutlook(formData);
    
    if (result.success) {
      setSuccess('Outlook account connected successfully!');
      setTimeout(() => {
        onClose();
        setFormData({
          email: '',
          client_id: '',
          client_secret: '',
          tenant_id: '',
          access_token: ''
        });
        setSuccess('');
      }, 2000);
    } else {
      setError(result.error);
    }
    
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto" style={{ backgroundColor: '#FFFFFF', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)' }}>
        {/* Header */}
        <div className="flex items-center justify-between p-6" style={{ borderBottomColor: '#E0E0E0', borderBottomWidth: '1px' }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#E3F2FD' }}>
              <Mail className="h-6 w-6" style={{ color: '#0078D4' }} />
            </div>
            <div>
              <h2 className="text-lg font-semibold" style={{ color: '#202124' }}>Connect Outlook Account</h2>
              <p className="text-sm mt-1" style={{ color: '#5F6368' }}>Link your Office 365 account</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg"
            style={{ color: '#9AA0A6', backgroundColor: '#F8F9FA' }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#E8EAED'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#F8F9FA'}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {error && (
            <Alert variant="error" title="Connection Failed" message={error} onClose={() => setError('')} />
          )}

          {success && (
            <Alert variant="success" title="Success" message={success} onClose={() => setSuccess('')} />
          )}

          <form onSubmit={handleSubmit} className="space-y-5 mt-4">
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: '#202124' }}>
                Outlook Email <span style={{ color: '#EA4335' }}>*</span>
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                disabled={loading}
                className="w-full px-3 py-2 rounded-lg border transition-colors"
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
                placeholder="your.email@outlook.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: '#202124' }}>
                Client ID <span style={{ color: '#EA4335' }}>*</span>
              </label>
              <input
                type="text"
                name="client_id"
                value={formData.client_id}
                onChange={handleChange}
                required
                disabled={loading}
                className="w-full px-3 py-2 rounded-lg border transition-colors font-mono text-sm"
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
                placeholder="Enter your Azure App Client ID"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: '#202124' }}>
                Client Secret <span style={{ color: '#EA4335' }}>*</span>
              </label>
              <input
                type="password"
                name="client_secret"
                value={formData.client_secret}
                onChange={handleChange}
                required
                disabled={loading}
                className="w-full px-3 py-2 rounded-lg border transition-colors font-mono text-sm"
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
                placeholder="Enter your client secret"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: '#202124' }}>
                Tenant ID <span style={{ color: '#EA4335' }}>*</span>
              </label>
              <input
                type="text"
                name="tenant_id"
                value={formData.tenant_id}
                onChange={handleChange}
                required
                disabled={loading}
                className="w-full px-3 py-2 rounded-lg border transition-colors"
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
                placeholder="Enter your tenant ID"
              />
            </div>

            <div className="rounded-lg p-4" style={{ backgroundColor: '#E3F2FD', borderColor: '#1976D2', borderWidth: '1px' }}>
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="h-4 w-4" style={{ color: '#0078D4' }} />
                <span className="text-sm font-medium" style={{ color: '#0078D4' }}>Azure Setup Required</span>
              </div>
              <p className="text-xs" style={{ color: '#00529B' }}>
                Register an app in Azure Active Directory and configure Microsoft Graph API permissions for Mail.Read and Mail.Send.
              </p>
            </div>

            <div className="flex gap-2 pt-4">
              <Button
                variant="secondary"
                size="md"
                onClick={onClose}
                disabled={loading}
                className="flex-1"
              >
                Cancel
              </Button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-4 py-2 rounded-lg font-medium text-white transition-colors flex items-center justify-center gap-2"
                style={{ 
                  backgroundColor: '#0078D4',
                  opacity: loading ? 0.6 : 1,
                  cursor: loading ? 'not-allowed' : 'pointer'
                }}
                onMouseEnter={(e) => !loading && (e.target.style.backgroundColor = '#005BA4')}
                onMouseLeave={(e) => (e.target.style.backgroundColor = '#0078D4')}
              >
                {loading ? (
                  <>
                    <LoadingSpinner size="sm" />
                    Connecting...
                  </>
                ) : (
                  <>
                    <Mail className="h-4 w-4" />
                    Connect Outlook
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ConnectOutlookModal;