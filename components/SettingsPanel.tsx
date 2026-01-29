
import React, { useState } from 'react';
import { GenerationConfig, VisualStyle, AppTheme, AudioFormat, TextLength, ImageSize } from '../types';

interface SettingsPanelProps {
  config: GenerationConfig;
  onChange: (config: GenerationConfig) => void;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ config, onChange }) => {
  const [isOpen, setIsOpen] = useState(true);

  const update = (key: keyof GenerationConfig, value: any) => {
    onChange({ ...config, [key]: value });
  };

  const styles: VisualStyle[] = ['Realistic', 'Cartoon', 'Anime', 'Minimalist'];
  const themes: AppTheme[] = ['Education', 'Business', 'Travel', 'Technology', 'Ordinary'];
  const lengths: TextLength[] = ['Short', 'Medium', 'Detailed'];
  const sizes: ImageSize[] = ['Small', 'Medium', 'Large'];
  const formats: AudioFormat[] = ['MP3', 'WAV'];

  return (
    <div className="mb-8 animate-in slide-in-from-top-4 duration-500">
      <div className="flex items-center justify-between mb-4">
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
        >
          <i className={`fa-solid fa-sliders transition-transform duration-300 ${isOpen ? 'rotate-90 text-blue-400' : ''}`}></i>
          <span className="text-sm font-bold uppercase tracking-widest">Generation Settings</span>
        </button>
        <div className="flex gap-2 text-[10px] uppercase font-bold text-slate-500">
          <span className="bg-white/5 px-2 py-1 rounded border border-white/5">{config.style}</span>
          <span className="bg-white/5 px-2 py-1 rounded border border-white/5">{config.theme}</span>
        </div>
      </div>

      {isOpen && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 glass rounded-2xl border border-white/5 shadow-inner">
          {/* Style & Theme */}
          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-tighter mb-2 block">Visual Style</label>
              <div className="flex flex-wrap gap-2">
                {styles.map(s => (
                  <button
                    key={s}
                    onClick={() => update('style', s)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                      config.style === s 
                      ? 'bg-blue-600/20 border-blue-500/40 text-blue-300' 
                      : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-tighter mb-2 block">Global Theme</label>
              <div className="flex flex-wrap gap-2">
                {themes.map(t => (
                  <button
                    key={t}
                    onClick={() => update('theme', t)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                      config.theme === t 
                      ? 'bg-purple-600/20 border-purple-500/40 text-purple-300' 
                      : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Formats */}
          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-tighter mb-2 block">Text Length</label>
              <div className="grid grid-cols-3 gap-2">
                {lengths.map(l => (
                  <button
                    key={l}
                    onClick={() => update('textLength', l)}
                    className={`py-2 rounded-lg text-xs font-medium border transition-all text-center ${
                      config.textLength === l 
                      ? 'bg-emerald-600/20 border-emerald-500/40 text-emerald-300' 
                      : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10'
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-tighter mb-2 block">Image Output Size</label>
              <div className="grid grid-cols-3 gap-2">
                {sizes.map(sz => (
                  <button
                    key={sz}
                    onClick={() => update('imageSize', sz)}
                    className={`py-2 rounded-lg text-xs font-medium border transition-all text-center ${
                      config.imageSize === sz 
                      ? 'bg-amber-600/20 border-amber-500/40 text-amber-300' 
                      : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10'
                    }`}
                  >
                    {sz}
                    {sz === 'Large' && <i className="fa-solid fa-bolt ml-1 text-[8px] opacity-70"></i>}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Audio Output */}
          <div className="space-y-4 flex flex-col justify-end">
             <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-tighter mb-2 block">Audio Encoding</label>
              <div className="grid grid-cols-2 gap-2">
                {formats.map(f => (
                  <button
                    key={f}
                    onClick={() => update('audioFormat', f)}
                    className={`py-2 rounded-lg text-xs font-medium border transition-all text-center ${
                      config.audioFormat === f 
                      ? 'bg-pink-600/20 border-pink-500/40 text-pink-300' 
                      : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-[10px] text-slate-600 italic">
              * Note: High-quality WAV recommended for best narration fidelity.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsPanel;
