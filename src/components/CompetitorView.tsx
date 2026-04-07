import React from 'react';
import { analyzeCompetitor, CompetitorAnalysis } from '@/services/geminiService';
import { Search, Loader2, Activity, TrendingUp, Users, Target, ShieldAlert, Zap, AlertTriangle, CheckCircle2 } from 'lucide-react';

export function CompetitorView() {
  const [query, setQuery] = React.useState('');
  const [isSearching, setIsSearching] = React.useState(false);
  const [analysis, setAnalysis] = React.useState<CompetitorAnalysis | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    
    setIsSearching(true);
    try {
      const result = await analyzeCompetitor(query);
      setAnalysis(result);
    } catch (error) {
      console.error(error);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-white">Competitor Analysis</h1>
        <p className="text-gray-400">Analyze a competitor's channel or video to uncover their strategy and traffic metrics.</p>
      </div>

      <form onSubmit={handleSearch} className="relative">
        <div className="relative flex items-center">
          <Search className="absolute left-4 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter a channel name or video URL (e.g., 'MrBeast', 'https://youtube.com/...')"
            className="w-full bg-[#18181b] border border-[#27272a] text-white rounded-xl py-4 pl-12 pr-32 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition-all"
          />
          <button
            type="submit"
            disabled={isSearching || !query.trim()}
            className="absolute right-2 bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Analyze'}
          </button>
        </div>
      </form>

      {isSearching && (
        <div className="flex flex-col items-center justify-center py-20 space-y-4 text-gray-400">
          <Loader2 className="w-10 h-10 animate-spin text-red-500" />
          <p>Analyzing competitor data and searching the web...</p>
        </div>
      )}

      {analysis && !isSearching && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          
          {/* Header */}
          <div className="flex items-center gap-4 border-b border-[#27272a] pb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-red-900 rounded-full flex items-center justify-center text-white text-2xl font-bold">
              {analysis.channelName.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">{analysis.channelName}</h2>
              <p className="text-gray-400 flex items-center gap-2">
                <Activity className="w-4 h-4" /> Competitor Intelligence Report
              </p>
            </div>
          </div>

          {/* Traffic Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-6">
              <div className="flex items-center gap-3 text-gray-400 mb-2">
                <TrendingUp className="w-5 h-5 text-green-400" />
                <span className="font-medium">Est. Views/Month</span>
              </div>
              <p className="text-2xl font-bold text-white">{analysis.estimatedTraffic.viewsPerMonth}</p>
            </div>
            
            <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-6">
              <div className="flex items-center gap-3 text-gray-400 mb-2">
                <Users className="w-5 h-5 text-blue-400" />
                <span className="font-medium">Subscriber Growth</span>
              </div>
              <p className="text-2xl font-bold text-white">{analysis.estimatedTraffic.subscriberGrowth}</p>
            </div>

            <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-6">
              <div className="flex items-center gap-3 text-gray-400 mb-2">
                <Target className="w-5 h-5 text-purple-400" />
                <span className="font-medium">Engagement Rate</span>
              </div>
              <p className="text-2xl font-bold text-white">{analysis.estimatedTraffic.engagementRate}</p>
            </div>
          </div>

          {/* Content Strategy */}
          <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-6 space-y-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-500" />
              Content Strategy
            </h3>
            <p className="text-gray-300 leading-relaxed">
              {analysis.contentStrategy}
            </p>
          </div>

          {/* SWOT Analysis */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Strengths */}
            <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-6 space-y-4">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-500" />
                Strengths
              </h3>
              <ul className="space-y-3">
                {analysis.swot.strengths.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-gray-300 text-sm">
                    <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-green-500 flex-shrink-0"></div>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Weaknesses */}
            <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-6 space-y-4">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-500" />
                Weaknesses
              </h3>
              <ul className="space-y-3">
                {analysis.swot.weaknesses.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-gray-300 text-sm">
                    <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0"></div>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Opportunities */}
            <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-6 space-y-4">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-500" />
                Opportunities
              </h3>
              <ul className="space-y-3">
                {analysis.swot.opportunities.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-gray-300 text-sm">
                    <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0"></div>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Threats */}
            <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-6 space-y-4">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-orange-500" />
                Threats
              </h3>
              <ul className="space-y-3">
                {analysis.swot.threats.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-gray-300 text-sm">
                    <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-orange-500 flex-shrink-0"></div>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
