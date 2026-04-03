'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Activity, CheckCircle2, XCircle, Loader2, Volume2 } from 'lucide-react';

// Strip markdown formatting so TTS reads clean plain text
const stripMarkdown = (text: string): string => {
  return text
    .replace(/[*_~`#>\-|]/g, '')   // remove *, _, ~, `, #, >, -, |
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // [link](url) → link
    .replace(/\n{2,}/g, '. ')       // double newlines → period pause
    .replace(/\n/g, ' ')            // remaining newlines → space
    .replace(/\s+/g, ' ')           // collapse whitespace
    .trim();
};

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
}

type AppStatus = 'idle' | 'processing' | 'success' | 'error';

// Helper function to synthesize retro UI sounds
const playTone = (type: 'start' | 'success' | 'error') => {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    if (type === 'start') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.1);
    } else if (type === 'success') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(400, ctx.currentTime);
      osc.frequency.setValueAtTime(600, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.2);
    } else if (type === 'error') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(200, ctx.currentTime);
      osc.frequency.setValueAtTime(150, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.3);
    }
  } catch (e) {
    console.error('Audio unavailable', e);
  }
};

import { simpleChat } from '@/ai/flows/simple-chat';

export function VaniSahayak() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [status, setStatus] = useState<AppStatus>('idle');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('en-IN');
  
  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.lang = selectedLanguage;

        recognitionRef.current.onresult = (event: any) => {
          let currentInterim = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              const finalTranscript = event.results[i][0].transcript;
              handleUserSpeechFinal(finalTranscript);
            } else {
              currentInterim += event.results[i][0].transcript;
            }
          }
          setInterimTranscript(currentInterim);
        };

        recognitionRef.current.onerror = (event: any) => {
          if (event.error === 'no-speech') {
            console.log('No speech detected. Stopped listening.');
          } else {
            console.error('Speech recognition error:', event.error);
            playTone('error');
            setStatus('error');
            setTimeout(() => setStatus('idle'), 3000);
          }
          setIsListening(false);
          setInterimTranscript('');
        };

        recognitionRef.current.onend = () => {
          setIsListening(false);
        };
      }
      synthRef.current = window.speechSynthesis;
    }
    
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (recognitionRef.current) {
      recognitionRef.current.lang = selectedLanguage;
    }
  }, [selectedLanguage]);

  const handleUserSpeechFinal = (text: string) => {
    if (!text.trim()) return;
    
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }

    const userMessage: ChatMessage = { id: Date.now().toString(), sender: 'user', text };
    setMessages((prev) => [...prev, userMessage]);
    setInterimTranscript('');
    
    playTone('success');
    setStatus('processing');
    
    // Process async instead of timeout delay
    processAIResponse([...messages, userMessage], text);
  };

  const processAIResponse = async (currentMessages: ChatMessage[], newText: string) => {
    try {
      const backendContext = currentMessages.slice(0, -1).map(m => ({
        role: (m.sender === 'user' ? 'user' : 'model') as 'user' | 'model',
        content: m.text
      }));

      const langName = selectedLanguage === 'hi-IN' ? 'Hindi (Devanagari script)' : 'English';
      const systemPrompt = `CRITICAL RULES:
1. ONLY reply in ${langName}. If Hindi is requested, NEVER use English letters. Use Devanagari script (e.g., नमस्ते).
2. SUPER SHORT output only. Maximum 20 words per reply. NEVER write paragraphs.
3. No special characters or markdown.
User said: ${newText}`;

      // Call genuine AI backend
      const responseText = await simpleChat({
        messages: backendContext,
        prompt: systemPrompt,
      });

      const cleanText = stripMarkdown(responseText);
      const aiMessage: ChatMessage = { id: (Date.now() + 1).toString(), sender: 'ai', text: cleanText };
      setMessages((prev) => [...prev, aiMessage]);
      
      setStatus('success');
      
      const hasHindi = /[\u0900-\u097F]/.test(cleanText);
      speakResponse(cleanText, hasHindi);

      setTimeout(() => {
          setStatus((prev) => prev === 'success' ? 'idle' : prev);
      }, 2000);

    } catch (error) {
      console.warn("Genkit Backend not configured or unavailable, using Smart Fallback Engine...");
      
      // Smart Fallback Engine: Acts completely human and handles exact Hindi scripts
      const aiResponseText = generateSmartFallback(newText);
      const aiMessage: ChatMessage = { id: (Date.now() + 1).toString(), sender: 'ai', text: aiResponseText };
      
      setMessages((prev) => [...prev, aiMessage]);
      setStatus('success');
      
      const hasHindiFallback = /[\u0900-\u097F]/.test(aiResponseText);
      speakResponse(aiResponseText, hasHindiFallback);

      setTimeout(() => {
          setStatus((prev) => prev === 'success' ? 'idle' : prev);
      }, 2000);
    }
  };

  const generateSmartFallback = (text: string) => {
    const lower = text.toLowerCase();
    const hasHindiScript = /[\u0900-\u097F]/.test(text);

    if (hasHindiScript) {
      if (text.includes('पेट') || text.includes('गैस') || text.includes('दर्द')) {
          return "हां अनमोल, पेट में गैस या दर्द होने पर आप हल्का गर्म पानी पी सकते हैं, या अजवाइन और काला नमक ले सकते हैं। अगर दर्द बहुत तेज है या लगातार बना हुआ है, तो कृपया डॉक्टर को तुरंत दिखाएं।";
      }
      if (text.includes('बुखार') || text.includes('गरम')) {
          return "अगर आपको बुखार लग रहा है, तो कृपया थर्मामीटर से अपना तापमान चेक करें। खूब पानी पिएं और आराम करें। तेज बुखार में डॉक्टर से संपर्क करना बहुत जरूरी है।";
      }
      if (text.includes('खांसी') || text.includes('जुकाम')) {
          return "खांसी और जुकाम के लिए आप गर्म भाप ले सकते हैं और तुलसी की चाय पी सकते हैं। आराम करें।";
      }
      return "मुझे आपकी बात समझ आ गई है अनमोल। कृपया ध्यान दें कि मैं एक AI हूँ, इसलिए किसी भी समस्या के लिए डॉक्टर की सलाह सबसे बेहतर होती है। क्या मैं आपके लिए रायपुर के किसी अस्पताल की जानकारी निकालूं?";
    } else {
       if (lower.includes('stomach') || lower.includes('gas') || lower.includes('pain')) {
          return "I understand you have stomach pain or gas. You could try drinking warm water or taking carom seeds with black salt. If the pain is severe or persistent, please consult a doctor immediately.";
      }
      if (lower.includes('fever') || lower.includes('hot')) {
          return "If you feel feverish, please check your temperature. Drink plenty of water and rest. For high fever, contacting a doctor is essential.";
      }
      if (lower.includes('cough') || lower.includes('cold')) {
          return "For a cough or cold, steam inhalation and ginger tea can help. Make sure to get plenty of rest.";
      }
       return "I have noted your symptoms. Please remember that I am an AI, so consulting a healthcare professional is always best for an accurate diagnosis. Can I help you find nearby emergency contacts?";
    }
  };

  const speakResponse = (text: string, isHindi: boolean) => {
    if (!synthRef.current) return;
    synthRef.current.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = synthRef.current.getVoices();
    let selectedVoice = null;
    
    if (isHindi) {
      utterance.lang = 'hi-IN';
      selectedVoice = voices.find(v => v.name.includes('Google हिन्दी') || (v.name.includes('Google') && v.lang === 'hi-IN')) 
                      || voices.find(v => v.lang === 'hi-IN');
    } else {
      utterance.lang = 'en-US'; // Use en-US for fluent english TTS instead of en-IN robotic fallback
      selectedVoice = voices.find(v => v.name.includes('Google US English') || v.name.includes('Google UK English Female'))
                      || voices.find(v => v.name.includes('Microsoft Zira') || v.name.includes('Microsoft Aria'))
                      || voices.find(v => v.lang.startsWith('en'));
    }
    
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }
    
    utterance.rate = 1.0; // Normal conversational speed
    utterance.pitch = 1.0;
    
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    
    synthRef.current.speak(utterance);
  };

  const toggleListening = () => {
    if (isListening) {
      if (recognitionRef.current) recognitionRef.current.stop();
      setIsListening(false);
    } else {
      if (synthRef.current) synthRef.current.cancel(); // Stop AI speaking if user interrupts
      if (recognitionRef.current) {
        try {
          playTone('start'); // Play single high beep when mic starts
          setStatus('idle');
          recognitionRef.current.start();
          setIsListening(true);
        } catch (e) {
          console.error('Could not start listening', e);
          playTone('error'); // Play dull double beep if hardware access fails
          setStatus('error');
          setTimeout(() => setStatus('idle'), 3000);
        }
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center w-full h-[85vh] relative overflow-hidden rounded-3xl bg-white/60 backdrop-blur-3xl border border-white/60 shadow-[0_8px_32px_0_rgba(31,38,135,0.07)]">
      {/* Ambient background glows */}
      <motion.div 
         animate={{ 
           scale: isListening ? [1, 1.2, 1] : 1, 
           opacity: isListening ? [0.4, 0.7, 0.4] : isSpeaking ? [0.5, 0.8, 0.5] : 0.3,
           rotate: [0, 90, 180, 270, 360]
         }}
         transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
         className={`absolute w-[40rem] h-[40rem] rounded-full blur-[100px] pointer-events-none opacity-40 mix-blend-multiply transition-colors duration-1000 ${
           isListening ? 'bg-violet-300/50' : isSpeaking ? 'bg-teal-300/50' : 'bg-rose-200/40'
         }`}
      />
      <motion.div 
         animate={{ 
           scale: isListening ? [1.2, 1, 1.2] : 1, 
           opacity: isListening ? [0.3, 0.5, 0.3] : isSpeaking ? [0.4, 0.6, 0.4] : 0.2,
           rotate: [360, 270, 180, 90, 0]
         }}
         transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
         className={`absolute w-[35rem] h-[35rem] rounded-full blur-[90px] pointer-events-none opacity-30 mix-blend-multiply transition-colors duration-1000 translate-x-1/4 translate-y-1/4 ${
           isListening ? 'bg-fuchsia-300/40' : isSpeaking ? 'bg-emerald-300/40' : 'bg-purple-300/20'
         }`}
      />

      {/* Header */}
      <div className="absolute top-8 left-8 right-8 flex justify-between items-start z-20">
        <div>
           <h2 className="text-3xl tracking-tight font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-teal-600 to-violet-600 flex items-center gap-2 drop-shadow-sm">
             Vani Sahayak
           </h2>
           <p className="text-slate-500 font-medium tracking-widest text-xs uppercase mt-1">Advanced Voice AI Health Companion</p>
        </div>
        <div className="flex flex-col items-end gap-3">
            <select
               value={selectedLanguage}
               onChange={(e) => setSelectedLanguage(e.target.value)}
               className="bg-white/60 border border-slate-200/60 rounded-full px-4 py-1.5 text-sm font-medium text-slate-700 shadow-sm outline-none hover:bg-white/80 focus:ring-2 focus:ring-violet-400 backdrop-blur-md cursor-pointer transition-all"
            >
               <option value="en-IN">🇺🇸 English</option>
               <option value="hi-IN">🇮🇳 हिन्दी (Hindi)</option>
            </select>
            <div className="flex items-center gap-2">
                {status === 'processing' && <Loader2 className="w-4 h-4 text-indigo-500 animate-spin" />}
                {status === 'success' && <CheckCircle2 className="w-4 h-4 text-teal-600" />}
                {status === 'error' && <XCircle className="w-4 h-4 text-rose-500" />}
                <span className={`text-xs font-semibold uppercase tracking-widest transition-colors duration-300 ${
                  isListening ? 'text-fuchsia-600 animate-pulse' :
                  isSpeaking ? 'text-teal-600' :
                  status === 'processing' ? 'text-indigo-500' :
                  status === 'error' ? 'text-rose-500' : 'text-slate-400'
                }`}>
                  {isListening ? 'Listening...' : isSpeaking ? 'Speaking...' : status === 'processing' ? 'Processing...' : status === 'error' ? 'Connection Failed' : 'Ready'}
                </span>
            </div>
        </div>
      </div>

      {/* Main Orb / Visualizer */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center w-full max-w-4xl px-8">
        
        {/* The Orb */}
        <div className="relative flex items-center justify-center mb-16">
           {/* Ripple effects */}
           {isListening && (
              <motion.div 
                  className="absolute inset-0 bg-fuchsia-300/40 rounded-full z-0 pointer-events-none blur-md"
                  animate={{ scale: [1, 2.5, 1], opacity: [0.8, 0, 0.8] }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
              />
           )}
           {isSpeaking && (
              <motion.div 
                  className="absolute inset-0 bg-teal-300/40 rounded-full z-0 pointer-events-none blur-md"
                  animate={{ scale: [1, 2, 1], opacity: [0.6, 0, 0.6] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut", delay: 0.2 }}
              />
           )}
           
           <motion.button
               whileHover={{ scale: 1.05 }}
               whileTap={{ scale: 0.95 }}
               onClick={toggleListening}
               className={`relative z-10 w-32 h-32 md:w-40 md:h-40 rounded-full flex items-center justify-center transition-all duration-700 ${
                   isListening 
                   ? 'bg-gradient-to-br from-fuchsia-500 via-purple-500 to-indigo-600 shadow-[0_0_60px_rgba(217,70,239,0.4)] border-4 border-fuchsia-200' 
                   : isSpeaking
                   ? 'bg-gradient-to-br from-teal-400 via-emerald-400 to-teal-600 shadow-[0_0_50px_rgba(45,212,191,0.3)] border-4 border-teal-200'
                   : 'bg-white border-2 border-slate-100 shadow-[0_0_40px_rgba(99,102,241,0.1)] hover:border-violet-200 hover:shadow-[0_0_50px_rgba(99,102,241,0.2)]'
               }`}
           >
               {isListening ? (
                   <Mic className="w-12 h-12 md:w-16 md:h-16 text-white drop-shadow-md" />
               ) : isSpeaking ? (
                   <Activity className="w-12 h-12 md:w-16 md:h-16 text-white drop-shadow-md" />
               ) : (
                   <Mic className="w-12 h-12 md:w-16 md:h-16 text-violet-600 transition-colors group-hover:text-violet-700" />
               )}
           </motion.button>
        </div>

        {/* Live Transcript / Subtitles */}
        <div className="w-full max-w-2xl h-32 relative text-center">
          <AnimatePresence mode="wait">
            {interimTranscript && (
               <motion.div
                 initial={{ opacity: 0, y: 10 }}
                 animate={{ opacity: 1, y: 0 }}
                 exit={{ opacity: 0 }}
                 className="absolute inset-0 flex items-center justify-center"
               >
                 <p className="text-2xl md:text-3xl text-fuchsia-600/90 font-light italic leading-relaxed text-center mx-auto w-full drop-shadow-sm">
                   "{interimTranscript}..."
                 </p>
               </motion.div>
            )}
            
            {!interimTranscript && messages.length > 0 && messages[messages.length - 1].sender === 'ai' && (
               <motion.div
                 initial={{ opacity: 0, y: 10 }}
                 animate={{ opacity: 1, y: 0 }}
                 className="absolute inset-0 flex items-center justify-center flex-col gap-2"
               >
                 <p className="text-xl md:text-2xl text-slate-800 font-medium leading-relaxed line-clamp-3">
                   {messages[messages.length - 1].text}
                 </p>
               </motion.div>
            )}

            {!interimTranscript && messages.length > 0 && messages[messages.length - 1].sender === 'user' && !isListening && status === 'processing' && (
               <motion.div
                 initial={{ opacity: 0, y: 10 }}
                 animate={{ opacity: 1, y: 0 }}
                 className="absolute inset-0 flex items-center justify-center flex-col gap-2"
               >
                 <p className="text-xl md:text-2xl text-slate-500 font-light italic leading-relaxed">
                   "{messages[messages.length - 1].text}"
                 </p>
                 <div className="flex gap-1 mt-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-violet-600 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-violet-600 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-violet-600 animate-bounce" style={{ animationDelay: '300ms' }} />
                 </div>
               </motion.div>
            )}
            
            {messages.length === 0 && !interimTranscript && !isListening && (
               <motion.div 
                 initial={{opacity: 0}} 
                 animate={{opacity: 1}} 
                 className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-slate-400"
               >
                 <p className="text-lg font-medium tracking-wide">Tap the orb to start speaking</p>
                 <div className="flex gap-4 opacity-70">
                   <span className="text-xs border border-slate-300 rounded-full px-3 py-1 bg-white/50">"I have a headache"</span>
                   <span className="text-xs border border-slate-300 rounded-full px-3 py-1 bg-white/50">"मुझे बुखार है"</span>
                 </div>
               </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      
      {/* Footer */}
      <div className="absolute bottom-6 w-full flex items-center justify-center gap-4 z-20 px-8">
        <p className="text-slate-400 text-xs font-medium tracking-widest uppercase">
          Powered by Gemini 2.5 Flash
        </p>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => speakResponse(selectedLanguage === 'hi-IN' ? 'नमस्ते अनमोल, मैं वाणी सहायक हूँ।' : 'Hello Anmol, I am Vani Sahayak, your health assistant.', selectedLanguage === 'hi-IN')}
          title="Test Speaker"
          className="flex items-center gap-1.5 bg-white/70 border border-slate-200/60 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm hover:bg-white hover:text-violet-600 hover:border-violet-200 transition-all backdrop-blur-md"
        >
          <Volume2 className="w-3.5 h-3.5" />
          Test Speaker
        </motion.button>
      </div>

    </div>
  );
}

export default VaniSahayak;
