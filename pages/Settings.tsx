import React, { useState, useEffect } from 'react';
import { UserSettings } from '../types';
import { getSettings, saveSettings } from '../services/storageService';
import { fetchFacebookPages } from '../services/apiService';
import { Save, AlertTriangle, CheckCircle, HelpCircle, ChevronDown, ChevronUp, ExternalLink, Copy, Zap, Loader2, Facebook, Instagram } from 'lucide-react';

const Settings: React.FC = () => {
  const [settings, setSettings] = useState<UserSettings>({
    facebookPageId: '',
    instagramBusinessId: '',
    pageAccessToken: '',
    enableFacebook: true,
    enableInstagram: false,
  });
  const [saved, setSaved] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  
  // Auto-fetch state
  const [loadingAccounts, setLoadingAccounts] = useState(false);
  const [fetchedPages, setFetchedPages] = useState<any[]>([]);
  const [fetchError, setFetchError] = useState('');

  useEffect(() => {
    const data = getSettings();
    setSettings(data);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setSettings((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveSettings(settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleAutoFetch = async () => {
    if (!settings.pageAccessToken) {
      setFetchError('Please enter an Access Token first.');
      return;
    }
    
    setLoadingAccounts(true);
    setFetchError('');
    setFetchedPages([]);

    const result = await fetchFacebookPages(settings.pageAccessToken);
    setLoadingAccounts(false);

    if (result.success && result.data?.data) {
        if (result.data.data.length === 0) {
            setFetchError('No pages found. Ensure your token has "pages_read_engagement" and "pages_manage_posts" permissions.');
        } else {
            setFetchedPages(result.data.data);
        }
    } else {
        setFetchError(result.error || 'Failed to fetch accounts.');
    }
  };

  const selectPage = (page: any) => {
    setSettings(prev => ({
        ...prev,
        facebookPageId: page.id,
        instagramBusinessId: page.instagram_business_account?.id || '',
        pageAccessToken: page.access_token || prev.pageAccessToken, // Use the specific page token if available
        enableFacebook: true,
        enableInstagram: !!page.instagram_business_account?.id
    }));
    setFetchedPages([]); // Clear selection list
    setSaved(true); // Temporarily show saved/updated feedback
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div>
       <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">API Settings</h1>
          <p className="text-slate-500">Configure your Meta Graph API credentials to enable auto-posting.</p>
        </div>
        <button 
          onClick={() => setShowGuide(!showGuide)}
          className="flex items-center text-sm font-medium text-brand-600 bg-brand-50 hover:bg-brand-100 px-4 py-2 rounded-lg transition-colors"
        >
          <HelpCircle className="w-4 h-4 mr-2" />
          {showGuide ? 'Hide Setup Guide' : 'How to get credentials?'}
          {showGuide ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Settings Form */}
        <div className="lg:col-span-2 space-y-6">
          
          {showGuide && (
            <div className="bg-white border border-brand-200 rounded-xl overflow-hidden shadow-sm mb-6 animate-in fade-in slide-in-from-top-4 duration-300">
              <div className="bg-brand-50 p-4 border-b border-brand-100 flex items-center">
                <HelpCircle className="w-5 h-5 text-brand-600 mr-2" />
                <h3 className="font-semibold text-brand-900">Quick Setup Guide</h3>
              </div>
              <div className="p-6 space-y-6 text-sm text-slate-600">
                
                <div className="space-y-2">
                  <h4 className="font-bold text-slate-800 flex items-center">
                    <span className="bg-slate-100 text-slate-600 w-6 h-6 rounded-full flex items-center justify-center mr-2 text-xs">1</span>
                    Create an App
                  </h4>
                  <p>Go to <a href="https://developers.facebook.com/apps/" target="_blank" rel="noreferrer" className="text-brand-600 hover:underline inline-flex items-center">Meta for Developers <ExternalLink className="w-3 h-3 ml-1"/></a> and create a new app. Select <strong>"Business"</strong> as the app type.</p>
                </div>

                <div className="space-y-2">
                  <h4 className="font-bold text-slate-800 flex items-center">
                    <span className="bg-slate-100 text-slate-600 w-6 h-6 rounded-full flex items-center justify-center mr-2 text-xs">2</span>
                    Get Access Token
                  </h4>
                  <p>Open the <a href="https://developers.facebook.com/tools/explorer/" target="_blank" rel="noreferrer" className="text-brand-600 hover:underline inline-flex items-center">Graph API Explorer <ExternalLink className="w-3 h-3 ml-1"/></a>.</p>
                  <ul className="list-disc pl-10 space-y-1 text-slate-500">
                    <li>Select your Meta App in the top dropdown.</li>
                    <li>Under "Permissions", add: <code className="bg-slate-100 px-1 rounded">pages_manage_posts</code>, <code className="bg-slate-100 px-1 rounded">pages_read_engagement</code>, <code className="bg-slate-100 px-1 rounded">instagram_content_publish</code>.</li>
                    <li>Click <strong>Generate Access Token</strong>. Copy this into the "Page Access Token" field below.</li>
                  </ul>
                </div>

                <div className="space-y-2">
                  <h4 className="font-bold text-slate-800 flex items-center">
                    <span className="bg-slate-100 text-slate-600 w-6 h-6 rounded-full flex items-center justify-center mr-2 text-xs">3</span>
                    Get IDs
                  </h4>
                  <p>In the Graph API Explorer query bar, type:</p>
                  <div className="bg-slate-800 text-slate-200 p-2 rounded font-mono text-xs flex justify-between items-center">
                    <span>me/accounts?fields=name,id,instagram_business_account</span>
                  </div>
                  <p className="mt-2">Click <strong>Submit</strong>. The JSON response will contain:</p>
                   <ul className="list-disc pl-10 space-y-1 text-slate-500">
                    <li><code className="bg-slate-100 px-1 rounded">id</code> (This is your Facebook Page ID)</li>
                    <li><code className="bg-slate-100 px-1 rounded">instagram_business_account.id</code> (This is your Instagram Business ID)</li>
                  </ul>
                  <p className="mt-2 font-medium text-brand-600">Tip: You can also use the "Auto-fill" button below if you have a token!</p>
                </div>

              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
            
            <div className="bg-amber-50 border-l-4 border-amber-400 p-4 mb-8">
              <div className="flex">
                <div className="flex-shrink-0">
                  <AlertTriangle className="h-5 w-5 text-amber-400" />
                </div>
                <div className="ml-3">
                  <p className="text-sm text-amber-700">
                    Ensure your token is valid and has the necessary permissions. For production, you should exchange the short-lived token for a long-lived one.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              
               {/* Access Token First now for better flow with Auto-fill */}
               <div>
                <label className="block text-sm font-medium text-slate-700">Page / User Access Token</label>
                <div className="mt-1">
                  <textarea
                    name="pageAccessToken"
                    rows={3}
                    value={settings.pageAccessToken}
                    onChange={handleChange}
                    className="shadow-sm focus:ring-brand-500 focus:border-brand-500 block w-full sm:text-sm border-slate-300 rounded-lg font-mono text-xs"
                    placeholder="EAA..."
                  />
                </div>
                <div className="mt-2 flex items-center justify-between">
                    <p className="text-xs text-slate-500">A valid Graph API token with `pages_manage_posts` permission.</p>
                    <button
                        type="button"
                        onClick={handleAutoFetch}
                        disabled={!settings.pageAccessToken || loadingAccounts}
                        className="text-xs font-medium text-brand-600 hover:text-brand-700 flex items-center bg-brand-50 px-3 py-1.5 rounded-md hover:bg-brand-100 transition-colors disabled:opacity-50"
                    >
                        {loadingAccounts ? <Loader2 className="w-3 h-3 mr-1.5 animate-spin" /> : <Zap className="w-3 h-3 mr-1.5" />}
                        Auto-fill IDs from Token
                    </button>
                </div>
                {fetchError && <p className="mt-2 text-xs text-red-600">{fetchError}</p>}
                
                {/* Account Selection Modal/List */}
                {fetchedPages.length > 0 && (
                    <div className="mt-4 border border-slate-200 rounded-lg bg-slate-50 p-4 animate-in fade-in slide-in-from-top-2">
                        <h4 className="text-sm font-semibold text-slate-700 mb-3">Select a Page to Configure:</h4>
                        <div className="space-y-2 max-h-60 overflow-y-auto">
                            {fetchedPages.map((page) => (
                                <button
                                    key={page.id}
                                    type="button"
                                    onClick={() => selectPage(page)}
                                    className="w-full text-left p-3 bg-white rounded-md border border-slate-200 shadow-sm hover:border-brand-400 hover:ring-1 hover:ring-brand-400 transition-all group"
                                >
                                    <div className="flex justify-between items-start">
                                        <div className="flex items-center">
                                            {page.picture?.url && (
                                                <img src={page.picture.url} alt="" className="w-8 h-8 rounded-full mr-3" />
                                            )}
                                            <div>
                                                <p className="font-medium text-slate-900 text-sm group-hover:text-brand-700">{page.name}</p>
                                                <p className="text-xs text-slate-500">ID: {page.id}</p>
                                            </div>
                                        </div>
                                        {page.instagram_business_account ? (
                                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-pink-100 text-pink-800">
                                                <Instagram className="w-3 h-3 mr-1" />
                                                IG Connected
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                                                No IG
                                            </span>
                                        )}
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                )}
              </div>

              {/* Facebook Page ID */}
              <div>
                <label className="block text-sm font-medium text-slate-700">Facebook Page ID</label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <input
                    type="text"
                    name="facebookPageId"
                    value={settings.facebookPageId}
                    onChange={handleChange}
                    className="block w-full pr-10 border-slate-300 rounded-lg focus:border-brand-500 focus:ring-brand-500 sm:text-sm"
                    placeholder="e.g. 1000555222333"
                  />
                </div>
                <p className="mt-1 text-xs text-slate-500">The numeric ID of your Facebook Page.</p>
              </div>

              {/* Instagram ID */}
              <div>
                <label className="block text-sm font-medium text-slate-700">Instagram Business Account ID</label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <input
                    type="text"
                    name="instagramBusinessId"
                    value={settings.instagramBusinessId}
                    onChange={handleChange}
                    className="block w-full pr-10 border-slate-300 rounded-lg focus:border-brand-500 focus:ring-brand-500 sm:text-sm"
                    placeholder="e.g. 17841400000000000"
                  />
                </div>
                <p className="mt-1 text-xs text-slate-500">The numeric ID of your connected Instagram Business account.</p>
              </div>

              {/* Toggles */}
              <div className="pt-6 border-t border-slate-100 flex flex-col gap-6">
                <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="font-medium text-slate-900">Enable Facebook Posting</span>
                      <span className="text-xs text-slate-500">Allow posts to be sent to Facebook Page</span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        name="enableFacebook" 
                        checked={settings.enableFacebook} 
                        onChange={handleChange} 
                        className="sr-only peer" 
                      />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-brand-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-600"></div>
                    </label>
                </div>

                <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="font-medium text-slate-900">Enable Instagram Posting</span>
                      <span className="text-xs text-slate-500">Allow posts to be sent to Instagram Business</span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        name="enableInstagram" 
                        checked={settings.enableInstagram} 
                        onChange={handleChange} 
                        className="sr-only peer" 
                      />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-brand-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-600"></div>
                    </label>
                </div>
              </div>
            </div>

            <div className="mt-8 flex items-center justify-end">
              {saved && (
                <span className="text-green-600 flex items-center mr-4 text-sm font-medium animate-pulse">
                    <CheckCircle className="w-4 h-4 mr-1" />
                    Settings Saved
                </span>
              )}
              <button
                type="submit"
                className="flex items-center justify-center px-6 py-2.5 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-brand-600 hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500"
              >
                <Save className="w-4 h-4 mr-2" />
                Save Configuration
              </button>
            </div>

          </form>
        </div>

        {/* Side Info */}
        <div className="lg:col-span-1">
           <div className="bg-slate-800 text-white p-6 rounded-xl shadow-lg">
              <h3 className="text-lg font-bold mb-4">Why do I need this?</h3>
              <p className="text-slate-300 text-sm mb-4">
                To post on your behalf, this app needs permission to access the Meta Graph API.
              </p>
              <p className="text-slate-300 text-sm mb-4">
                The <strong>Page Access Token</strong> acts as a secure key that authorizes this application to create content on your Facebook Pages and Instagram Accounts.
              </p>
              <div className="mt-6 pt-6 border-t border-slate-700">
                <h4 className="font-semibold mb-2">Security Note</h4>
                <p className="text-slate-400 text-xs">
                  Your keys are stored locally in your browser's LocalStorage. They are never sent to our servers (because we don't have any!).
                </p>
              </div>
           </div>
        </div>

      </div>
    </div>
  );
};

export default Settings;