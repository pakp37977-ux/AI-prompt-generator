import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Zap, 
  Globe, 
  Smartphone, 
  Gamepad2, 
  Copy, 
  Trash2, 
  Loader2, 
  Check, 
  Terminal,
  Cpu,
  ArrowRight
} from 'lucide-react';
import { GoogleGenAI, Type } from '@google/genai';

// Initialize Gemini API
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

interface Step {
  title: string;
  prompt: string;
}

type ProjectType = 'web' | 'mobile' | 'game';

export default function App() {
  const [projectType, setProjectType] = useState<ProjectType>('web');
  const [description, setDescription] = useState('');
  const [steps, setSteps] = useState<Step[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedStepIndex, setCopiedStepIndex] = useState<number | null>(null);

  const generatePrompts = useCallback(async () => {
    if (!description.trim() || isGenerating) return;

    setIsGenerating(true);
    setSteps([]);
    
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `I want to build a ${projectType} application. Description: ${description}`,
        config: {
          systemInstruction: `You are a senior full-stack developer and expert prompt engineer. 
          Your task is to generate a sequence of 4 high-quality, structured AI prompts that a user can use in a code generator (like AI Studio or v0) to build their app step-by-step.
          
          The 4 steps must be:
          1. UI/Scaffolding: Core layout, theme, and basic structure.
          2. Core Functionality: State management and primary user interactions.
          3. Logic/Advanced Features: Data processing, complex interactions, or simulated APIs.
          4. Polish & UX: Animations, responsiveness, and fine-tuning.
          
          Format the response as a JSON array of 4 objects, each with 'title' and 'prompt' keys. 
          Make the prompts authoritative, detailed, and technically accurate. Use modern tech stacks (React, Tailwind, Lucide, Framer Motion) as the default assumption.`,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                prompt: { type: Type.STRING }
              },
              required: ['title', 'prompt']
            }
          }
        },
      });

      const result = JSON.parse(response.text);
      setSteps(result);
    } catch (error) {
      console.error("Generation failed:", error);
      alert("Failed to generate prompts. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  }, [description, projectType, isGenerating]);

  const copyToClipboard = (text: string, index: number | 'all') => {
    navigator.clipboard.writeText(text);
    if (index === 'all') {
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2000);
    } else {
      setCopiedStepIndex(index);
      setTimeout(() => setCopiedStepIndex(null), 2000);
    }
  };

  const clearAll = () => {
    setSteps([]);
    setDescription('');
  };

  const allPromptsText = steps.map((s, i) => `STEP ${i + 1}: ${s.title}\n\n${s.prompt}`).join('\n\n---\n\n');

  return (
    <div className="min-h-screen flex flex-col items-center bg-[#0A0A0A] text-[#EDEDED] p-4 md:p-8 selection:bg-blue-500/30">
      {/* Header */}
      <motion.header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-4xl flex items-center justify-between mb-12"
      >
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg shadow-lg shadow-blue-900/20">
            <Cpu className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-semibold tracking-tight">AI Builder <span className="text-blue-500 font-normal">Prompt Gen</span></h1>
        </div>
        <div className="hidden md:block text-xs font-mono text-zinc-500 uppercase tracking-widest">
          Precision Engineering v1.0
        </div>
      </motion.header>

      <main className="w-full max-w-4xl flex flex-col gap-8 flex-1">
        {/* Input Section */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-6 md:p-8 shadow-2xl backdrop-blur-xl"
        >
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap gap-3">
              {[
                { id: 'web', icon: Globe, label: 'Web App' },
                { id: 'mobile', icon: Smartphone, label: 'Mobile App' },
                { id: 'game', icon: Gamepad2, label: 'Game' },
              ].map((type) => (
                <button
                  key={type.id}
                  onClick={() => setProjectType(type.id as ProjectType)}
                  className={`flex items-center gap-2 px-6 py-3 rounded-2xl transition-all duration-300 font-medium ${
                    projectType === type.id 
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20 scale-105' 
                      : 'bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
                  }`}
                >
                  <type.icon className="w-4 h-4" />
                  {type.label}
                </button>
              ))}
            </div>

            <div className="relative group">
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your project (e.g., A minimalist task manager with drag-and-drop...)"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-5 md:p-6 text-lg md:text-xl min-h-[160px] focus:outline-none focus:border-blue-500/50 transition-colors placeholder:text-zinc-700 resize-none"
              />
              <div className="absolute bottom-4 right-4 flex gap-2">
                {description && (
                  <button 
                    onClick={clearAll}
                    className="p-2 text-zinc-500 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
                <button
                  onClick={generatePrompts}
                  disabled={!description.trim() || isGenerating}
                  className="bg-white text-black px-6 py-2.5 rounded-xl font-semibold flex items-center gap-2 hover:bg-blue-500 hover:text-white disabled:opacity-50 disabled:hover:bg-white disabled:hover:text-black transition-all active:scale-95 group shadow-xl"
                >
                  {isGenerating ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      Generate
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Output Section */}
        <AnimatePresence mode="wait">
          {steps.length > 0 ? (
            <motion.div 
              key="output"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="flex flex-col gap-6 mb-12"
            >
              <div className="flex items-center justify-between px-4">
                <div className="flex items-center gap-2 text-zinc-500">
                  <Terminal className="w-4 h-4" />
                  <span className="text-sm font-mono uppercase tracking-wider">Step-by-Step Blueprint</span>
                </div>
                <button
                  onClick={() => copyToClipboard(allPromptsText, 'all')}
                  className="flex items-center gap-2 text-sm text-blue-500 hover:text-blue-400 transition-colors font-medium"
                >
                  {copiedAll ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copiedAll ? 'Copied Full Plan' : 'Copy All Steps'}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {steps.map((step, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className="group relative bg-zinc-900 border border-zinc-800 rounded-3xl p-6 flex flex-col gap-4 hover:border-zinc-700 transition-colors h-full"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-mono text-blue-500 border border-zinc-700">
                          0{index + 1}
                        </span>
                        <h3 className="font-semibold text-zinc-200">{step.title}</h3>
                      </div>
                      <button
                        onClick={() => copyToClipboard(step.prompt, index)}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all text-xs font-medium ${
                          copiedStepIndex === index 
                            ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-500' 
                            : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-blue-500 hover:border-blue-500/50'
                        }`}
                      >
                        {copiedStepIndex === index ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy Step</span>
                          </>
                        )}
                      </button>
                    </div>
                    <div className="flex-1 overflow-y-auto max-h-[200px] font-mono text-sm leading-relaxed text-zinc-400 py-2 pr-2">
                      {step.prompt}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ) : isGenerating ? (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-20 gap-4"
            >
              <div className="relative">
                <div className="absolute inset-0 bg-blue-500 blur-2xl opacity-20 animate-pulse" />
                <Loader2 className="w-12 h-12 text-blue-600 animate-spin relative z-10" />
              </div>
              <p className="text-zinc-500 font-mono text-sm animate-pulse">Architecting your solution...</p>
            </motion.div>
          ) : (
            <motion.div 
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-20 text-center gap-4 opacity-30 px-6"
            >
              <Zap className="w-12 h-12 text-zinc-500" />
              <div>
                <p className="text-xl font-medium">Ready to generate</p>
                <p className="text-sm">Describe your idea above to begin architectural planning</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="py-8 text-zinc-600 text-xs font-mono tracking-tighter text-center uppercase">
        Engineered for intelligent code generation &bull; Built with Gemini 3
      </footer>
    </div>
  );
}
