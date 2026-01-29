
import React, { useState, useRef } from 'react';
import { gemini } from '../services/gemini';
import { AppTemplate, HistoryItem, GenerationConfig } from '../types';
import { fileToBase64 } from '../utils';

interface Props {
  config: GenerationConfig;
  onComplete: (item: HistoryItem) => void;
}

const AudioToImageTemplate: React.FC<Props> = ({ config, onComplete }) => {
  const [recording, setRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState<'idle' | 'transcribing' | 'rendering'>('idle');
  const [result, setResult] = useState<{ text: string, imageUrl: string } | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];
      mediaRecorder.ondataavailable = e => chunksRef.current.push(e.data);
      mediaRecorder.onstop = () => {
        setAudioBlob(new Blob(chunksRef.current, { type: 'audio/mp3' }));
        stream.getTracks().forEach(t => t.stop());
      };
      mediaRecorder.start();
      setRecording(true);
      setResult(null);
    } catch (err) {
      alert("Could not access microphone.");
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setRecording(false);
  };

  const handleVisualize = async () => {
    if (!audioBlob) return;
    setLoading(true);
    setProgress('transcribing');
    try {
      const base64 = await fileToBase64(audioBlob);
      
      setProgress('rendering');
      const { text, imageUrl } = await gemini.audioToImage(base64, config);
      
      setResult({ text, imageUrl });
      onComplete({
        id: Date.now().toString(),
        template: AppTemplate.AUDIO_TO_IMAGE,
        timestamp: Date.now(),
        input: 'Audio Story',
        output: { text, imageUrl, audioUrl: URL.createObjectURL(audioBlob) }
      });
    } catch (err) {
      console.error(err);
      alert("Visualization failed.");
    } finally {
      setLoading(false);
      setProgress('idle');
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <label className="block text-sm font-bold text-slate-400 uppercase tracking-widest text-center">
          Narrate your {config.style} vision
        </label>
        
        <div className="flex flex-col items-center gap-6 py-4">
          <button
            onMouseDown={startRecording}
            onMouseUp={stopRecording}
            onTouchStart={startRecording}
            onTouchEnd={stopRecording}
            className={`w-24 h-24 rounded-full flex items-center justify-center transition-all ${
              recording ? 'bg-sky-500 scale-110 animate-pulse' : 'bg-indigo-600'
            } shadow-2xl`}
          >
            <i className={`fa-solid ${recording ? 'fa-stop' : 'fa-wand-sparkles'} text-3xl text-white`}></i>
          </button>
          
          <p className="text-slate-400 text-sm">
            {recording ? "Listening to your imagination..." : `Hold to speak your ${config.theme} scene`}
          </p>

          {audioBlob && !recording && !loading && (
             <audio src={URL.createObjectURL(audioBlob)} controls className="w-full max-w-xs h-8" />
          )}
        </div>

        <button
          onClick={handleVisualize}
          disabled={loading || !audioBlob || recording}
          className="w-full bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 disabled:opacity-50 text-white font-bold py-4 rounded-2xl shadow-xl shadow-indigo-500/20 transition-all flex items-center justify-center gap-2"
        >
          {loading ? (
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>{progress === 'transcribing' ? 'Translating Speech...' : `Forging ${config.style} Vision...`}</span>
            </div>
          ) : (
            <>
              <i className="fa-solid fa-eye"></i>
              Render {config.imageSize} Vision
            </>
          )}
        </button>
      </div>

      {result && (
        <div className="space-y-6 animate-in zoom-in-95 duration-700">
          <img src={result.imageUrl} className="w-full aspect-video object-cover rounded-2xl shadow-2xl border border-white/10" alt="Vision" />
          <div className="p-6 bg-slate-900/50 rounded-2xl border border-white/5 italic text-slate-400">
            "{result.text}"
          </div>
        </div>
      )}
    </div>
  );
};

export default AudioToImageTemplate;
