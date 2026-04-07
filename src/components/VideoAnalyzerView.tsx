import React, { useState } from 'react';
import { analyzeVideo, VideoAnalysis } from '@/services/geminiService';
import { Search, Loader2, Video, Key, Hash, FileText, CheckCircle2, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

export function VideoAnalyzerView() {
  const [url, setUrl] = React.useState('');
  const [isAnalyzing, setIsAnalyzing] = React.useState(false);
  const [analysis, setAnalysis] = React.useState<VideoAnalysis | null>(null);
  const [activeScriptTab, setActiveScriptTab] = React.useState<'original' | 'rewritten'>('rewritten');
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    
    setIsAnalyzing(true);
    setErrorMsg(null);
    try {
      const result = await analyzeVideo(url);
      setAnalysis(result);
    } catch (error: any) {
      console.error(error);
      setErrorMsg(error.message || "An error occurred while analyzing the video.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-white">Video Analyzer</h1>
        <p className="text-gray-400">Extract transcripts, rewrite into high-retention scripts, and uncover hidden tags & keywords.</p>
      </div>

      <form onSubmit={handleAnalyze} className="relative">
        <div className="relative flex items-center">
          <Video className="absolute left-4 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste a YouTube Video URL here..."
            className="w-full bg-[#18181b] border border-[#27272a] text-white rounded-xl py-4 pl-12 pr-32 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition-all"
          />
          <button
            type="submit"
            disabled={isAnalyzing || !url.trim()}
            className="absolute right-2 bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Extract'}
          </button>
        </div>
      </form>

      {errorMsg && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl flex items-center gap-3">
          <Zap className="w-5 h-5 flex-shrink-0" />
          <p>{errorMsg}</p>
        </div>
      )}

      {isAnalyzing && (
        <div className="flex flex-col items-center justify-center py-20 space-y-4 text-gray-400">
          <Loader2 className="w-10 h-10 animate-spin text-red-500" />
          <p>Analyzing timeline, extracting transcript, and rewriting script...</p>
        </div>
      )}

      {analysis && !isAnalyzing && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          
          <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-6">
            <h2 className="text-2xl font-bold text-white mb-2">{analysis.title}</h2>
            <div className="flex items-center gap-2 text-sm text-green-400 font-medium">
              <CheckCircle2 className="w-4 h-4" /> Successfully extracted and analyzed
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Keywords */}
            <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-6 space-y-4">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <Key className="w-5 h-5 text-yellow-500" />
                Targeted Keywords
              </h3>
              <div className="flex flex-wrap gap-2">
                {analysis.keywords.map((kw, idx) => (
                  <span key={idx} className="bg-[#27272a] text-gray-300 px-3 py-1.5 rounded-lg text-sm font-medium">
                    {kw}
                  </span>
                ))}
              </div>
            </div>

            {/* Tags */}
            <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-6 space-y-4">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <Hash className="w-5 h-5 text-blue-500" />
                Extracted Tags
              </h3>
              <div className="flex flex-wrap gap-2">
                {analysis.tags.map((tag, idx) => (
                  <span key={idx} className="bg-blue-500/10 text-blue-400 border border-blue-500/20 px-3 py-1.5 rounded-lg text-sm font-medium">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Scripts Section */}
          <div className="bg-[#18181b] border border-[#27272a] rounded-xl overflow-hidden flex flex-col">
            <div className="bg-[#27272a] px-6 py-4 border-b border-[#3f3f46] flex items-center gap-6">
              <button 
                onClick={() => setActiveScriptTab('original')}
                className={cn("flex items-center gap-2 font-semibold transition-colors", activeScriptTab === 'original' ? "text-white" : "text-gray-400 hover:text-gray-200")}
              >
                <FileText className="w-5 h-5" />
                Original Transcript
              </button>
              <button 
                onClick={() => setActiveScriptTab('rewritten')}
                className={cn("flex items-center gap-2 font-semibold transition-colors", activeScriptTab === 'rewritten' ? "text-red-500" : "text-gray-400 hover:text-gray-200")}
              >
                <Zap className="w-5 h-5" />
                High-Retention Script
              </button>
            </div>
            <div className="p-6 bg-[#18181b] max-h-[600px] overflow-y-auto">
              <div className="space-y-6">
                {(activeScriptTab === 'original' ? analysis.originalTranscript : analysis.highRetentionScript).map((line, idx) => (
                  <div key={idx} className="flex gap-4 group">
                    <div className="w-16 flex-shrink-0 text-sm font-mono text-gray-500 pt-1 group-hover:text-red-400 transition-colors">
                      {line.timestamp}
                    </div>
                    <div className="flex-1 text-gray-300 leading-relaxed">
                      {line.text}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
