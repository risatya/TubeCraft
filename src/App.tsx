/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Sidebar } from './components/Sidebar';
import { ResearchView } from './components/ResearchView';
import { IdeasView } from './components/IdeasView';
import { OutlineView } from './components/OutlineView';
import { CompetitorView } from './components/CompetitorView';
import { VideoAnalyzerView } from './components/VideoAnalyzerView';
import { VideoIdea } from './services/geminiService';

export default function App() {
  const [activeTab, setActiveTab] = React.useState('research');
  const [selectedKeyword, setSelectedKeyword] = React.useState('');
  const [selectedIdea, setSelectedIdea] = React.useState<VideoIdea | null>(null);

  const handleGenerateIdeas = (keyword: string) => {
    setSelectedKeyword(keyword);
    setActiveTab('ideas');
  };

  const handleGenerateOutline = (idea: VideoIdea) => {
    setSelectedIdea(idea);
    setActiveTab('outlines');
  };

  return (
    <div className="flex h-screen bg-[#09090b] text-white font-sans overflow-hidden">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 overflow-y-auto p-8 md:p-12">
        {activeTab === 'research' && (
          <ResearchView onGenerateIdeas={handleGenerateIdeas} />
        )}
        {activeTab === 'ideas' && (
          <IdeasView keyword={selectedKeyword} onGenerateOutline={handleGenerateOutline} />
        )}
        {activeTab === 'outlines' && (
          <OutlineView idea={selectedIdea} />
        )}
        {activeTab === 'competitor' && (
          <CompetitorView />
        )}
        {activeTab === 'video-analyzer' && (
          <VideoAnalyzerView />
        )}
      </main>
    </div>
  );
}

