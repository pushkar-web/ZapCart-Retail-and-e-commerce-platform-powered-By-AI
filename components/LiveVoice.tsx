
import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Volume2, XCircle, MoreHorizontal, MessageSquare, AudioWaveform, Power, Activity } from 'lucide-react';
import { connectLive } from '../services/geminiService';
import { Button, Card, Spinner } from './UI';

export const LiveVoice: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [sessionStatus, setSessionStatus] = useState<'idle' | 'connecting' | 'active'>('idle');
  const [transcriptHistory, setTranscriptHistory] = useState<{sender: 'user' | 'model', text: string}[]>([]);
  
  // Audio Refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const inputContextRef = useRef<AudioContext | null>(null);
  const transcriptContainerRef = useRef<HTMLDivElement>(null);
  
  // Visualizer State (Mocked with CSS for simplicity/stability in this context)
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    if (transcriptContainerRef.current) {
      transcriptContainerRef.current.scrollTop = transcriptContainerRef.current.scrollHeight;
    }
  }, [transcriptHistory]);

  const startSession = async () => {
    try {
      setSessionStatus('connecting');
      
      // Initialize Audio Contexts
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      inputContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      nextStartTimeRef.current = audioContextRef.current.currentTime;

      // Input Stream
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const source = inputContextRef.current.createMediaStreamSource(stream);
      const processor = inputContextRef.current.createScriptProcessor(4096, 1, 1);
      
      source.connect(processor);
      processor.connect(inputContextRef.current.destination);

      const sessionPromise = connectLive(
        async (base64Audio) => {
          // Play Audio
          if (!audioContextRef.current) return;
          const ctx = audioContextRef.current;
          
          setIsSpeaking(true);
          
          // Decode
          const binaryString = atob(base64Audio);
          const bytes = new Uint8Array(binaryString.length);
          for(let i=0; i<binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
          
          const float32 = new Float32Array(bytes.length / 2);
          const dataView = new DataView(bytes.buffer);
          
          for (let i = 0; i < bytes.length / 2; i++) {
            float32[i] = dataView.getInt16(i * 2, true) / 32768.0;
          }

          const buffer = ctx.createBuffer(1, float32.length, 24000);
          buffer.getChannelData(0).set(float32);
          
          const src = ctx.createBufferSource();
          src.buffer = buffer;
          src.connect(ctx.destination);
          
          const startTime = Math.max(ctx.currentTime, nextStartTimeRef.current);
          src.start(startTime);
          nextStartTimeRef.current = startTime + buffer.duration;
          
          // Reset speaking state after buffer duration
          setTimeout(() => {
            if (ctx.currentTime >= nextStartTimeRef.current - 0.1) {
              setIsSpeaking(false);
            }
          }, buffer.duration * 1000);
        },
        (text, type) => {
          setTranscriptHistory(prev => {
             const last = prev[prev.length - 1];
             // If same sender and recent, append. Else new bubble.
             // For simplicity in this demo, we'll just append to the specific bubble if it's the last one
             if (last && last.sender === type && !text.startsWith(' ')) {
                // Heuristic: Live API sends fragments. 
                // We'll just replace the last entry if it's a partial update or append.
                // However, the provided service logic passes full chunks or accumulation. 
                // Let's assume the service passes Accumulations for simplicity based on its code.
                // Wait, service passes 'text'. Let's just create new bubbles for significant pauses or append.
                // For this UI, distinct bubbles are safer.
                return [...prev, { sender: type, text }];
             }
             return [...prev, { sender: type, text }];
          });
        },
        () => {
            setIsActive(false);
            setSessionStatus('idle');
        }
      );

      // Send Input Audio
      processor.onaudioprocess = (e) => {
        const inputData = e.inputBuffer.getChannelData(0);
        // Downsample/Convert to PCM 16-bit
        const pcm16 = new Int16Array(inputData.length);
        for (let i = 0; i < inputData.length; i++) {
          pcm16[i] = Math.max(-1, Math.min(1, inputData[i])) * 32767;
        }
        
        // Base64 encode
        let binary = '';
        const bytes = new Uint8Array(pcm16.buffer);
        for (let i = 0; i < bytes.byteLength; i++) {
          binary += String.fromCharCode(bytes[i]);
        }
        const base64 = btoa(binary);

        sessionPromise.then(session => {
           session.sendRealtimeInput({
             media: {
               mimeType: 'audio/pcm;rate=16000',
               data: base64
             }
           });
        });
      };

      setIsActive(true);
      setSessionStatus('active');

    } catch (err) {
      console.error(err);
      setIsActive(false);
      setSessionStatus('idle');
      alert("Microphone access required for Voice Assistant.");
    }
  };

  const stopSession = () => {
    window.location.reload(); // Simple cleanup
  };

  // --- Initial View ---
  if (!isActive) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[70vh] animate-in fade-in zoom-in duration-500">
           <div className="relative group cursor-pointer" onClick={startSession}>
              <div className="absolute inset-0 bg-blue-500 rounded-full blur-2xl opacity-20 group-hover:opacity-40 transition-opacity duration-1000 animate-pulse"></div>
              <div className="relative w-48 h-48 rounded-full bg-gradient-to-br from-white to-gray-50 border border-gray-100 shadow-[0_20px_50px_rgba(0,0,0,0.1)] flex flex-col items-center justify-center gap-4 transition-transform duration-300 group-hover:scale-105">
                 {sessionStatus === 'connecting' ? (
                   <Spinner />
                 ) : (
                   <>
                     <Mic className="h-12 w-12 text-blue-600" />
                     <span className="text-sm font-bold text-gray-500 uppercase tracking-widest">Tap to Speak</span>
                   </>
                 )}
              </div>
           </div>
           
           <div className="mt-12 text-center max-w-lg">
             <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight mb-4">
               Zapcart <span className="text-blue-600">Live</span>
             </h1>
             <p className="text-lg text-gray-500 leading-relaxed">
               Your real-time shopping concierge. Ask about products, get fashion advice, or check your orders—just like talking to a friend.
             </p>
           </div>
           
           <div className="mt-8 flex gap-3 text-sm text-gray-400">
              <span className="flex items-center gap-1"><AudioWaveform className="h-4 w-4" /> Natural Conversation</span>
              <span className="w-1 h-1 bg-gray-300 rounded-full self-center"></span>
              <span className="flex items-center gap-1"><Activity className="h-4 w-4" /> Real-time Response</span>
           </div>
        </div>
      );
  }

  // --- Active Session View ---
  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col animate-in slide-in-from-bottom duration-500">
       
       {/* Header */}
       <div className="px-6 py-4 flex justify-between items-center border-b border-gray-100 bg-white/80 backdrop-blur z-10">
          <div className="flex items-center gap-3">
             <div className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse"></div>
             <span className="font-bold text-gray-900 tracking-wide">LIVE SESSION</span>
          </div>
          <Button variant="ghost" size="sm" onClick={stopSession} className="text-red-500 hover:bg-red-50 hover:text-red-600">
             <Power className="h-4 w-4 mr-2" /> End Call
          </Button>
       </div>

       {/* Visualizer Area */}
       <div className="flex-1 flex flex-col items-center justify-center relative overflow-hidden bg-gradient-to-b from-blue-50/50 to-white">
          {/* Background Ambient Glow */}
          <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-400/20 rounded-full blur-[100px] transition-all duration-700 ${isSpeaking ? 'scale-150 opacity-50' : 'scale-100 opacity-20'}`}></div>

          {/* The Orb */}
          <div className="relative">
             {/* Ripples */}
             <div className={`absolute inset-0 border-2 border-blue-500/30 rounded-full transition-all duration-1000 ${isSpeaking ? 'animate-ping opacity-100' : 'opacity-0 scale-50'}`}></div>
             <div className={`absolute inset-[-20px] border border-blue-400/20 rounded-full transition-all duration-1000 delay-100 ${isSpeaking ? 'animate-ping opacity-100' : 'opacity-0 scale-50'}`}></div>
             
             {/* Core */}
             <div className={`w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 shadow-[0_0_50px_rgba(59,130,246,0.5)] flex items-center justify-center transition-all duration-300 ${isSpeaking ? 'scale-110' : 'scale-100'}`}>
                {isSpeaking ? (
                   <AudioWaveform className="h-12 w-12 text-white animate-pulse" />
                ) : (
                   <Mic className="h-12 w-12 text-white" />
                )}
             </div>
          </div>
          
          <p className="mt-8 font-medium text-gray-400 text-lg animate-pulse">
            {isSpeaking ? "ZapBot is speaking..." : "Listening..."}
          </p>
       </div>

       {/* Transcript History */}
       <div className="h-1/3 bg-white border-t border-gray-100 flex flex-col">
          <div className="flex-1 overflow-y-auto p-6 space-y-4" ref={transcriptContainerRef}>
             {transcriptHistory.length === 0 && (
                <p className="text-center text-gray-400 italic mt-4">Conversation started...</p>
             )}
             {transcriptHistory.map((msg, i) => (
                <div key={i} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                   <div className={`max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed ${
                      msg.sender === 'user' 
                      ? 'bg-gray-100 text-gray-800 rounded-br-none' 
                      : 'bg-blue-600 text-white rounded-bl-none shadow-md'
                   }`}>
                      {msg.text}
                   </div>
                </div>
             ))}
          </div>
          
          {/* Controls */}
          <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-center gap-6">
             <button className="p-4 rounded-full bg-white shadow-sm border border-gray-200 text-gray-500 hover:text-red-500 hover:bg-red-50 transition-colors">
                <MicOff className="h-6 w-6" />
             </button>
             <button className="p-4 rounded-full bg-white shadow-sm border border-gray-200 text-gray-500 hover:text-blue-600 hover:bg-blue-50 transition-colors">
                <MessageSquare className="h-6 w-6" />
             </button>
             <button className="p-4 rounded-full bg-white shadow-sm border border-gray-200 text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors">
                <MoreHorizontal className="h-6 w-6" />
             </button>
          </div>
       </div>
    </div>
  );
};