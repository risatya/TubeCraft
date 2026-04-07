import React, { useState } from 'react';
import { Search, Lightbulb, FileText, Settings, Youtube, Activity, Video } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SettingsModal } from './SettingsModal';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const navItems = [
    { id: 'research', label: 'Keyword Research', icon: Search },
    { id: 'ideas', label: 'Video Ideas', icon: Lightbulb },
    { id: 'outlines', label: 'Content Outlines', icon: FileText },
    { id: 'competitor', label: 'Competitor Analysis', icon: Activity },
    { id: 'video-analyzer', label: 'Video Analyzer', icon: Video },
  ];

  return (
    <aside className="w-64 bg-[#0f0f11] border-r border-[#1f1f23] flex flex-col h-screen text-gray-300">
      <div className="p-6 flex items-center gap-3 text-white">
        <div className="bg-red-600 p-2 rounded-xl">
          <Youtube className="w-6 h-6 text-white" />
        </div>
        <span className="font-bold text-xl tracking-tight">TubeCraft</span>
      </div>
      
      <nav className="flex-1 px-4 space-y-2 mt-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200",
                isActive 
                  ? "bg-[#1f1f23] text-white shadow-sm" 
                  : "hover:bg-[#1f1f23]/50 hover:text-gray-100"
              )}
            >
              <Icon className={cn("w-5 h-5", isActive ? "text-red-500" : "text-gray-400")} />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#1f1f23]">
        <button 
          onClick={() => setIsSettingsOpen(true)}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium hover:bg-[#1f1f23]/50 transition-colors"
        >
          <Settings className="w-5 h-5 text-gray-400" />
          Settings
        </button>
      </div>

      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </aside>
  );
}
