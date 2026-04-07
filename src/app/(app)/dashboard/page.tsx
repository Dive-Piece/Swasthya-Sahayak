'use client';

import Link from 'next/link';
import { motion, type Variants } from 'framer-motion';
import {
  HeartPulse,
  FileScan,
  CircleDollarSign,
  BookHeart,
  Tent,
  ArrowRight,
  MessageSquare,
  Siren,
  ScanSearch,
  Scale,
  BrainCircuit,
  Feather,
  Mic,
  Activity,
  CalendarCheck,
  Headphones,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

// Dashboard Data
const quickActions = [
  { title: 'Vani Assistant', icon: Mic, href: '/vani-sahayak', color: 'text-violet-500', bg: 'bg-violet-50', border: 'border-violet-100', highlight: 'bg-violet-500' },
  { title: 'Check Symptoms', icon: HeartPulse, href: '/symptom-analyzer', color: 'text-rose-500', bg: 'bg-rose-50', border: 'border-rose-100', highlight: 'bg-rose-500' },
  { title: 'Stree Swasthya', icon: Feather, href: '/stree-swasthya', color: 'text-pink-500', bg: 'bg-pink-50', border: 'border-pink-100', highlight: 'bg-pink-500' },
  { title: 'Scan Rx', icon: FileScan, href: '/prescription-reader', color: 'text-amber-500', bg: 'bg-amber-50', border: 'border-amber-100', highlight: 'bg-amber-500' },
];

const insightsFeatures = [
  { title: 'Brain Beats', desc: 'Neuro-acoustic focus & calm.', icon: Headphones, href: '/brain-beats', color: 'text-indigo-600', bg: 'bg-indigo-50' },
  { title: 'Visual Scanner', desc: 'Scan skin or oral images.', icon: ScanSearch, href: '/visual-scanner', color: 'text-blue-500', bg: 'bg-blue-50' },
  { title: 'Diet & Nutrition', desc: 'Meal & local diet tips.', icon: Scale, href: '/nutrition-analyzer', color: 'text-emerald-500', bg: 'bg-emerald-50' },
  { title: 'Mental Wellness', desc: 'Emotional AI support.', icon: BrainCircuit, href: '/mental-wellness', color: 'text-indigo-500', bg: 'bg-indigo-50' },
];

const communityFeatures = [
  { title: 'Daily Health Hub', desc: 'Tips & reminders.', icon: BookHeart, href: '/health-hub', btn: 'bg-sky-100 text-sky-700 hover:bg-sky-200' },
  { title: 'Upcoming Camps', desc: 'Free local checkups.', icon: Tent, href: '/health-camps', btn: 'bg-orange-100 text-orange-700 hover:bg-orange-200' },
  { title: 'SOS Emergency', desc: '112 & local help.', icon: Siren, href: '/emergency-contacts', btn: 'bg-red-100 text-red-700 hover:bg-red-200' },
];

// Animations
const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
};

