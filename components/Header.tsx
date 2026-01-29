
import React from 'react';
import { AppTemplate } from '../types';

interface HeaderProps {
  activeTemplate: AppTemplate;
}

const templateDetails: Record<AppTemplate, { title: string; desc: string }> = {
  [AppTemplate.TEXT_TO_IMAGE]: {
    title: "Dreamcatcher",
    desc: "Transform your written descriptions into breathtaking cinematic visuals."
  },
  [AppTemplate.IMAGE_TO_TEXT]: {
    title: "Narrator's Eye",
    desc: "Let AI analyze a scene and weave a short atmospheric narration."
  },
  [AppTemplate.TEXT_TO_AUDIO]: {
    title: "Golden Voice",
    desc: "Bring your story narrations to life with expressive, warm vocal performance."
  },
  [AppTemplate.AUDIO_TO_TEXT]: {
    title: "Echo Scribe",
    desc: "Convert spoken tales into polished, well-formatted literary text."
  },
  [AppTemplate.AUDIO_TO_IMAGE]: {
    title: "Vocal Vision",
    desc: "Speak your imagination and see it rendered as a visual masterpiece."
  }
};

const Header: React.FC<HeaderProps> = ({ activeTemplate }) => {
  const { title, desc } = templateDetails[activeTemplate];
  
  return (
    <header className="flex flex-col gap-1">
      <h2 className="text-4xl font-serif font-bold text-white">{title}</h2>
      <p className="text-slate-400 text-lg max-w-2xl">{desc}</p>
    </header>
  );
};

export default Header;
