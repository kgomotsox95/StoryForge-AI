
import React, { useState } from 'react';
import { gemini } from '../services/gemini';
import { AppTemplate, HistoryItem, GenerationConfig } from '../types';

interface Props {
  config: GenerationConfig;
  onComplete: (item: HistoryItem) => void;
}

const TextToImageTemplate: React.FC<Props> = ({ config, onComplete }) => {
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    try {
      const imageUrl = await gemini.textToImage(prompt, config);
      setResult(imageUrl);
      onComplete({
        id: Date.now().toString(),
        template: AppTemplate.TEXT_TO_IMAGE,
        timestamp: Date.now(),
        input: prompt,
        output: { imageUrl, text: prompt }
      });
    } catch (err) {
      console.error(err);
      alert("Failed to generate image. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <label className="block text-sm font-bold text-slate-400 uppercase tracking-widest">
          Describe your scene
        </label>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={`e.g., A futuristic laboratory with glowing blue interfaces, ${config.style.toLowerCase()} style...`}
          className="w-full bg-slate-900/50 border border-white/10 rounded-2xl p-4 text-slate-100 h-32 focus:ring-2 focus:ring-blue-500/50 focus:border-transparent outline-none transition-all placeholder:text-slate-600"
        />
        <button
          onClick={handleGenerate}
          disabled={loading || !prompt}
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 text-white font-bold py-4 rounded-2xl shadow-xl shadow-blue-500/20 transition-all flex items-center justify-center gap-2 group"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <i className="fa-solid fa-wand-magic-sparkles group-hover:scale-110 transition-transform"></i>
              Render {config.style} Scene
            </>
          )}
        </button>
      </div>

      {result && (
        <div className="space-y-4 animate-in zoom-in-95 duration-500">
          <div className="relative group">
            <img 
              src={result} 
              alt="Generated" 
              className="w-full aspect-video object-cover rounded-2xl shadow-2xl border border-white/10" 
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-2xl">
              <a href={result} download={`story-scene.${config.imageSize.toLowerCase()}.png`} className="bg-white text-slate-900 px-6 py-2 rounded-full font-bold">
                Download
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TextToImageTemplate;
