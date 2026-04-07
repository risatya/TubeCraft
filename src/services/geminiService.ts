import { GoogleGenAI, Type, Schema } from "@google/genai";
import { jsonrepair } from "jsonrepair";
import OpenAI from "openai";
import Anthropic from "@anthropic-ai/sdk";
import { useSettingsStore } from "../store/settingsStore";

// Initialize the Gemini API client
// The API key is automatically injected by the AI Studio environment
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function callAI(
  prompt: string, 
  systemInstruction: string, 
  schema: any, 
  useSearch: boolean = false,
  modelOverride: string = "gemini-3.1-pro-preview"
): Promise<string> {
  const settings = useSettingsStore.getState();
  
  if (settings.provider === 'openai' || settings.provider === 'groq') {
    const apiKey = settings.provider === 'openai' ? settings.openaiKey : settings.groqKey;
    const model = settings.provider === 'openai' ? settings.openaiModel : settings.groqModel;
    const baseURL = settings.provider === 'groq' ? "https://api.groq.com/openai/v1" : undefined;
    
    if (!apiKey) throw new Error(`Please enter your ${settings.provider === 'openai' ? 'OpenAI' : 'Groq'} API Key in settings.`);
    
    const client = new OpenAI({ apiKey, baseURL, dangerouslyAllowBrowser: true });
    
    // Append schema to prompt to enforce JSON structure
    const promptWithSchema = `${prompt}\n\nIMPORTANT: You MUST return the response strictly as a JSON object matching this schema:\n${JSON.stringify(schema, null, 2)}`;
    
    const response = await client.chat.completions.create({
      model: model,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemInstruction + " ALWAYS return valid JSON." },
        { role: "user", content: promptWithSchema }
      ]
    });
    return response.choices[0]?.message?.content || "{}";
    
  } else if (settings.provider === 'anthropic') {
    if (!settings.anthropicKey) throw new Error("Please enter your Anthropic API Key in settings.");
    
    const client = new Anthropic({ apiKey: settings.anthropicKey, dangerouslyAllowBrowser: true });
    
    const promptWithSchema = `${prompt}\n\nIMPORTANT: You MUST return the response strictly as a JSON object matching this schema:\n${JSON.stringify(schema, null, 2)}`;
    
    const response = await client.messages.create({
      model: settings.anthropicModel,
      max_tokens: 8192,
      system: systemInstruction + " ALWAYS return valid JSON.",
      messages: [{ role: "user", content: promptWithSchema }]
    });
    return response.content[0].type === 'text' ? response.content[0].text : "{}";
    
  } else {
    // Default to Gemini
    const geminiClient = settings.geminiKey ? new GoogleGenAI({ apiKey: settings.geminiKey }) : ai;
    const config: any = {
      responseMimeType: "application/json",
      responseSchema: schema,
      systemInstruction: systemInstruction,
    };
    
    if (useSearch) {
      config.tools = [{ googleSearch: {} }];
    }
    
    // Use pro model for complex tasks or if search is requested
    const finalModel = useSearch ? "gemini-3.1-pro-preview" : modelOverride;
    if (finalModel.includes("pro")) {
      config.maxOutputTokens = 8192;
    }

    const response = await geminiClient.models.generateContent({
      model: finalModel,
      contents: prompt,
      config,
    });
    return response.text || "{}";
  }
}

export interface KeywordData {
  keyword: string;
  searchVolume: 'High' | 'Medium' | 'Low';
  competition: 'High' | 'Medium' | 'Low';
  relevance: number; // 1-100
}

export interface VideoIdea {
  id: string;
  title: string;
  hook: string;
  thumbnailConcept: string;
  targetAudience: string;
  estimatedDuration: string;
}

export interface ContentOutline {
  title: string;
  sections: {
    heading: string;
    bulletPoints: string[];
    estimatedTime: string;
  }[];
  callToAction: string;
}

export interface CompetitorAnalysis {
  channelName: string;
  estimatedTraffic: {
    viewsPerMonth: string;
    subscriberGrowth: string;
    engagementRate: string;
  };
  contentStrategy: string;
  swot: {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  };
}

export interface TranscriptLine {
  timestamp: string;
  text: string;
}

