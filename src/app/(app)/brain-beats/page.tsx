'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Play, 
  Pause, 
  Volume2, 
  Brain, 
  Zap, 
  Moon, 
  Wind, 
  Waves, 
  CloudRain,
  Headphones,
  Info
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';

const soundCategories = [
  {
    id: 'focus',
    name: 'Deep Focus',
    description: '40Hz Gamma beats for cognitive clarity',
    icon: Zap,
    color: 'from-amber-400 to-orange-600',
    type: 'binaural',
    freq: 40,
  },
  {
    id: 'relax',
    name: 'Instant Calm',
    description: '10Hz Alpha waves for stress relief',
    icon: Brain,
    color: 'from-emerald-400 to-teal-600',
    type: 'binaural',
    freq: 10,
  },
  {
    id: 'sleep',
    name: 'Deep Sleep',
    description: '2Hz Delta frequencies for restorative rest',
    icon: Moon,
    color: 'from-indigo-400 to-purple-600',
    type: 'binaural',
    freq: 2,
  },
  {
    id: 'white',
    name: 'Pure White Noise',
    description: 'Mask distractions with static frequency',
    icon: Wind,
    color: 'from-slate-400 to-slate-600',
    type: 'noise',
    noiseType: 'white',
  },
  {
    id: 'brown',
    name: 'Deep Brown Noise',
    description: 'Bassy low-end rumble for deep work',
    icon: Waves,
    color: 'from-stone-600 to-stone-800',
    type: 'noise',
    noiseType: 'brown',
  }
];