const itemVariants: Variants = {
  hidden: { y: 20, opacity: 0, filter: 'blur(4px)' },
  visible: {
    y: 0,
    opacity: 1,
    filter: 'blur(0px)',
    transition: { type: 'spring', stiffness: 100, damping: 20 },
  },
};

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-12 font-sans overflow-x-hidden selection:bg-indigo-100 selection:text-indigo-900">
      
      {/* Background ambient glowing orbs */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-200/40 blur-[120px] mix-blend-multiply" />
        <div className="absolute top-[20%] right-[-10%] w-[40%] h-[40%] rounded-full bg-pink-200/40 blur-[120px] mix-blend-multiply" />
        <div className="absolute bottom-[-10%] left-[20%] w-[60%] h-[60%] rounded-full bg-sky-200/30 blur-[120px] mix-blend-multiply" />
      </div>

      <motion.div
        className="relative z-10 max-w-[1400px] mx-auto flex flex-col gap-8 md:gap-12"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        {/* ── HERO BANNER ────────────────────────────────────────── */}
        <motion.div variants={itemVariants} className="w-full">
          <div className="relative overflow-hidden rounded-[2.5rem] bg-indigo-950 px-6 py-12 md:px-12 md:py-16 shadow-2xl shadow-indigo-900/20 isolate">
            {/* Inner glow & pattern */}
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 mix-blend-overlay z-0" />
            <div className="absolute right-0 top-0 w-1/2 h-full bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-400/30 via-transparent to-transparent z-0" />
            
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="text-center md:text-left space-y-4 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-md">
                  <Activity className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-semibold text-emerald-50 tracking-wide uppercase">All systems nominal</span>
                </div>
                
                <h1 className="text-4xl md:text-6xl font-extrabold text-white tracking-tight leading-tight">
                  Namaste, <br className="hidden md:block"/>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 to-indigo-100">Anmol.</span>
                </h1>
                
                <p className="text-indigo-200 text-lg md:text-xl font-medium max-w-lg">
                  Swasthya AI is ready. How are you feeling today?
                </p>
              </div>

              <div className="w-full md:w-auto shrink-0 flex flex-col gap-3">
                <Button asChild className="w-full md:w-auto bg-white hover:bg-slate-50 text-indigo-950 rounded-2xl h-14 px-8 text-base shadow-xl shadow-white/10 group transition-all duration-300 hover:scale-105">
                  <Link href="/ai-chat">
                    <MessageSquare className="mr-3 h-5 w-5 text-indigo-600 transition-transform group-hover:rotate-12" />
                    Chat with Doc AI
                  </Link>
                </Button>
                <div className="flex items-center justify-center gap-2 text-indigo-300 text-sm font-medium">
                  <CalendarCheck className="w-4 h-4"/>
                  <span>Next Appt: <strong className="text-white">None</strong></span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* ── QUICK ACTIONS (Bento Grid Style) ────────────────────── */}
        <div className="space-y-4">
          <motion.div variants={itemVariants} className="flex items-center justify-between px-2">
            <h2 className="text-xl md:text-2xl font-bold text-slate-800 tracking-tight">Quick Actions</h2>
          </motion.div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {quickActions.map((action, i) => (
              <motion.div key={action.title} variants={itemVariants}>
                <Link href={action.href} className="group block focus:outline-none">
                  <div className={cn(
                    "relative overflow-hidden flex flex-col items-start gap-4 p-5 md:p-6 rounded-[2rem] bg-white border transition-all duration-500 ease-out",
                    "hover:shadow-2xl hover:shadow-slate-200/50 hover:-translate-y-1.5",
                    action.border
                  )}>
                    {/* Hover highlight line */}
                    <div className={cn("absolute top-0 left-0 right-0 h-1 md:h-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-500", action.highlight)} />
                    
                    <div className={cn("p-3.5 rounded-2xl transition-all duration-500 group-hover:scale-110 group-active:scale-95", action.bg)}>
                      <action.icon className={cn("w-7 h-7 md:w-8 md:h-8", action.color)} />
                    </div>
                    
                    <div className="space-y-1 w-full">
                      <h3 className="font-bold text-slate-800 text-base md:text-lg leading-tight transition-colors group-hover:text-slate-950">
                        {action.title}
                      </h3>
                      <div className="flex items-center text-slate-400 text-xs font-semibold uppercase tracking-wider group-hover:text-slate-600 transition-colors">
                        Launch <ArrowRight className="ml-1 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 w-3 h-3 transition-all duration-300" />
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>

        {/* ── MAIN CONTENT TWO COLUMNS ─────────────────────────────── */}
        <div className="grid md:grid-cols-12 gap-8 md:gap-10">
          
          {/* Left Col: Insights & Analysis */}
          <div className="md:col-span-8 space-y-4">
             <motion.div variants={itemVariants} className="px-2">
              <h2 className="text-xl md:text-2xl font-bold text-slate-800 tracking-tight">Health Insights</h2>
            </motion.div>

            <div className="grid sm:grid-cols-2 gap-4 md:gap-6">
              {insightsFeatures.map((feature) => (
                <motion.div key={feature.title} variants={itemVariants}>
                  <Link href={feature.href} className="group flex items-center gap-4 p-4 md:p-5 rounded-3xl bg-white border border-slate-100/60 shadow-sm hover:shadow-xl hover:shadow-slate-200/40 hover:-translate-y-1 transition-all duration-300">
                    <div className={cn("p-4 rounded-2xl shrink-0 transition-transform duration-300 group-hover:rotate-6", feature.bg)}>
                      <feature.icon className={cn("w-6 h-6", feature.color)} />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-slate-800 text-base mb-0.5">{feature.title}</h3>
                      <p className="text-sm font-medium text-slate-500 line-clamp-1">{feature.desc}</p>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center shrink-0 group-hover:bg-indigo-50 transition-colors">
                       <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>

            {/* Smartwatch placeholder removed */}
          </div>

          {/* Right Col: Community & Alerts */}
          <div className="md:col-span-4 space-y-4">
             <motion.div variants={itemVariants} className="px-2">
              <h2 className="text-xl md:text-2xl font-bold text-slate-800 tracking-tight">Community</h2>
            </motion.div>

            <div className="flex flex-col gap-4">
               {communityFeatures.map((item) => (
                 <motion.div key={item.title} variants={itemVariants}>
                    <div className="flex flex-col gap-3 p-5 md:p-6 rounded-3xl bg-white border border-slate-100 shadow-sm hover:shadow-lg transition-all duration-300 relative overflow-hidden group">
                       <div className="flex items-start justify-between z-10 relative">
                          <div className="p-3 bg-slate-50 rounded-2xl">
                             <item.icon className="w-6 h-6 text-slate-700" />
                          </div>
                          <Button asChild size="sm" className={cn("rounded-full font-bold px-4 hover:scale-105 transition-transform", item.btn)}>
                              <Link href={item.href}>View</Link>
                          </Button>
                       </div>
                       <div className="z-10 relative mt-2 text-left">
                          <h3 className="font-extrabold text-slate-800 text-lg">{item.title}</h3>
                          <p className="text-sm font-medium text-slate-500">{item.desc}</p>
                       </div>
                    </div>
                 </motion.div>
               ))}
            </div>
          </div>

        </div>
      </motion.div>
    </div>
  );
}