export interface VideoAnalysis {
  title: string;
  originalTranscript: TranscriptLine[];
  highRetentionScript: TranscriptLine[];
  keywords: string[];
  tags: string[];
}

export async function researchKeywords(topic: string): Promise<KeywordData[]> {
  const prompt = `Generate a list of 10 highly relevant YouTube keywords for the topic: "${topic}". 
  Provide estimated search volume (High, Medium, Low), competition level (High, Medium, Low), and a relevance score (1-100).`;
  
  const systemInstruction = "You are an expert YouTube SEO strategist. Provide realistic and highly actionable keyword data.";
  
  const schema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        keyword: { type: Type.STRING },
        searchVolume: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] },
        competition: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] },
        relevance: { type: Type.INTEGER },
      },
      required: ["keyword", "searchVolume", "competition", "relevance"],
    },
  };

  try {
    const rawText = await callAI(prompt, systemInstruction, schema, false, "gemini-3-flash-preview");
    const repairedJson = jsonrepair(rawText);
    return JSON.parse(repairedJson);
  } catch (e) {
    console.error("Failed to parse keywords", e);
    return [];
  }
}

export async function generateVideoIdeas(keyword: string): Promise<VideoIdea[]> {
  const prompt = `Generate 5 viral YouTube video ideas based on the keyword: "${keyword}".
  Include a catchy title, a strong hook (first 5 seconds), a thumbnail concept, target audience, and estimated duration.`;
  
  const systemInstruction = "You are a master YouTube producer known for creating viral, highly engaging content.";
  
  const schema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        id: { type: Type.STRING, description: "A unique short ID for this idea" },
        title: { type: Type.STRING },
        hook: { type: Type.STRING },
        thumbnailConcept: { type: Type.STRING },
        targetAudience: { type: Type.STRING },
        estimatedDuration: { type: Type.STRING },
      },
      required: ["id", "title", "hook", "thumbnailConcept", "targetAudience", "estimatedDuration"],
    },
  };

  try {
    const rawText = await callAI(prompt, systemInstruction, schema, false, "gemini-3-flash-preview");
    const repairedJson = jsonrepair(rawText);
    return JSON.parse(repairedJson);
  } catch (e) {
    console.error("Failed to parse video ideas", e);
    return [];
  }
}

export async function generateOutline(idea: VideoIdea): Promise<ContentOutline | null> {
  const prompt = `Create a detailed YouTube video outline for the following idea:
  Title: ${idea.title}
  Hook: ${idea.hook}
  Target Audience: ${idea.targetAudience}
  
  Provide a structured outline with sections, bullet points for each section, estimated time per section, and a strong Call to Action at the end.`;
  
  const systemInstruction = "You are an expert YouTube scriptwriter. Create engaging, well-paced, and highly retentive outlines.";
  
  const schema = {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      sections: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            heading: { type: Type.STRING },
            bulletPoints: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            estimatedTime: { type: Type.STRING },
          },
          required: ["heading", "bulletPoints", "estimatedTime"]
        }
      },
      callToAction: { type: Type.STRING },
    },
    required: ["title", "sections", "callToAction"]
  };

  try {
    const rawText = await callAI(prompt, systemInstruction, schema, false, "gemini-3.1-pro-preview");
    const repairedJson = jsonrepair(rawText);
    return JSON.parse(repairedJson);
  } catch (e) {
    console.error("Failed to parse outline", e);
    return null;
  }
}

