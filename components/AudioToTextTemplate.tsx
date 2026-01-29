
import React, { useState, useRef } from 'react';
import { gemini } from '../services/gemini';
import { AppTemplate, HistoryItem, GenerationConfig } from '../types';
import { fileToBase64 } from '../utils';

interface Props {
  config: GenerationConfig;
  onComplete: (item: HistoryItem) => void;
}

const AudioToTextTemplate: React.FC<Props> = ({ config, onComplete }) => {
  const [recording, setRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];
      
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/mp3' });
        setAudioBlob(blob);
        stream.getTracks().forEach(track => track.stop());
      };
      
      mediaRecorder.start();
      setRecording(true);
      setResult(null);
    } catch (err) {
      console.error(err);
      alert("Microphone access denied or not available.");
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setRecording(false);
  };

  const handleTranscribe = async () => {
    if (!audioBlob) return;
    setLoading(true);
    try {
      const base64 = await fileToBase64(audioBlob);
      const transcription = await gemini.audioToText(base64, config);
      setResult(transcription);
      onComplete({
        id: Date.now().toString(),
        template: AppTemplate.AUDIO_TO_TEXT,
        timestamp: Date.now(),
        input: 'Recorded Audio',
        output: { text: transcription, audioUrl: URL.createObjectURL(audioBlob) }
      });
    } catch (err) {
      console.error(err);
      alert("Failed to transcribe audio.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <label className="block text-sm font-bold text-slate-400 uppercase tracking-widest text-center">
          Speak your {config.theme} story
        </label>
        
        <div className="flex flex-col items-center gap-6 py-8">
          <button
            onMouseDown={startRecording}
            onMouseUp={stopRecording}
            onMouseLeave={recording ? stopRecording : undefined}
            onTouchStart={startRecording}
            onTouchEnd={stopRecording}
            className={`w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 relative ${
              recording ? 'bg-red-500 scale-110 shadow-red-500/50' : 'bg-emerald-600 shadow-emerald-500/20'
            } shadow-2xl group`}
          >
            {recording && (
              <div className="absolute inset-0 rounded-full border-4 border-white/30 animate-ping" />
            )}
            <i className={`fa-solid ${recording ? 'fa-stop' : 'fa-microphone'} text-3xl text-white`}></i>
          </button>
          
          <p className="text-slate-400 text-sm italic">
            {recording ? "Recording... release to stop" : "Hold button to record narration"}
          </p>

          {audioBlob && !recording && (
            <div className="w-full max-w-sm glass p-4 rounded-xl flex items-center gap-4">
              <audio src={URL.createObjectURL(audioBlob)} controls className="flex-1 h-8" />
              <button onClick={() => setAudioBlob(null)} className="text-red-400 hover:text-red-300">
                <i className="fa-solid fa-trash"></i>
              </button>
            </div>
          )}
        </div>

        <button
          onClick={handleTranscribe}
          disabled={loading || !audioBlob || recording}
          className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white font-bold py-4 rounded-2xl shadow-xl shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 group"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <i className="fa-solid fa-file-pen group-hover:scale-110 transition-transform"></i>
              Generate {config.textLength} Transcript
            </>
          )}
        </button>
      </div>

      {result && (
        <div className="p-8 bg-white/5 border border-white/10 rounded-2xl animate-in fade-in slide-in-from-top-4 duration-500">
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Transcript ({config.theme})</h4>
          <p className="text-lg leading-relaxed text-slate-200 whitespace-pre-wrap">{result}</p>
        </div>
      )}
    </div>
  );
};

export default AudioToTextTemplate;