export default function BrainBeatsPage() {
  const [activeSound, setActiveSound] = useState<string | null>(null);
  const [volume, setVolume] = useState(0.5);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const oscillatorsRef = useRef<{ left: OscillatorNode; right: OscillatorNode; merger: ChannelMergerNode; lGain: GainNode; rGain: GainNode } | null>(null);
  const noiseNodeRef = useRef<AudioWorkletNode | ScriptProcessorNode | null>(null);
  const mainGainRef = useRef<GainNode | null>(null);

  const initAudio = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      mainGainRef.current = audioContextRef.current.createGain();
      mainGainRef.current.connect(audioContextRef.current.destination);
    }
    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }
  };

  const stopAll = () => {
    if (oscillatorsRef.current) {
      oscillatorsRef.current.left.stop();
      oscillatorsRef.current.right.stop();
      oscillatorsRef.current.left.disconnect();
      oscillatorsRef.current.right.disconnect();
      oscillatorsRef.current.lGain.disconnect();
      oscillatorsRef.current.rGain.disconnect();
      oscillatorsRef.current.merger.disconnect();
      oscillatorsRef.current = null;
    }
    if (noiseNodeRef.current) {
      noiseNodeRef.current.disconnect();
      noiseNodeRef.current = null;
    }
    setIsPlaying(false);
  };

  const playBinaural = (freq: number) => {
    if (!audioContextRef.current) return;
    stopAll();

    const ctx = audioContextRef.current;
    const baseFreq = 200;
    
    const leftOsc = ctx.createOscillator();
    const rightOsc = ctx.createOscillator();
    const lGain = ctx.createGain();
    const rGain = ctx.createGain();
    const merger = ctx.createChannelMerger(2);

    leftOsc.type = 'sine';
    rightOsc.type = 'sine';
    leftOsc.frequency.setValueAtTime(baseFreq, ctx.currentTime);
    rightOsc.frequency.setValueAtTime(baseFreq + freq, ctx.currentTime);

    leftOsc.connect(lGain);
    rightOsc.connect(rGain);
    
    lGain.connect(merger, 0, 0);
    rGain.connect(merger, 0, 1);
    
    merger.connect(mainGainRef.current!);

    leftOsc.start();
    rightOsc.start();

    oscillatorsRef.current = { left: leftOsc, right: rightOsc, merger, lGain, rGain };
    setIsPlaying(true);
  };

  const playNoise = (type: string) => {
    if (!audioContextRef.current) return;
    stopAll();

    const ctx = audioContextRef.current;
    const bufferSize = 4096;
    const node = ctx.createScriptProcessor(bufferSize, 1, 1);
    
    let lastOut = 0.0;
    
    node.onaudioprocess = (e) => {
      const output = e.outputBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        if (type === 'white') {
          output[i] = white;
        } else if (type === 'brown') {
          // Brown noise integration
          output[i] = (lastOut + (0.02 * white)) / 1.02;
          lastOut = output[i];
          output[i] *= 3.5; // volume compensation
        }
      }
    };

    node.connect(mainGainRef.current!);
    noiseNodeRef.current = node;
    setIsPlaying(true);
  };

  const handleToggle = (sound: typeof soundCategories[0]) => {
    initAudio();
    if (activeSound === sound.id && isPlaying) {
      stopAll();
      setActiveSound(null);
    } else {
      setActiveSound(sound.id);
      if (sound.type === 'binaural') {
        playBinaural(sound.freq!);
      } else {
        playNoise(sound.noiseType!);
      }
    }
  };

  useEffect(() => {
    if (mainGainRef.current) {
      mainGainRef.current.gain.setTargetAtTime(volume, audioContextRef.current!.currentTime, 0.05);
    }
  }, [volume]);

  useEffect(() => {
    return () => stopAll();
  }, []);

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Brain Beats</h1>
          <p className="text-slate-500 mt-1">Neuro-acoustic sounds for focus, calm, and rest.</p>
        </div>
        <div className="flex items-center gap-3 bg-white p-2 rounded-2xl shadow-sm border border-slate-100">
          <Volume2 className="h-4 w-4 text-slate-400" />
          <Slider 
            value={[volume * 100]} 
            onValueChange={(v) => setVolume(v[0] / 100)}
            max={100}
            className="w-32"
          />
        </div>
      </div>

      {/* Hero Tip */}
      <Card className="bg-gradient-to-br from-indigo-50 to-white border-indigo-100 overflow-hidden relative">
        <div className="absolute -right-8 -top-8 bg-indigo-100/50 w-32 h-32 rounded-full blur-3xl" />
        <CardContent className="p-6 flex items-start gap-4 relative">
          <div className="p-3 bg-indigo-500 rounded-xl">
            <Headphones className="h-6 w-6 text-white" />
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-indigo-950 flex items-center gap-2">
              Pro Tip: Use Headphones 
            </h3>
            <p className="text-indigo-700 text-sm leading-relaxed">
              Binaural beats work by sending slightly different frequencies to each ear. 
              The brain perceives a third "beat" which helps shift your brainwave state.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {soundCategories.map((sound) => {
          const isActive = activeSound === sound.id && isPlaying;
          return (
            <motion.div
              key={sound.id}
              whileHover={{ y: -4 }}
              transition={{ type: 'spring', stiffness: 300 }}
            >
              <Card 
                className={cn(
                  "cursor-pointer transition-all duration-300 relative h-full",
                  isActive ? "ring-2 ring-offset-2 ring-indigo-500 shadow-xl" : "hover:shadow-lg"
                )}
                onClick={() => handleToggle(sound)}
              >
                <CardContent className="p-6 space-y-4">
                  <div className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center bg-gradient-to-br shadow-inner",
                    sound.color
                  )}>
                    <sound.icon className="h-6 w-6 text-white" />
                  </div>
                  
                  <div>
                    <h3 className="font-bold text-lg text-slate-900">{sound.name}</h3>
                    <p className="text-sm text-slate-500 mt-1">{sound.description}</p>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                      {sound.type === 'binaural' ? `${sound.freq}Hz Wave` : 'Static Ambient'}
                    </span>
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className={cn(
                        "rounded-full w-10 h-10 p-0",
                        isActive ? "bg-indigo-50 text-indigo-600" : "bg-slate-50 text-slate-400"
                      )}
                    >
                      {isActive ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
                    </Button>
                  </div>

                  {/* Active Animation */}
                  <AnimatePresence>
                    {isActive && (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 pointer-events-none rounded-xl bg-indigo-50/10"
                      >
                         <div className="absolute bottom-0 left-0 right-0 h-1 flex justify-center gap-1 overflow-hidden">
                            {[1, 2, 3, 4, 5].map((i) => (
                              <motion.div
                                key={i}
                                animate={{ height: [4, 12, 4] }}
                                transition={{ repeat: Infinity, duration: 0.5 + i * 0.1, ease: 'easeInOut' }}
                                className="w-1 bg-indigo-500"
                              />
                            ))}
                         </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Info Section */}
      <div className="pt-8">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2 mb-4">
          <Info className="h-5 w-5 text-indigo-500" />
          How it helps
        </h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="p-5 rounded-3xl bg-white border border-slate-100">
            <h4 className="font-bold text-slate-800 mb-2">Binaural Beats</h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              By presenting two different frequencies to each ear, your brain synchronizes to 
              the difference between them. This is called Brainwave Entrainment and is scientifically 
              linked to enhanced focus, reduced anxiety, and better sleep.
            </p>
          </div>
          <div className="p-5 rounded-3xl bg-white border border-slate-100">
            <h4 className="font-bold text-slate-800 mb-2">Noise Therapy</h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              Constant ambient sound masks irregular background noises (like barking dogs or traffic) 
              that startle the brain. Brown noise specifically has a deeper tone that many find more 
              comfortable for long-duration study or work sessions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
