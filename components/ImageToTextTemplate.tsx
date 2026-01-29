
import React, { useState } from 'react';
import { gemini } from '../services/gemini';
import { AppTemplate, HistoryItem, GenerationConfig } from '../types';
import { fileToBase64 } from '../utils';

interface Props {
  config: GenerationConfig;
  onComplete: (item: HistoryItem) => void;
}

const ImageToTextTemplate: React.FC<Props> = ({ config, onComplete }) => {
  const [image, setImage] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const base64 = await fileToBase64(file);
      setImage(`data:${file.type};base64,${base64}`);
      setResult(null);
    }
  };

  const handleNarrate = async () => {
    if (!image) return;
    setLoading(true);
    try {
      const base64Data = image.split(',')[1];
      const story = await gemini.imageToText(base64Data, config);
      setResult(story);
      onComplete({
        id: Date.now().toString(),
        template: AppTemplate.IMAGE_TO_TEXT,
        timestamp: Date.now(),
        input: 'Image Input',
        output: { text: story, imageUrl: image }
      });
    } catch (err) {
      console.error(err);
      alert("Failed to narrate scene.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <label className="block text-sm font-bold text-slate-400 uppercase tracking-widest">
          Upload Visual Inspiration
        </label>
        <div className="relative h-64 border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center hover:border-blue-500/50 transition-all overflow-hidden group">
          {image ? (
            <>
              <img src={image} className="w-full h-full object-cover" alt="Source" />
              <button 
                onClick={() => setImage(null)}
                className="absolute top-4 right-4 bg-red-500 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </>
          ) : (
            <>
              <i className="fa-solid fa-cloud-arrow-up text-4xl text-slate-600 mb-4"></i>
              <p className="text-slate-400">Drag or click to upload</p>
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleFileChange}
                className="absolute inset-0 opacity-0 cursor-pointer" 
              />
            </>
          )}
        </div>
        
        <button
          onClick={handleNarrate}
          disabled={loading || !image}
          className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 disabled:opacity-50 text-white font-bold py-4 rounded-2xl shadow-xl shadow-purple-500/20 transition-all flex items-center justify-center gap-2 group"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <i className="fa-solid fa-feather-pointed group-hover:scale-110 transition-transform"></i>
              Write {config.textLength} {config.theme} Narration
            </>
          )}
        </button>
      </div>

      {result && (
        <div className="p-6 bg-slate-900/50 border border-white/10 rounded-2xl animate-in fade-in slide-in-from-top-4 duration-500">
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Story Narration ({config.theme})</h4>
          <p className="text-xl font-serif leading-relaxed italic text-slate-200">"{result}"</p>
        </div>
      )}
    </div>
  );
};

export default ImageToTextTemplate;
