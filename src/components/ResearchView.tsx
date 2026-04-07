import React from 'react';
import { Search, Loader2, TrendingUp, BarChart2, Target, ArrowRight } from 'lucide-react';
import { researchKeywords, KeywordData } from '@/services/geminiService';
import { cn } from '@/lib/utils';

interface ResearchViewProps {
  onGenerateIdeas: (keyword: string) => void;
}

export function ResearchView({ onGenerateIdeas }: ResearchViewProps) {
  const [topic, setTopic] = React.useState('');
  const [isSearching, setIsSearching] = React.useState(false);
  const [keywords, setKeywords] = React.useState<KeywordData[]>([]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    
    setIsSearching(true);
    try {
      const results = await researchKeywords(topic);
      setKeywords(results);
    } catch (error) {
      console.error(error);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-white">Keyword Research</h1>
        <p className="text-gray-400">Discover high-potential topics and keywords for your next video.</p>
      </div>

      <form onSubmit={handleSearch} className="relative">
        <div className="relative flex items-center">
          <Search className="absolute left-4 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Enter a broad topic (e.g., 'React Native Tutorial', 'Minimalist Desk Setup')"
            className="w-full bg-[#18181b] border border-[#27272a] text-white rounded-xl py-4 pl-12 pr-32 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition-all"
          />
          <button
            type="submit"
            disabled={isSearching || !topic.trim()}
            className="absolute right-2 bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Search'}
          </button>
        </div>
      </form>

      {keywords.length > 0 && (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <h2 className="text-xl font-semibold text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-red-500" />
            Top Keyword Opportunities
          </h2>
          
          <div className="grid gap-4">
            {keywords.map((kw, idx) => (
              <div 
                key={idx} 
                className="bg-[#18181b] border border-[#27272a] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#3f3f46] transition-colors"
              >
                <div className="space-y-1">
                  <h3 className="text-lg font-medium text-white">{kw.keyword}</h3>
                  <div className="flex items-center gap-4 text-sm text-gray-400">
                    <span className="flex items-center gap-1">
                      <BarChart2 className="w-4 h-4" />
                      Vol: <span className={cn(
                        "font-medium",
                        kw.searchVolume === 'High' ? "text-green-400" : kw.searchVolume === 'Medium' ? "text-yellow-400" : "text-gray-400"
                      )}>{kw.searchVolume}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <Target className="w-4 h-4" />
                      Comp: <span className={cn(
                        "font-medium",
                        kw.competition === 'Low' ? "text-green-400" : kw.competition === 'Medium' ? "text-yellow-400" : "text-red-400"
                      )}>{kw.competition}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      Score: <span className="text-white font-medium">{kw.relevance}/100</span>
                    </span>
                  </div>
                </div>
                
                <button
                  onClick={() => onGenerateIdeas(kw.keyword)}
                  className="flex items-center justify-center gap-2 bg-[#27272a] hover:bg-[#3f3f46] text-white px-4 py-2 rounded-lg font-medium transition-colors text-sm whitespace-nowrap"
                >
                  Generate Ideas
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
