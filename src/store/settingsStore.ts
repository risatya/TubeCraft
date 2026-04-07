import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type AIProvider = 'gemini' | 'openai' | 'anthropic' | 'groq';

export interface AISettings {
  provider: AIProvider;
  geminiKey: string;
  openaiKey: string;
  anthropicKey: string;
  groqKey: string;
  openaiModel: string;
  anthropicModel: string;
  groqModel: string;
  setProvider: (provider: AIProvider) => void;
  setKey: (provider: AIProvider, key: string) => void;
  setModel: (provider: AIProvider, model: string) => void;
}

export const useSettingsStore = create<AISettings>()(
  persist(
    (set) => ({
      provider: 'gemini',
      geminiKey: '',
      openaiKey: '',
      anthropicKey: '',
      groqKey: '',
      openaiModel: 'gpt-4o',
      anthropicModel: 'claude-3-5-sonnet-20240620',
      groqModel: 'llama-3.3-70b-versatile',
      setProvider: (provider) => set({ provider }),
      setKey: (provider, key) => set((state) => ({ ...state, [`${provider}Key`]: key })),
      setModel: (provider, model) => set((state) => ({ ...state, [`${provider}Model`]: model })),
    }),
    {
      name: 'ai-settings-storage',
    }
  )
);
