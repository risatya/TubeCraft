import React from 'react';
import { X, Key, Cpu, CheckCircle2 } from 'lucide-react';
import { useSettingsStore, AIProvider } from '../store/settingsStore';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { 
    provider, setProvider, 
    geminiKey, openaiKey, anthropicKey, groqKey, setKey,
    openaiModel, anthropicModel, groqModel, setModel
  } = useSettingsStore();

  if (!isOpen) return null;

  const providers: { id: AIProvider; name: string; description: string }[] = [
    { id: 'gemini', name: 'Google Gemini', description: 'Default free model (Gemini 3.1 Pro)' },
    { id: 'openai', name: 'OpenAI', description: 'Use GPT-4o or other OpenAI models' },
    { id: 'anthropic', name: 'Anthropic', description: 'Use Claude 3.5 Sonnet or Opus' },
    { id: 'groq', name: 'Groq', description: 'Ultra-fast Llama 3 models' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-[#18181b] border border-[#27272a] rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-6 border-b border-[#27272a]">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Cpu className="w-5 h-5 text-red-500" />
            AI Provider Settings
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 space-y-8">
          {/* Provider Selection */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider">Select Provider</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {providers.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setProvider(p.id)}
                  className={`flex flex-col items-start p-4 rounded-xl border text-left transition-all ${
                    provider === p.id 
                      ? 'border-red-500 bg-red-500/10' 
                      : 'border-[#27272a] bg-[#1f1f23] hover:border-gray-500'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <span className={`font-semibold ${provider === p.id ? 'text-red-400' : 'text-white'}`}>
                      {p.name}
                    </span>
                    {provider === p.id && <CheckCircle2 className="w-4 h-4 text-red-500" />}
                  </div>
                  <span className="text-xs text-gray-400">{p.description}</span>
                </button>
              ))}
            </div>
          </div>

          {/* API Key Configuration */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider">Configuration</h3>
            
            {provider === 'gemini' && (
              <div className="bg-[#1f1f23] p-4 rounded-xl border border-[#27272a] space-y-2">
                <p className="text-sm text-gray-300">
                  Gemini is the default provider. It uses the built-in free API key provided by the AI Studio environment.
                </p>
                <div className="pt-2">
                  <label className="block text-xs font-medium text-gray-400 mb-1">Custom Gemini API Key (Optional)</label>
                  <input
                    type="password"
                    value={geminiKey}
                    onChange={(e) => setKey('gemini', e.target.value)}
                    placeholder="Leave empty to use default key"
                    className="w-full bg-[#18181b] border border-[#27272a] text-white rounded-lg px-4 py-2 focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>
            )}

            {provider === 'openai' && (
              <div className="bg-[#1f1f23] p-4 rounded-xl border border-[#27272a] space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1">OpenAI API Key</label>
                  <div className="relative">
                    <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type="password"
                      value={openaiKey}
                      onChange={(e) => setKey('openai', e.target.value)}
                      placeholder="sk-..."
                      className="w-full bg-[#18181b] border border-[#27272a] text-white rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:border-red-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1">Model</label>
                  <select
                    value={openaiModel}
                    onChange={(e) => setModel('openai', e.target.value)}
                    className="w-full bg-[#18181b] border border-[#27272a] text-white rounded-lg px-4 py-2 focus:outline-none focus:border-red-500"
                  >
                    <option value="gpt-4o">GPT-4o</option>
                    <option value="gpt-4o-mini">GPT-4o Mini</option>
                    <option value="gpt-4-turbo">GPT-4 Turbo</option>
                  </select>
                </div>
              </div>
            )}

            {provider === 'anthropic' && (
              <div className="bg-[#1f1f23] p-4 rounded-xl border border-[#27272a] space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1">Anthropic API Key</label>
                  <div className="relative">
                    <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type="password"
                      value={anthropicKey}
                      onChange={(e) => setKey('anthropic', e.target.value)}
                      placeholder="sk-ant-..."
                      className="w-full bg-[#18181b] border border-[#27272a] text-white rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:border-red-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1">Model</label>
                  <select
                    value={anthropicModel}
                    onChange={(e) => setModel('anthropic', e.target.value)}
                    className="w-full bg-[#18181b] border border-[#27272a] text-white rounded-lg px-4 py-2 focus:outline-none focus:border-red-500"
                  >
                    <option value="claude-3-5-sonnet-20240620">Claude 3.5 Sonnet</option>
                    <option value="claude-3-opus-20240229">Claude 3 Opus</option>
                    <option value="claude-3-haiku-20240307">Claude 3 Haiku</option>
                  </select>
                </div>
              </div>
            )}

            {provider === 'groq' && (
              <div className="bg-[#1f1f23] p-4 rounded-xl border border-[#27272a] space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1">Groq API Key</label>
                  <div className="relative">
                    <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type="password"
                      value={groqKey}
                      onChange={(e) => setKey('groq', e.target.value)}
                      placeholder="gsk_..."
                      className="w-full bg-[#18181b] border border-[#27272a] text-white rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:border-red-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1">Model</label>
                  <select
                    value={groqModel}
                    onChange={(e) => setModel('groq', e.target.value)}
                    className="w-full bg-[#18181b] border border-[#27272a] text-white rounded-lg px-4 py-2 focus:outline-none focus:border-red-500"
                  >
                    <option value="llama-3.3-70b-versatile">Llama 3.3 70B Versatile</option>
                    <option value="llama-3.1-8b-instant">Llama 3.1 8B Instant</option>
                    <option value="mixtral-8x7b-32768">Mixtral 8x7B</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="p-6 border-t border-[#27272a] flex justify-end">
          <button
            onClick={onClose}
            className="bg-white text-black px-6 py-2 rounded-lg font-medium hover:bg-gray-200 transition-colors"
          >
            Save & Close
          </button>
        </div>
      </div>
    </div>
  );
}
