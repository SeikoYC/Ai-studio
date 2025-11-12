
import React, { useState } from 'react';
import { analyzeImageAndText } from '../services/geminiService';
import Spinner from './Spinner';

const ImageAnalyzer: React.FC = () => {
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>("Describe this image in detail.");
  const [result, setResult] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
      setResult('');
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

  const handleAnalyze = async () => {
    if (!image || !prompt.trim()) {
      setError("Please upload an image and provide a prompt.");
      return;
    }
    setIsLoading(true);
    setError('');
    setResult('');

    try {
      const base64Image = await fileToBase64(image);
      const analysisResult = await analyzeImageAndText(base64Image, image.type, prompt);
      setResult(analysisResult);
    } catch (err) {
      console.error('Analysis failed:', err);
      setError('Failed to analyze the image. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full flex flex-col lg:flex-row gap-6">
      <div className="lg:w-1/2 flex flex-col bg-gray-800 p-6 rounded-lg shadow-xl">
        <h2 className="text-2xl font-bold mb-4 text-indigo-400">Upload Image</h2>
        <div className="flex-grow flex flex-col items-center justify-center border-2 border-dashed border-gray-600 rounded-lg p-4">
          {imagePreview ? (
            <img src={imagePreview} alt="Preview" className="max-h-64 w-auto rounded-md object-contain" />
          ) : (
            <p className="text-gray-400">Your image will appear here</p>
          )}
        </div>
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="mt-4 w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
        />
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Enter your prompt..."
          className="w-full mt-4 p-3 bg-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
          rows={3}
        />
        <button
          onClick={handleAnalyze}
          disabled={isLoading || !image}
          className="mt-4 w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-md hover:bg-indigo-500 disabled:bg-gray-600 transition-colors flex items-center justify-center"
        >
          {isLoading ? <Spinner /> : 'Analyze Image'}
        </button>
      </div>
      <div className="lg:w-1/2 flex flex-col bg-gray-800 p-6 rounded-lg shadow-xl">
        <h2 className="text-2xl font-bold mb-4 text-indigo-400">Analysis Result</h2>
        <div className="flex-grow bg-gray-900 rounded-md p-4 overflow-y-auto">
          {error && <p className="text-red-400">{error}</p>}
          {result ? (
            <p className="text-gray-300 whitespace-pre-wrap">{result}</p>
          ) : !isLoading && (
            <p className="text-gray-500">Analysis from Gemini will be shown here.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageAnalyzer;
