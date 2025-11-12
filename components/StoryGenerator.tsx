
import React, { useState } from 'react';
import { analyzeImageAndText, generateSpeech } from '../services/geminiService';
import { decode, decodeAudioData } from '../utils/audioUtils';
import Spinner from './Spinner';
import { PlayIcon } from './icons';

const StoryGenerator: React.FC = () => {
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [story, setStory] = useState<string>('');
  const [isGeneratingStory, setIsGeneratingStory] = useState(false);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [error, setError] = useState<string>('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
      setStory('');
      setError('');
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve((reader.result as string).split(',')[1]);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleGenerateStory = async () => {
    if (!image) {
      setError("Please upload an image first.");
      return;
    }
    setIsGeneratingStory(true);
    setError('');
    setStory('');

    try {
      const base64Image = await fileToBase64(image);
      const prompt = "Analyze the mood and scene of this image, then write an evocative opening paragraph to a story set in this world. Make it mysterious and engaging.";
      const generatedStory = await analyzeImageAndText(base64Image, image.type, prompt);
      setStory(generatedStory);
    } catch (err) {
      console.error('Story generation failed:', err);
      setError('Failed to generate the story. Please try again.');
    } finally {
      setIsGeneratingStory(false);
    }
  };

  const handleReadAloud = async () => {
    if (!story) return;
    setIsGeneratingAudio(true);
    setError('');

    try {
      const base64Audio = await generateSpeech(story);
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const audioBuffer = await decodeAudioData(decode(base64Audio), audioContext, 24000, 1);
      
      const source = audioContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContext.destination);
      source.start();
    } catch (err) {
        console.error('TTS failed:', err);
        setError('Failed to generate audio. Please try again.');
    } finally {
        setIsGeneratingAudio(false);
    }
  };

  return (
    <div className="w-full flex flex-col lg:flex-row gap-6">
      <div className="lg:w-1/2 flex flex-col bg-gray-800 p-6 rounded-lg shadow-xl">
        <h2 className="text-2xl font-bold mb-4 text-indigo-400">Upload Your Scene</h2>
        <div className="flex-grow flex flex-col items-center justify-center border-2 border-dashed border-gray-600 rounded-lg p-4 mb-4">
          {imagePreview ? (
            <img src={imagePreview} alt="Story inspiration" className="max-h-80 w-auto rounded-md object-contain" />
          ) : (
            <p className="text-gray-400">Upload an image to inspire a story</p>
          )}
        </div>
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
        />
        <button
          onClick={handleGenerateStory}
          disabled={isGeneratingStory || !image}
          className="mt-4 w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-md hover:bg-indigo-500 disabled:bg-gray-600 transition-colors flex items-center justify-center"
        >
          {isGeneratingStory ? <Spinner /> : 'Generate Story'}
        </button>
      </div>
      <div className="lg:w-1/2 flex flex-col bg-gray-800 p-6 rounded-lg shadow-xl">
        <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-indigo-400">Generated Story</h2>
            <button 
                onClick={handleReadAloud}
                disabled={!story || isGeneratingAudio}
                className="flex items-center space-x-2 px-4 py-2 rounded-md bg-teal-500 text-white font-semibold disabled:bg-gray-600 hover:bg-teal-400 transition-colors"
            >
                {isGeneratingAudio ? <Spinner/> : <PlayIcon className="w-5 h-5" />}
                <span>Read Aloud</span>
            </button>
        </div>
        <div className="flex-grow bg-gray-900 rounded-md p-4 overflow-y-auto">
          {error && <p className="text-red-400">{error}</p>}
          {story ? (
            <p className="text-gray-300 whitespace-pre-wrap leading-relaxed">{story}</p>
          ) : !isGeneratingStory && (
            <p className="text-gray-500">Your story will appear here after generation.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default StoryGenerator;
