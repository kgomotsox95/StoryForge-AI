
import React from 'react';
import { AppTemplate } from '../types';

interface SidebarProps {
  activeTemplate: AppTemplate;
  onSelect: (template: AppTemplate) => void;
}

const templates = [
  { id: AppTemplate.TEXT_TO_IMAGE, label: 'Text to Image', icon: 'fa-image' },
  { id: AppTemplate.IMAGE_TO_TEXT, label: 'Image to Text', icon: 'fa-file-lines' },
  { id: AppTemplate.TEXT_TO_AUDIO, label: 'Text to Audio', icon: 'fa-volume-high' },
  { id: AppTemplate.AUDIO_TO_TEXT, label: 'Audio to Text', icon: 'fa-microphone-lines' },
  { id: AppTemplate.AUDIO_TO_IMAGE, label: 'Audio to Image', icon: 'fa-wand-magic-sparkles' },
];

const Sidebar: React.FC<SidebarProps> = ({ activeTemplate, onSelect }) => {
  return (
    <aside className="w-full md:w-72 bg-[#020617]/80 border-b md:border-b-0 md:border-r border-white/5 flex flex-col p-6 sticky top-0 z-50">
      <div className="flex items-center gap-3 mb-12">
        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
          <i className="fa-solid fa-feather-pointed text-white text-xl"></i>
        </div>
        <h1 className="text-2xl font-serif font-bold gradient-text">StoryForge</h1>
      </div>

      <nav className="space-y-2">
        {templates.map((t) => (
          <button
            key={t.id}
            onClick={() => onSelect(t.id)}
            className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-300 ${
              activeTemplate === t.id
                ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20 shadow-lg shadow-blue-500/5'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <i className={`fa-solid ${t.icon} w-6`}></i>
            <span className="font-medium">{t.label}</span>
          </button>
        ))}
      </nav>

      <div className="mt-auto pt-8 border-t border-white/5">
        <div className="bg-slate-900/50 p-4 rounded-xl">
          <p className="text-xs text-slate-500 uppercase font-bold tracking-tighter mb-1">Engine</p>
          <p className="text-sm font-medium text-slate-300">Gemini 3 Pro + 2.5 Flash</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
