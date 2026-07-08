import { useState, useEffect } from 'react';
import { X, Eye, EyeOff, Key, Trash2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { getApiKey, saveApiKey, removeApiKey, getModelId, saveModelId, removeModelId } from '../../utils/api';

interface ApiSettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export default function ApiSettingsModal({ open, onClose }: ApiSettingsModalProps) {
  const [apiKey, setApiKey] = useState('');
  const [modelId, setModelId] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'cleared'>('idle');

  useEffect(() => {
    if (open) {
      const existing = getApiKey();
      const existingModel = getModelId();
      setApiKey(existing ?? '');
      setModelId(existingModel);
      setSaved(!!existing);
      setStatus('idle');
    }
  }, [open]);

  const handleSave = () => {
    if (!apiKey.trim()) return;
    setStatus('saving');
    saveApiKey(apiKey.trim());
    saveModelId(modelId);
    setSaved(true);
    setTimeout(() => setStatus('saved'), 300);
  };

  const handleClear = () => {
    removeApiKey();
    removeModelId();
    setApiKey('');
    setModelId('');
    setSaved(false);
    setStatus('cleared');
    setTimeout(() => setStatus('idle'), 1500);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-md mx-4 bg-white rounded-2xl shadow-2xl border border-border animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center">
              <Key className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-foreground">API Settings</h2>
              <p className="text-[11px] text-secondary">Configure your AI provider</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-muted transition-colors cursor-pointer"
          >
            <X className="w-4 h-4 text-secondary" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-4">
          {/* Status Indicator */}
          <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium ${
            saved
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
              : 'bg-amber-50 text-amber-700 border border-amber-100'
          }`}>
            {saved ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Connected to Fireworks AI
              </>
            ) : (
              <>
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                No API key configured
              </>
            )}
          </div>

          {/* API Key Input */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Fireworks AI API Key
            </label>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => {
                  setApiKey(e.target.value);
                  setSaved(false);
                  setStatus('idle');
                }}
                placeholder="fw_..."
                className="w-full px-4 py-2.5 pr-20 rounded-lg border border-border bg-white text-sm text-foreground placeholder:text-secondary/40 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all font-mono"
              />
              <button
                onClick={() => setShowKey(!showKey)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md hover:bg-muted transition-colors cursor-pointer"
                title={showKey ? 'Hide key' : 'Show key'}
              >
                {showKey ? (
                  <EyeOff className="w-3.5 h-3.5 text-secondary" />
                ) : (
                  <Eye className="w-3.5 h-3.5 text-secondary" />
                )}
              </button>
            </div>
            <p className="text-[11px] text-secondary mt-1.5">
              Get your key at{' '}
              <a
                href="https://fireworks.ai/account/api-keys"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-600 hover:underline"
              >
                fireworks.ai/account/api-keys
              </a>
            </p>
          </div>

          {/* Status Messages */}
          {status === 'saved' && (
            <div className="flex items-center gap-2 text-sm text-emerald-600 animate-fade-in">
              <CheckCircle2 className="w-4 h-4" />
              API key saved successfully
            </div>
          )}
          {status === 'cleared' && (
            <div className="flex items-center gap-2 text-sm text-amber-600 animate-fade-in">
              <AlertTriangle className="w-4 h-4" />
              API key removed — falling back to mock data
            </div>
          )}

          {/* Model ID Input */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Model ID
            </label>
            <input
              type="text"
              value={modelId}
              onChange={(e) => {
                setModelId(e.target.value);
                setSaved(false);
                setStatus('idle');
              }}
              placeholder="accounts/fireworks/models/llama-v3p1-8b-instruct"
              className="w-full px-4 py-2.5 rounded-lg border border-border bg-white text-sm text-foreground placeholder:text-secondary/40 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all font-mono"
            />
            <p className="text-[11px] text-secondary mt-1.5">
              Tip: You can copy any active Serverless Model ID from your Fireworks AI Models catalog and paste it here.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-border">
          <button
            onClick={handleClear}
            disabled={!saved}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Remove Key
          </button>
          <button
            onClick={handleSave}
            disabled={!apiKey.trim() || status === 'saving'}
            className="flex items-center gap-1.5 px-5 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.97]"
          >
            {status === 'saving' ? 'Saving...' : 'Save Key'}
          </button>
        </div>
      </div>
    </div>
  );
}