'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { healthCamps } from '@/lib/data';
import { MapPin, Calendar, Clock, Stethoscope, Tent, Map as MapIcon, List } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence, type Variants } from 'framer-motion';

const containerVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 15,
      staggerChildren: 0.1,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1 },
};

export default function HealthCampsPage() {
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-blue-50 p-6 md:p-12 font-sans text-slate-800">
      <motion.div
        className="max-w-6xl mx-auto space-y-8"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        {/* Header */}
         <motion.div variants={itemVariants} className="text-center space-y-2 mb-6">
           <div className="inline-flex items-center justify-center p-3 bg-white/60 backdrop-blur-md rounded-full shadow-sm mb-4">
            <Tent className="h-6 w-6 text-teal-600 mr-2" />
            <span className="text-sm font-medium text-teal-700 tracking-wide uppercase">
              Community Outreach
            </span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
            Health <span className="text-teal-600">Camps</span>
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
             Find free government-sponsored health camps and checkups near Ganeshkhind, Pune.
          </p>
        </motion.div>

        {/* View Toggle */}
        <motion.div variants={itemVariants} className="flex justify-center">
            <div className="bg-white/50 backdrop-blur-md p-1 rounded-full border border-teal-100 shadow-sm inline-flex">
                <button
                    onClick={() => setViewMode('list')}
                    className={`flex items-center gap-2 px-6 py-2 rounded-full text-sm font-medium transition-all ${
                        viewMode === 'list' 
                        ? 'bg-teal-600 text-white shadow-md' 
                        : 'text-slate-600 hover:bg-teal-50'
                    }`}
                >
                    <List className="w-4 h-4" /> List View
                </button>
                <button
                     onClick={() => setViewMode('map')}
                     className={`flex items-center gap-2 px-6 py-2 rounded-full text-sm font-medium transition-all ${
                        viewMode === 'map' 
                        ? 'bg-teal-600 text-white shadow-md' 
                        : 'text-slate-600 hover:bg-teal-50'
                    }`}
                >
                    <MapIcon className="w-4 h-4" /> Map View
                </button>
            </div>
        </motion.div>

        <AnimatePresence mode="wait">
            {viewMode === 'list' ? (
                 <motion.div 
                    key="list"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
                >
                    {healthCamps.map((camp, index) => (
                    <motion.div 
                        key={camp.id}
                        variants={itemVariants}
                        whileHover={{ y: -5 }}
                        transition={{ type: "spring", stiffness: 300 }}
                    >
                        <Card className="h-full flex flex-col border-0 shadow-lg bg-white/80 backdrop-blur-md hover:shadow-xl transition-all overflow-hidden group">
                            <div className="h-2 w-full bg-gradient-to-r from-teal-400 to-blue-500" />
                            <CardHeader>
                            <CardTitle className="text-xl text-slate-800 group-hover:text-teal-700 transition-colors">{camp.name}</CardTitle>
                            <CardDescription className="flex items-center gap-1">
                                <span className="w-2 h-2 rounded-full bg-teal-400" />
                                Organized by: {camp.organizer}
                            </CardDescription>
                            </CardHeader>
                            <CardContent className="flex-grow space-y-4">
                            <div className="flex items-start gap-3 text-sm text-slate-600 bg-teal-50/50 p-3 rounded-lg">
                                <MapPin className="h-5 w-5 mt-0.5 flex-shrink-0 text-teal-600" />
                                <span className="font-medium">{camp.address}</span>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-3">
                                <div className="flex items-center gap-2 text-sm text-slate-600 bg-blue-50/50 p-2 rounded-lg">
                                    <Calendar className="h-4 w-4 flex-shrink-0 text-blue-500" />
                                    <span>{camp.date}</span>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-slate-600 bg-blue-50/50 p-2 rounded-lg">
                                    <Clock className="h-4 w-4 flex-shrink-0 text-blue-500" />
                                    <span>{camp.time}</span>
                                </div>
                            </div>

                            <div className="pt-2">
                                <div className="flex items-center gap-2 mb-2">
                                    <Stethoscope className="h-4 w-4 text-teal-600" />
                                    <span className='font-semibold text-slate-700 text-sm'>Services:</span>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {camp.services.map((service) => (
                                    <Badge key={service} variant="secondary" className="bg-white border border-teal-100 text-teal-700 hover:bg-teal-50">
                                        {service}
                                    </Badge>
                                    ))}
                                </div>
                            </div>
                            </CardContent>
                            <CardFooter className="pt-4 border-t border-slate-100">
                            <Button variant="outline" className="w-full hover:bg-teal-600 hover:text-white border-teal-200 text-teal-700 transition-all">
                                <MapPin className="w-4 h-4 mr-2" /> Get Directions
                            </Button>
                            </CardFooter>
                        </Card>
                    </motion.div>
                    ))}
                </motion.div>
            ) : (
                <motion.div
                    key="map"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                >
                    <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-md overflow-hidden h-[500px] flex items-center justify-center relative">
                        <div className="absolute inset-0 bg-teal-50/50" />
                        <div className="text-center z-10 space-y-4">
                            <div className="w-20 h-20 bg-teal-100 rounded-full flex items-center justify-center mx-auto animate-pulse">
                                <MapIcon className="w-10 h-10 text-teal-600" />
                            </div>
                            <h3 className="text-xl font-bold text-slate-700">Interactive Map View</h3>
                            <p className="text-slate-500">Coming soon! Visualize health camps on a live map.</p>
                            <Button onClick={() => setViewMode('list')} variant="link" className="text-teal-600">
                                Back to List
                            </Button>
                        </div>
                    </Card>
                </motion.div>
            )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