export async function analyzeCompetitor(query: string): Promise<CompetitorAnalysis | null> {
  const prompt = `Analyze the YouTube competitor based on this channel name or video URL: "${query}". 
  Use Google Search to find recent information about their channel performance, content style, and audience reception.
  Provide estimated traffic metrics, their overall content strategy, and a detailed SWOT analysis.`;
  
  const systemInstruction = "You are an expert YouTube strategist and data analyst. Provide realistic, data-driven insights based on search results.";
  
  const schema = {
    type: Type.OBJECT,
    properties: {
      channelName: { type: Type.STRING },
      estimatedTraffic: {
        type: Type.OBJECT,
        properties: {
          viewsPerMonth: { type: Type.STRING, description: "e.g., '1.2M views'" },
          subscriberGrowth: { type: Type.STRING, description: "e.g., '+15k/month'" },
          engagementRate: { type: Type.STRING, description: "e.g., 'High (5-7%)'" }
        },
        required: ["viewsPerMonth", "subscriberGrowth", "engagementRate"]
      },
      contentStrategy: { type: Type.STRING },
      swot: {
        type: Type.OBJECT,
        properties: {
          strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
          weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
          opportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
          threats: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["strengths", "weaknesses", "opportunities", "threats"]
      }
    },
    required: ["channelName", "estimatedTraffic", "contentStrategy", "swot"]
  };

  try {
    const rawText = await callAI(prompt, systemInstruction, schema, true, "gemini-3.1-pro-preview");
    const repairedJson = jsonrepair(rawText);
    return JSON.parse(repairedJson);
  } catch (e) {
    console.error("Failed to parse competitor analysis", e);
    return null;
  }
}

export async function analyzeVideo(url: string): Promise<VideoAnalysis | null> {
  const prompt = `Analyze this YouTube video URL: "${url}". 
  1. Extract the EXACT, FULL, word-for-word original transcript of the video across its ENTIRE timeline, from 00:00 to the very last second. DO NOT stop halfway. DO NOT summarize, paraphrase, or truncate. It MUST be 100% identical to the original video's spoken words. Include timestamps (e.g., 00:00, 01:15) for every few sentences.
  2. Detect the language of the video. You MUST write the 'highRetentionScript' in the EXACT SAME LANGUAGE as the original video.
  3. Rewrite the transcript into a highly engaging, high-retention script for a new video. You MUST structure the script using one of these proven frameworks: AIDA (Attention, Interest, Desire, Action), Storytelling, or PAS (Problem, Agitation, Solution). 
  CRITICAL: The 'highRetentionScript' MUST cover the ENTIRE duration of the original video. Do not stop early. Expand on the points, add engaging transitions, and ensure the suggested timeline/timestamps reflect a full-length video comparable to the original.
  4. Extract the main SEO keywords targeted by this video.
  5. Extract the specific tags used by this video.
  Use Google Search to gather metadata, summaries, or transcripts of the video if needed.`;

  const systemInstruction = "You are an expert YouTube scriptwriter and SEO specialist. You MUST extract the EXACT FULL transcript from the very beginning to the VERY END of the video without skipping or changing any words. DO NOT STOP HALFWAY. Ensure the rewritten script matches the language of the original video perfectly, strictly applies AIDA/Storytelling/PAS frameworks, and has a total duration/length exactly comparable to the original video.";

  const schema = {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING, description: "The title of the video" },
      originalTranscript: {
        type: Type.ARRAY,
        description: "The EXACT, FULL, unsummarized, word-for-word original transcript of the video with timestamps. MUST cover the entire video from start to finish.",
        items: {
          type: Type.OBJECT,
          properties: {
            timestamp: { type: Type.STRING, description: "e.g., '00:00'" },
            text: { type: Type.STRING }
          },
          required: ["timestamp", "text"]
        }
      },
      highRetentionScript: {
        type: Type.ARRAY,
        description: "A rewritten, highly engaging script based on the video's content, optimized for high audience retention using AIDA, Storytelling, or PAS frameworks. MUST match the original video's duration in length and cover the entire topic. Includes suggested timestamps. MUST BE IN THE SAME LANGUAGE AS THE ORIGINAL VIDEO.",
        items: {
          type: Type.OBJECT,
          properties: {
            timestamp: { type: Type.STRING, description: "e.g., '00:00'" },
            text: { type: Type.STRING }
          },
          required: ["timestamp", "text"]
        }
      },
      keywords: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Main keywords used in the video" },
      tags: { type: Type.ARRAY, items: { type: Type.STRING }, description: "YouTube tags used for the video" }
    },
    required: ["title", "originalTranscript", "highRetentionScript", "keywords", "tags"]
  };

  let rawText = "{}";
  try {
    rawText = await callAI(prompt, systemInstruction, schema, true, "gemini-3.1-pro-preview");
  } catch (error: any) {
    console.error("API Error:", error);
    throw error; // Re-throw to be handled by the UI
  }

  try {
    const repairedJson = jsonrepair(rawText);
    return JSON.parse(repairedJson);
  } catch (e: any) {
    console.error("Failed to parse video analysis", e);
    throw new Error("Failed to parse the analysis. The video might be too long, causing the response to be cut off.");
  }
}
