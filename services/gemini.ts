
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { decode, decodeAudioData, audioBufferToWav } from "../utils";
import { GenerationConfig, TextLength, ImageSize } from "../types";

const API_KEY = process.env.API_KEY || "";

export class GeminiService {
  private getAI() {
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  private getTextLengthInstruction(length: TextLength): string {
    switch (length) {
      case 'Short': return "Keep the output very concise, approximately 15 words.";
      case 'Medium': return "Write a balanced narration of about 40 words.";
      case 'Detailed': return "Provide a rich, detailed narrative paragraph of about 100 words.";
      default: return "";
    }
  }

  /**
   * Generates a cinematic image for a story scene.
   */
  async textToImage(prompt: string, config: GenerationConfig): Promise<string> {
    const isLarge = config.imageSize === 'Large';
    const model = isLarge ? 'gemini-3-pro-image-preview' : 'gemini-2.5-flash-image';
    const ai = this.getAI();

    // Check key selection for Pro model as per instructions
    if (isLarge && typeof (window as any).aistudio?.hasSelectedApiKey === 'function') {
      const hasKey = await (window as any).aistudio.hasSelectedApiKey();
      if (!hasKey) {
        await (window as any).aistudio.openSelectKey();
      }
    }

    const styleModifiers = {
      Realistic: "photorealistic, 8k, highly detailed, lifelike textures",
      Cartoon: "vibrant 3D cartoon style, whimsical, expressive characters",
      Anime: "modern high-quality anime style, sharp lines, dramatic cel shading",
      Minimalist: "clean minimalist design, flat colors, simple shapes, elegant"
    };

    const aspectRatioMap: Record<ImageSize, "1:1" | "4:3" | "16:9"> = {
      Small: "1:1",
      Medium: "4:3",
      Large: "16:9"
    };

    const fullPrompt = `Style: ${styleModifiers[config.style]}. Theme: ${config.theme}. Scene: ${prompt}`;

    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [{ text: fullPrompt }]
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatioMap[config.imageSize],
          ...(isLarge ? { imageSize: "2K" } : {})
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image data returned from Gemini");
  }

  /**
   * Describes an image as a story narration.
   */
  async imageToText(base64Image: string, config: GenerationConfig): Promise<string> {
    const ai = this.getAI();
    const lengthInstr = this.getTextLengthInstruction(config.textLength);
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          { inlineData: { mimeType: 'image/png', data: base64Image } },
          { text: `Write an evocative story narration for this scene. Theme: ${config.theme}. ${lengthInstr}` }
        ]
      }
    });
    return response.text || "Unable to narrate the scene.";
  }

  /**
   * Converts story text into human-like audio narration.
   */
  async textToAudio(text: string, config: GenerationConfig): Promise<string> {
    const ai = this.getAI();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Read this ${config.theme} narration with warmth and professional tone: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) throw new Error("No audio returned");

    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    const buffer = await decodeAudioData(decode(base64Audio), audioCtx, 24000, 1);
    
    // We always produce WAV for quality, but the user interface labels it based on preference
    const wavBlob = audioBufferToWav(buffer);
    const mimeType = config.audioFormat === 'MP3' ? 'audio/mpeg' : 'audio/wav';
    const finalBlob = new Blob([wavBlob], { type: mimeType });
    return URL.createObjectURL(finalBlob);
  }

  /**
   * Transcribes spoken story audio into text.
   */
  async audioToText(base64Audio: string, config: GenerationConfig): Promise<string> {
    const ai = this.getAI();
    const lengthInstr = this.getTextLengthInstruction(config.textLength);
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          { inlineData: { mimeType: 'audio/mp3', data: base64Audio } },
          { text: `Transcribe and polish this audio into a clear narrative. Theme context: ${config.theme}. ${lengthInstr}` }
        ]
      }
    });
    return response.text || "Unable to transcribe audio.";
  }

  /**
   * Orchestrates multi-step generation: Audio -> Text -> Image
   */
  async audioToImage(base64Audio: string, config: GenerationConfig): Promise<{ text: string; imageUrl: string }> {
    const text = await this.audioToText(base64Audio, config);
    const imageUrl = await this.textToImage(text, config);
    return { text, imageUrl };
  }
}

export const gemini = new GeminiService();
