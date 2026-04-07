import React from 'react';
import { generateVideoIdeas, VideoIdea } from '@/services/geminiService';
import { Loader2, Lightbulb, PlayCircle, Image as ImageIcon, Users, Clock, ArrowRight } from 'lucide-react';

interface IdeasViewProps {
  keyword: string;
  onGenerateOutline: (idea: VideoIdea) => void;
}

export function IdeasView({ keyword, onGenerateOutline }: IdeasViewProps) {
  const [ideas, setIdeas] = React.useState<VideoIdea[]>([]);
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [hasGenerated, setHasGenerated] = React.useState(false);

  React.useEffect(() => {
    if (keyword && !hasGenerated) {
      handleGenerate();
    }
  }, [keyword]);

  const handleGenerate = async () => {
    if (!keyword) return;
    setIsGenerating(true);
    try {
      const results = await generateVideoIdeas(keyword);
      setIdeas(results);
      setHasGenerated(true);
    } catch (error) {
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  if (!keyword && !hasGenerated) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-4">
        <Lightbulb className="w-16 h-16 opacity-20" />
        <p>Select a keyword from the Research tab to generate ideas.</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-white">Video Ideas</h1>
          <p className="text-gray-400">
            Concepts generated for: <span className="text-white font-medium px-2 py-1 bg-[#27272a] rounded-md ml-1">{keyword}</span>
          </p>
        </div>
        <button
          onClick={handleGenerate}
          disabled={isGenerating}
          className="bg-[#27272a] hover:bg-[#3f3f46] text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
        >
          {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lightbulb className="w-4 h-4" />}
          Regenerate
        </button>
      </div>

      {isGenerating ? (
        <div className="grid md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-[#18181b] border border-[#27272a] rounded-xl p-6 h-64 animate-pulse">
              <div className="h-6 bg-[#27272a] rounded w-3/4 mb-4"></div>
              <div className="space-y-3">
                <div className="h-4 bg-[#27272a] rounded w-full"></div>
                <div className="h-4 bg-[#27272a] rounded w-5/6"></div>
                <div className="h-4 bg-[#27272a] rounded w-4/6"></div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {ideas.map((idea) => (
            <div key={idea.id} className="bg-[#18181b] border border-[#27272a] rounded-xl p-6 flex flex-col hover:border-[#3f3f46] transition-colors group">
              <h3 className="text-xl font-bold text-white mb-4 leading-tight group-hover:text-red-400 transition-colors">
                {idea.title}
              </h3>
              
              <div className="space-y-4 flex-1">
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                    <PlayCircle className="w-3 h-3" /> The Hook
                  </span>
                  <p className="text-gray-300 text-sm leading-relaxed">{idea.hook}</p>
                </div>
                
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                    <ImageIcon className="w-3 h-3" /> Thumbnail Concept
                  </span>
                  <p className="text-gray-300 text-sm leading-relaxed">{idea.thumbnailConcept}</p>
                </div>

                <div className="flex items-center gap-4 pt-2">
                  <div className="flex items-center gap-1.5 text-xs text-gray-400 bg-[#27272a] px-2.5 py-1 rounded-md">
                    <Users className="w-3.5 h-3.5" />
                    {idea.targetAudience}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-gray-400 bg-[#27272a] px-2.5 py-1 rounded-md">
                    <Clock className="w-3.5 h-3.5" />
                    {idea.estimatedDuration}
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-[#27272a]">
                <button
                  onClick={() => onGenerateOutline(idea)}
                  className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 rounded-lg font-medium transition-colors"
                >
                  Generate Full Outline
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
