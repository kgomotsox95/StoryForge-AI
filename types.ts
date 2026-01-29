
export enum AppTemplate {
  TEXT_TO_IMAGE = 'text-to-image',
  IMAGE_TO_TEXT = 'image-to-text',
  TEXT_TO_AUDIO = 'text-to-audio',
  AUDIO_TO_TEXT = 'audio-to-text',
  AUDIO_TO_IMAGE = 'audio-to-image',
}

export type VisualStyle = 'Realistic' | 'Cartoon' | 'Anime' | 'Minimalist';
export type AppTheme = 'Education' | 'Business' | 'Travel' | 'Technology' | 'Ordinary';
export type AudioFormat = 'MP3' | 'WAV';
export type TextLength = 'Short' | 'Medium' | 'Detailed';
export type ImageSize = 'Small' | 'Medium' | 'Large';

export interface GenerationConfig {
  style: VisualStyle;
  theme: AppTheme;
  audioFormat: AudioFormat;
  textLength: TextLength;
  imageSize: ImageSize;
}

export interface StoryResult {
  text?: string;
  imageUrl?: string;
  audioUrl?: string;
}

export interface HistoryItem {
  id: string;
  template: AppTemplate;
  timestamp: number;
  input: string;
  output: StoryResult;
}
