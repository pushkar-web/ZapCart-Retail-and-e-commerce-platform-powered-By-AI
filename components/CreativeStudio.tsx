import React, { useState, useRef } from 'react';
import { Image, Video, Wand2, Upload, Maximize2, Sparkles, Film } from 'lucide-react';
import { Button, Input, Card, Spinner } from './UI';
import { generateImage, editImage, analyzeImage, generateVideo, blobToBase64 } from '../services/geminiService';
import { ImageAspectRatio, ImageSize } from '../types';

enum StudioMode {
  GENERATE_IMAGE = 'GENERATE_IMAGE',
  EDIT_IMAGE = 'EDIT_IMAGE',
  ANALYZE_IMAGE = 'ANALYZE_IMAGE',
  GENERATE_VIDEO = 'GENERATE_VIDEO'
}

export const CreativeStudio: React.FC = () => {
  const [mode, setMode] = useState<StudioMode>(StudioMode.GENERATE_IMAGE);
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  // Configs
  const [aspectRatio, setAspectRatio] = useState<ImageAspectRatio>('1:1');
  const [size, setSize] = useState<ImageSize>('1K');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setUploadedFile(file);
      const base64 = await blobToBase64(file);
      setUploadedImage(base64);
      // Reset result when new image uploaded
      setResult(null); 
    }
  };

  const handleAction = async () => {
    if (!prompt && mode !== StudioMode.ANALYZE_IMAGE) return; // Analyze might not strictly need prompt if generic
    setLoading(true);
    setResult(null);

    try {
      if (mode === StudioMode.GENERATE_IMAGE) {
        const url = await generateImage(prompt, aspectRatio, size);
        setResult(url);
      } else if (mode === StudioMode.EDIT_IMAGE) {
        if (!uploadedImage) throw new Error("Upload an image first");
        const mimeType = uploadedFile?.type || 'image/jpeg';
        const url = await editImage(uploadedImage, prompt, mimeType);
        setResult(url);
      } else if (mode === StudioMode.ANALYZE_IMAGE) {
        if (!uploadedImage) throw new Error("Upload an image first");
        const mimeType = uploadedFile?.type || 'image/jpeg';
        const text = await analyzeImage(uploadedImage, prompt, mimeType);
        setResult(text || "No analysis returned.");
      } else if (mode === StudioMode.GENERATE_VIDEO) {
        // Video can be text-to-video or image-to-video
        const mimeType = uploadedFile?.type || 'image/jpeg';
        // Note: Veo logic requires user selected key, handled in service
        const url = await generateVideo(prompt, uploadedImage || undefined, mimeType);
        setResult(url);
      }
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-gray-900">Creative Studio</h1>
        <p className="text-gray-500 mt-2">Powered by Gemini & Veo</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Controls */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="p-4">
             <div className="flex flex-col gap-2">
               <Button variant={mode === StudioMode.GENERATE_IMAGE ? 'primary' : 'ghost'} onClick={() => setMode(StudioMode.GENERATE_IMAGE)} className="justify-start">
                 <Wand2 className="h-4 w-4" /> Generate Image (Pro)
               </Button>
               <Button variant={mode === StudioMode.EDIT_IMAGE ? 'primary' : 'ghost'} onClick={() => setMode(StudioMode.EDIT_IMAGE)} className="justify-start">
                 <Image className="h-4 w-4" /> Edit Image (Flash)
               </Button>
               <Button variant={mode === StudioMode.ANALYZE_IMAGE ? 'primary' : 'ghost'} onClick={() => setMode(StudioMode.ANALYZE_IMAGE)} className="justify-start">
                 <Maximize2 className="h-4 w-4" /> Analyze Image
               </Button>
               <Button variant={mode === StudioMode.GENERATE_VIDEO ? 'primary' : 'ghost'} onClick={() => setMode(StudioMode.GENERATE_VIDEO)} className="justify-start">
                 <Film className="h-4 w-4" /> Generate Video (Veo)
               </Button>
             </div>
          </Card>

          <Card className="p-6 space-y-4">
            {(mode === StudioMode.EDIT_IMAGE || mode === StudioMode.ANALYZE_IMAGE || mode === StudioMode.GENERATE_VIDEO) && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Source Image</label>
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:bg-gray-50 transition-colors"
                >
                  {uploadedImage ? (
                    <img src={`data:${uploadedFile?.type};base64,${uploadedImage}`} alt="Preview" className="max-h-32 mx-auto rounded" />
                  ) : (
                    <div className="flex flex-col items-center text-gray-500">
                      <Upload className="h-8 w-8 mb-2" />
                      <span className="text-xs">Click to upload</span>
                    </div>
                  )}
                  <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept="image/*" />
                </div>
              </div>
            )}

            {mode === StudioMode.GENERATE_IMAGE && (
               <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Aspect Ratio</label>
                  <select 
                    value={aspectRatio} 
                    onChange={(e) => setAspectRatio(e.target.value as ImageAspectRatio)}
                    className="w-full border-gray-300 rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  >
                    <option value="1:1">1:1 (Square)</option>
                    <option value="3:4">3:4 (Portrait)</option>
                    <option value="4:3">4:3 (Landscape)</option>
                    <option value="16:9">16:9 (Wide)</option>
                    <option value="9:16">9:16 (Story)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Resolution</label>
                  <select 
                    value={size} 
                    onChange={(e) => setSize(e.target.value as ImageSize)}
                    className="w-full border-gray-300 rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  >
                    <option value="1K">1K</option>
                    <option value="2K">2K</option>
                    <option value="4K">4K</option>
                  </select>
                </div>
               </>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Prompt</label>
              <textarea 
                className="w-full border-gray-300 rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 text-sm"
                rows={4}
                placeholder={mode === StudioMode.ANALYZE_IMAGE ? "Describe this image..." : "A futuristic city with flying cars..."}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />
            </div>

            <Button onClick={handleAction} disabled={loading} className="w-full">
              {loading ? <Spinner /> : <><Sparkles className="h-4 w-4" /> Go</>}
            </Button>
          </Card>
        </div>

        {/* Main Display */}
        <div className="lg:col-span-8">
          <Card className="h-full min-h-[500px] flex items-center justify-center bg-gray-50 p-6 relative">
            {loading ? (
              <div className="text-center">
                <Spinner />
                <p className="mt-4 text-gray-500 animate-pulse">Creating magic...</p>
              </div>
            ) : result ? (
              mode === StudioMode.ANALYZE_IMAGE ? (
                <div className="prose max-w-none text-left w-full bg-white p-6 rounded-lg shadow-sm">
                  <h3 className="text-lg font-bold mb-4">Analysis Result:</h3>
                  <p>{result}</p>
                </div>
              ) : mode === StudioMode.GENERATE_VIDEO ? (
                <video controls autoPlay loop className="max-w-full rounded-lg shadow-lg">
                  <source src={result} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              ) : (
                <img src={result} alt="Generated result" className="max-w-full max-h-[600px] rounded-lg shadow-lg object-contain" />
              )
            ) : (
              <div className="text-center text-gray-400">
                <Sparkles className="h-16 w-16 mx-auto mb-4 opacity-20" />
                <p>Your creation will appear here.</p>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
