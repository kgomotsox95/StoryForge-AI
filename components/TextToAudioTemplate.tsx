
import React, { useState } from 'react';
import { gemini } from '../services/gemini';
import { AppTemplate, HistoryItem, GenerationConfig } from '../types';

interface Props {
  config: GenerationConfig;
  onComplete: (item: HistoryItem) => void;
}

const TextToAudioTemplate: React.FC<Props> = ({ config, onComplete }) => {
  const [text, setText] = useState('');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!text.trim()) return;
    setLoading(true);
    try {
      const url = await gemini.textToAudio(text, config);
      setAudioUrl(url);
      onComplete({
        id: Date.now().toString(),
        template: AppTemplate.TEXT_TO_AUDIO,
        timestamp: Date.now(),
        input: text,
        output: { text, audioUrl: url }
      });
    } catch (err) {
      console.error(err);
      alert("Failed to generate audio narration.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <label className="block text-sm font-bold text-slate-400 uppercase tracking-widest">
          Enter Narration Text
        </label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={`Enter a ${config.theme} narration to synthesize...`}
          className="w-full bg-slate-900/50 border border-white/10 rounded-2xl p-4 text-slate-100 h-32 focus:ring-2 focus:ring-amber-500/50 focus:border-transparent outline-none transition-all placeholder:text-slate-600"
        />
        <button
          onClick={handleGenerate}
          disabled={loading || !text}
          className="w-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 disabled:opacity-50 text-white font-bold py-4 rounded-2xl shadow-xl shadow-amber-500/20 transition-all flex items-center justify-center gap-2 group"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <i className="fa-solid fa-volume-high group-hover:scale-110 transition-transform"></i>
              Synthesize {config.audioFormat} Narration
            </>
          )}
        </button>
      </div>

      {audioUrl && (
        <div className="p-8 bg-slate-900/80 border border-white/10 rounded-2xl animate-in zoom-in-95 duration-500 flex flex-col items-center gap-6">
          <div className="flex gap-1">
            {[...Array(20)].map((_, i) => (
              <div key={i} className="w-1.5 h-12 bg-amber-500/30 rounded-full animate-pulse" style={{ animationDelay: `${i * 0.1}s` }} />
            ))}
          </div>
          <audio controls className="w-full max-w-md" src={audioUrl} />
          <a href={audioUrl} download={`narration.${config.audioFormat.toLowerCase()}`} className="text-sm font-bold text-amber-400 hover:text-amber-300 transition-colors uppercase tracking-widest">
            Download {config.audioFormat}
          </a>
        </div>
      )}
    </div>
  );
};

export default TextToAudioTemplate;
