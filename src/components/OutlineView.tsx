import React from 'react';
import { generateOutline, ContentOutline, VideoIdea } from '@/services/geminiService';
import { Loader2, FileText, Clock, CheckCircle2, ChevronRight } from 'lucide-react';

interface OutlineViewProps {
  idea: VideoIdea | null;
}

export function OutlineView({ idea }: OutlineViewProps) {
  const [outline, setOutline] = React.useState<ContentOutline | null>(null);
  const [isGenerating, setIsGenerating] = React.useState(false);

  React.useEffect(() => {
    if (idea) {
      handleGenerate();
    }
  }, [idea]);

  const handleGenerate = async () => {
    if (!idea) return;
    setIsGenerating(true);
    try {
      const result = await generateOutline(idea);
      setOutline(result);
    } catch (error) {
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  if (!idea) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-4">
        <FileText className="w-16 h-16 opacity-20" />
        <p>Select a video idea from the Ideas tab to generate an outline.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="space-y-4">
        <div className="inline-flex items-center gap-2 text-sm text-red-400 font-medium bg-red-400/10 px-3 py-1 rounded-full">
          <FileText className="w-4 h-4" />
          Script Outline
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white leading-tight">
          {idea.title}
        </h1>
        <p className="text-xl text-gray-400">
          Target: {idea.targetAudience} • Est. {idea.estimatedDuration}
        </p>
      </div>

      {isGenerating ? (
        <div className="space-y-6">
          <div className="flex items-center gap-3 text-gray-400 bg-[#18181b] p-6 rounded-xl border border-[#27272a]">
            <Loader2 className="w-5 h-5 animate-spin text-red-500" />
            Crafting the perfect script outline...
          </div>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-[#18181b] border border-[#27272a] rounded-xl p-6 animate-pulse">
                <div className="h-6 bg-[#27272a] rounded w-1/3 mb-4"></div>
                <div className="space-y-2">
                  <div className="h-4 bg-[#27272a] rounded w-full"></div>
                  <div className="h-4 bg-[#27272a] rounded w-5/6"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : outline ? (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          
          <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-6 space-y-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <ChevronRight className="w-5 h-5 text-red-500" />
              The Hook (0:00 - 0:30)
            </h3>
            <p className="text-gray-300 text-lg italic border-l-2 border-red-500 pl-4 py-1 bg-red-500/5 rounded-r-lg">
              "{idea.hook}"
            </p>
          </div>

          <div className="space-y-6">
            {outline.sections.map((section, idx) => (
              <div key={idx} className="bg-[#18181b] border border-[#27272a] rounded-xl p-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-[#27272a]"></div>
                <div className="flex items-start justify-between gap-4 mb-4">
                  <h3 className="text-xl font-bold text-white flex items-center gap-3">
                    <span className="flex items-center justify-center w-8 h-8 rounded-full bg-[#27272a] text-sm text-gray-400">
                      {idx + 1}
                    </span>
                    {section.heading}
                  </h3>
                  <span className="flex items-center gap-1.5 text-sm text-gray-400 bg-[#27272a] px-3 py-1 rounded-full whitespace-nowrap">
                    <Clock className="w-4 h-4" />
                    {section.estimatedTime}
                  </span>
                </div>
                
                <ul className="space-y-3 ml-11">
                  {section.bulletPoints.map((point, pIdx) => (
                    <li key={pIdx} className="flex items-start gap-3 text-gray-300">
                      <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0"></div>
                      <span className="leading-relaxed">{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="bg-gradient-to-br from-[#18181b] to-red-950/20 border border-red-900/30 rounded-xl p-8 text-center space-y-4">
            <h3 className="text-xl font-bold text-white flex items-center justify-center gap-2">
              <CheckCircle2 className="w-6 h-6 text-red-500" />
              Call to Action
            </h3>
            <p className="text-gray-300 text-lg max-w-2xl mx-auto">
              {outline.callToAction}
            </p>
          </div>

        </div>
      ) : null}
    </div>
  );
}
