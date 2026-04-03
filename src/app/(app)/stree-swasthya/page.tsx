'use client';

import { useState } from 'react';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import {
  Heart,
  Droplets,
  Zap,
  Smile,
  Frown,
  Meh,
  MapPin,
  Phone,
  PlusCircle,
  CalendarDays,
  Sparkles,
  Info,
  Navigation,
  Signal,
  Map,
  Search,
  Wifi,
  Smartphone
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { womensHealthResources } from '@/lib/womens-health-data';
import { ClientOnlyDate } from '@/components/client-only-date';
import { cn } from '@/lib/utils';

const symptoms = [
  { id: 'cramps', label: 'Cramps', icon: <Heart className="h-5 w-5 text-rose-500" /> },
  { id: 'fatigue', label: 'Fatigue', icon: <Zap className="h-5 w-5 text-amber-500" /> },
  { id: 'acne', label: 'Acne', icon: <Frown className="h-5 w-5 text-red-400" /> },
  { id: 'bloating', label: 'Bloating', icon: <Droplets className="h-5 w-5 text-blue-400" /> },
];

const moods = [
  { id: 'happy', label: 'Happy', icon: <Smile className="h-5 w-5 text-green-500" /> },
  { id: 'neutral', label: 'Neutral', icon: <Meh className="h-5 w-5 text-gray-500" /> },
  { id: 'sad', label: 'Sad', icon: <Frown className="h-5 w-5 text-blue-500" /> },
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants: Variants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      type: 'spring',
      stiffness: 100,
    },
  },
};

