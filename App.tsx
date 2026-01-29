
import React, { useState, useEffect } from 'react';
import { AppTemplate, HistoryItem, GenerationConfig } from './types';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import SettingsPanel from './components/SettingsPanel';
import TextToImageTemplate from './components/TextToImageTemplate';
import ImageToTextTemplate from './components/ImageToTextTemplate';
import TextToAudioTemplate from './components/TextToAudioTemplate';
import AudioToTextTemplate from './components/AudioToTextTemplate';
import AudioToImageTemplate from './components/AudioToImageTemplate';

const App: React.FC = () => {
  const [activeTemplate, setActiveTemplate] = useState<AppTemplate>(AppTemplate.TEXT_TO_IMAGE);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [config, setConfig] = useState<GenerationConfig>({
    style: 'Realistic',
    theme: 'Technology',
    audioFormat: 'WAV',
    textLength: 'Medium',
    imageSize: 'Medium'
  });

  const addToHistory = (item: HistoryItem) => {
    setHistory(prev => [item, ...prev].slice(0, 10));
  };

  const renderTemplate = () => {
    switch (activeTemplate) {
      case AppTemplate.TEXT_TO_IMAGE:
        return <TextToImageTemplate config={config} onComplete={addToHistory} />;
      case AppTemplate.IMAGE_TO_TEXT:
        return <ImageToTextTemplate config={config} onComplete={addToHistory} />;
      case AppTemplate.TEXT_TO_AUDIO:
        return <TextToAudioTemplate config={config} onComplete={addToHistory} />;
      case AppTemplate.AUDIO_TO_TEXT:
        return <AudioToTextTemplate config={config} onComplete={addToHistory} />;
      case AppTemplate.AUDIO_TO_IMAGE:
        return <AudioToImageTemplate config={config} onComplete={addToHistory} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#020617] text-slate-200 selection:bg-blue-500/30">
      <Sidebar 
        activeTemplate={activeTemplate} 
        onSelect={setActiveTemplate} 
      />
      
      <main className="flex-1 flex flex-col p-4 md:p-8 overflow-y-auto">
        <Header activeTemplate={activeTemplate} />
        
        <div className="mt-8 flex-1 max-w-5xl mx-auto w-full">
          <SettingsPanel config={config} onChange={setConfig} />
          
          <div className="glass rounded-3xl p-6 md:p-10 shadow-2xl border border-white/5">
            {renderTemplate()}
          </div>

          {history.length > 0 && (
            <div className="mt-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <h3 className="text-xl font-serif font-bold mb-6 flex items-center gap-2">
                <i className="fa-solid fa-clock-rotate-left text-blue-400"></i>
                Recent Creations
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {history.map(item => (
                  <div key={item.id} className="glass p-4 rounded-xl border border-white/5 hover:border-white/20 transition-all">
                    <div className="text-xs text-slate-500 mb-2 uppercase tracking-widest font-bold">
                      {item.template.replace(/-/g, ' ')}
                    </div>
                    {item.output.imageUrl && (
                      <img src={item.output.imageUrl} className="w-full h-32 object-cover rounded-lg mb-2" alt="History" />
                    )}
                    {item.output.text && (
                      <p className="text-sm text-slate-300 line-clamp-3 italic mb-2">"{item.output.text}"</p>
                    )}
                    {item.output.audioUrl && (
                      <audio controls className="w-full h-8" src={item.output.audioUrl} />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