export default function StreeSwasthyaPage() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [periodActive, setPeriodActive] = useState(false);
  const [trackingMode, setTrackingMode] = useState<'gps' | 'cellular'>('cellular');
  const [isLocating, setIsLocating] = useState(false);
  const [smsSync, setSmsSync] = useState(false);

  const toggleSymptom = (symptomId: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(symptomId)
        ? prev.filter((s) => s !== symptomId)
        : [...prev, symptomId]
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-teal-50 p-6 md:p-12 font-sans text-slate-800">
      <motion.div
        className="max-w-5xl mx-auto space-y-8"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        {/* Header Section */}
        <motion.div variants={itemVariants} className="text-center space-y-4">
          <div className="inline-flex items-center justify-center p-3 bg-white/60 backdrop-blur-md rounded-full shadow-sm mb-4">
            <Sparkles className="h-6 w-6 text-rose-500 mr-2" />
            <span className="text-sm font-medium text-rose-700 tracking-wide uppercase">
              Women's Wellness Module
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 drop-shadow-sm">
            Stree Swasthya <span className="text-rose-500">Sakhi</span>
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Your personal companion for menstrual health, hygiene, and local resources. Designed with care for your well-being.
          </p>
        </motion.div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="tracker" className="w-full">
          <motion.div variants={itemVariants} className="flex justify-center mb-8">
            <TabsList className="grid w-full max-w-md grid-cols-2 bg-white/50 backdrop-blur-md p-1 rounded-full shadow-sm border border-white/40">
              <TabsTrigger
                value="tracker"
                className="rounded-full data-[state=active]:bg-gradient-to-r data-[state=active]:from-rose-500 data-[state=active]:to-rose-600 data-[state=active]:text-white transition-all duration-300"
              >
                Cycle Tracker
              </TabsTrigger>
              <TabsTrigger
                value="locator"
                className="rounded-full data-[state=active]:bg-gradient-to-r data-[state=active]:from-teal-500 data-[state=active]:to-teal-600 data-[state=active]:text-white transition-all duration-300"
              >
                Resource Locator
              </TabsTrigger>
            </TabsList>
          </motion.div>

          <TabsContent value="tracker" className="mt-0 outline-none">
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="grid md:grid-cols-12 gap-6"
            >
              {/* Calendar Card */}
              <div className="md:col-span-12 lg:col-span-5">
                <Card className="h-full border-0 shadow-xl bg-white/70 backdrop-blur-lg overflow-hidden">
                  <CardHeader className="bg-gradient-to-r from-rose-100/50 to-transparent">
                    <CardTitle className="flex items-center text-rose-700">
                      <CalendarDays className="mr-2 h-5 w-5" /> Cycle Calendar
                    </CardTitle>
                    <CardDescription>Select dates to log details.</CardDescription>
                  </CardHeader>
                  <CardContent className="p-6 flex justify-center">
                    <style jsx global>{`
                      .rdp-head_row { display: none !important; }
                      .rdp-caption_label { text-transform: capitalize; font-size: 1.1rem; color: #e11d48; }
                    `}</style>
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={setDate}
                      className="rounded-md border-0"
                      classNames={{
                        head_cell: 'hidden',
                        day_selected: 'bg-rose-500 text-white hover:bg-rose-600 focus:bg-rose-600',
                        day_today: 'bg-rose-100 text-rose-900 font-bold',
                        caption: 'flex justify-center pt-1 relative items-center text-rose-600',
                      }}
                    />
                  </CardContent>
                </Card>
              </div>

              {/* Daily Log Card */}
              <div className="md:col-span-12 lg:col-span-7">
                <Card className="h-full border-0 shadow-xl bg-white/70 backdrop-blur-lg">
                  <CardHeader className="bg-gradient-to-r from-teal-100/50 to-transparent">
                    <div className="flex justify-between items-center">
                      <div>
                        <CardTitle className="text-teal-800">Daily Health Log</CardTitle>
                        <CardDescription>
                          Entry for: <span className="font-semibold text-teal-600"><ClientOnlyDate date={date} /></span>
                        </CardDescription>
                      </div>
                      <Badge variant="outline" className="bg-white/50 border-teal-200 text-teal-700">
                        {periodActive ? 'Period Active' : 'No Flow'}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-8 p-6">
                    {/* Flow Switch */}
                    <div className="flex items-center justify-between p-4 rounded-xl bg-white/50 border border-white/60 shadow-sm">
                      <div className="space-y-0.5">
                        <Label className="text-base font-semibold text-slate-800">Menstrual Flow</Label>
                        <p className="text-sm text-slate-500">Is your period active today?</p>
                      </div>
                      <Switch
                        id="period-switch"
                        checked={periodActive}
                        onCheckedChange={setPeriodActive}
                        className="data-[state=checked]:bg-rose-500"
                      />
                    </div>

                    {/* Symptoms */}
                    <div className="space-y-3">
                      <Label className="text-slate-700 font-medium">Recorded Symptoms</Label>
                      <div className="flex flex-wrap gap-3">
                        {symptoms.map((symptom) => {
                          const isSelected = selectedSymptoms.includes(symptom.id);
                          return (
                            <motion.button
                              key={symptom.id}
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => toggleSymptom(symptom.id)}
                              className={cn(
                                "flex items-center gap-2 px-4 py-2 rounded-full border transition-all duration-200 text-sm font-medium",
                                isSelected
                                  ? "bg-gradient-to-r from-slate-800 to-slate-700 text-white border-transparent shadow-md"
                                  : "bg-white border-slate-200 text-slate-600 hover:border-rose-200 hover:bg-rose-50"
                              )}
                            >
                              {symptom.icon}
                              {symptom.label}
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Mood */}
                    <div className="space-y-3">
                      <Label className="text-slate-700 font-medium">Current Mood</Label>
                      <div className="flex flex-wrap gap-3">
                        {moods.map((mood) => {
                          const isSelected = selectedMood === mood.id;
                          return (
                            <motion.button
                              key={mood.id}
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => setSelectedMood(mood.id)}
                              className={cn(
                                "flex items-center gap-2 px-4 py-2 rounded-full border transition-all duration-200 text-sm font-medium",
                                isSelected
                                  ? "bg-teal-600 text-white border-transparent shadow-md"
                                  : "bg-white border-slate-200 text-slate-600 hover:border-teal-200 hover:bg-teal-50"
                              )}
                            >
                              {mood.icon}
                              {mood.label}
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-4 rounded-xl bg-violet-50/50 border border-violet-100 shadow-sm mt-4">
                      <div className="flex items-start gap-3">
                        <Smartphone className="h-5 w-5 text-violet-600 mt-0.5 shrink-0" />
                        <div className="space-y-0.5">
                          <Label className="text-sm font-semibold text-slate-800">Offline SMS Sync</Label>
                          <p className="text-xs text-slate-500 leading-relaxed pr-4">No internet? securely sync your critical cycle data to Swasthya automated servers via Toll-Free SMS.</p>
                        </div>
                      </div>
                      <Switch 
                        id="sms-sync-switch"
                        checked={smsSync}
                        onCheckedChange={setSmsSync}
                        className="data-[state=checked]:bg-violet-500"
                      />
                    </div>

                    <Button className="w-full bg-slate-900 hover:bg-slate-800 text-white shadow-lg shadow-slate-900/20 py-6 text-lg rounded-xl">
                      <PlusCircle className="mr-2 h-5 w-5" /> Save Daily Log
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          </TabsContent>

          <TabsContent value="locator" className="mt-0 outline-none">
            <motion.div 
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ duration: 0.4 }}
            >
              <Card className="border-0 shadow-xl bg-white/70 backdrop-blur-lg min-h-[500px] overflow-hidden relative">
                <CardHeader className="bg-gradient-to-r from-teal-50 to-white pb-6 border-b border-teal-100/50">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div>
                      <CardTitle className="text-2xl text-teal-800 flex items-center gap-2">
                        <MapPin className="h-6 w-6 text-teal-600" /> Hygiene & Dignity Locator
                      </CardTitle>
                      <CardDescription className="text-slate-500 mt-1">
                        Discover subsidized sanitary pads, safe restrooms, and health workers near Ganeshkhind, Pune.
                      </CardDescription>
                    </div>
                    
                    {/* Triangulation Toggle UI */}
                    <div className="shrink-0 bg-white shadow-sm border border-slate-100 rounded-xl p-3 max-w-sm w-full md:w-auto">
                       <div className="flex items-center justify-between mb-3 gap-6">
                         <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                           {trackingMode === 'cellular' ? <Signal className="h-4 w-4 text-violet-500" /> : <Map className="h-4 w-4 text-emerald-500" />}
                           {trackingMode === 'cellular' ? 'Cellular Triangulation' : 'Standard GPS'}
                         </div>
                         <Switch 
                           checked={trackingMode === 'cellular'} 
                           onCheckedChange={(c) => setTrackingMode(c ? 'cellular' : 'gps')}
                           className="data-[state=checked]:bg-violet-500"
                         />
                       </div>
                       
                       {trackingMode === 'cellular' && (
                         <div className="text-xs text-slate-500 bg-slate-50 p-2 rounded-lg border border-slate-100 italic flex items-start gap-2 mb-3">
                           <Info className="h-3.5 w-3.5 shrink-0 mt-0.5 text-violet-400" />
                           <p>Offline Mode Active. Tracking location via local cell tower metadata. Best for low internet connectivity.</p>
                         </div>
                       )}

                       <Button 
                         onClick={() => {
                           setIsLocating(true);
                           setTimeout(() => setIsLocating(false), 2500);
                         }}
                         disabled={isLocating}
                         className={cn("w-full transition-all", trackingMode === 'cellular' ? 'bg-violet-600 hover:bg-violet-700' : 'bg-teal-600 hover:bg-teal-700')}
                       >
                         {isLocating ? (
                           <><Wifi className="h-4 w-4 mr-2 animate-ping" /> Triangulating Signals...</>
                         ) : (
                           <><Search className="h-4 w-4 mr-2" /> Locate Nearby Amenities</>
                         )}
                       </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-6 relative">
                  
                  {isLocating && trackingMode === 'cellular' && (
                     <div className="absolute inset-0 z-10 bg-white/60 backdrop-blur-sm flex flex-col items-center justify-center rounded-b-xl">
                       <motion.div 
                         animate={{ scale: [1, 2, 3], opacity: [0.8, 0.4, 0] }}
                         transition={{ duration: 1.5, repeat: Infinity }}
                         className="w-16 h-16 rounded-full border-4 border-violet-500 absolute"
                       />
                        <motion.div 
                         initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                         className="relative z-20 flex flex-col items-center gap-3 bg-white p-6 rounded-2xl shadow-xl border border-violet-100"
                       >
                         <Signal className="h-8 w-8 text-violet-600 animate-pulse" />
                         <span className="font-semibold text-slate-800 tracking-wide text-sm">Pinging Local Cell Towers...</span>
                       </motion.div>
                     </div>
                  )}

                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {womensHealthResources.map((resource, index) => (
                      <motion.div
                        key={resource.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <Card className="h-full hover:shadow-lg transition-all transform hover:-translate-y-1 bg-white border-slate-100 overflow-hidden group">
                         <div className={cn("h-1.5 w-full", 
                           resource.type.includes('Kendra') ? 'bg-amber-400' :
                           resource.type.includes('Toilet') ? 'bg-blue-400' : 'bg-rose-400'
                         )} />
                          <CardHeader className="pb-3">
                            <div className="flex justify-between items-start gap-2">
                              <CardTitle className="text-base font-bold text-slate-800 leading-tight">
                                {resource.name}
                              </CardTitle>
                              <Badge variant="secondary" className="text-[10px] uppercase font-bold tracking-wider shrink-0">
                                {resource.type.split(' ')[0]}
                              </Badge>
                            </div>
                          </CardHeader>
                          <CardContent className="space-y-4 text-sm pb-6">
                            <div className="flex items-start gap-3 text-slate-600">
                              <MapPin className="h-4 w-4 mt-1 text-teal-500 shrink-0" />
                              <span className="text-sm">{resource.address}</span>
                            </div>
                            {resource.contact && (
                              <div className="flex items-center gap-3 text-slate-600">
                                <Phone className="h-4 w-4 text-teal-500 shrink-0" />
                                <a href={`tel:${resource.contact}`} className="font-medium hover:text-teal-600 underline-offset-4 hover:underline">
                                  {resource.contact}
                                </a>
                              </div>
                            )}
                            {resource.notes && (
                              <div className="bg-slate-50 p-3 rounded-md border border-slate-100">
                                <div className="flex gap-2">
                                   <Info className="h-4 w-4 text-slate-400 shrink-0" />
                                   <p className="text-xs text-slate-600 leading-relaxed italic">"{resource.notes}"</p>
                                </div>
                              </div>
                            )}
                            
                            <div className="pt-2 flex gap-2">
                              <Button size="sm" variant="outline" className="w-full text-xs hover:bg-teal-50 hover:text-teal-700">
                                <Navigation className="h-3 w-3 mr-1.5" /> Navigate
                              </Button>
                              {resource.contact && (
                                 <Button size="sm" variant="default" className="w-full text-xs bg-slate-900 text-white hover:bg-slate-800">
                                   <Phone className="h-3 w-3 mr-1.5" /> Call
                                 </Button>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>
        </Tabs>
      </motion.div>
    </div>
  );
}
