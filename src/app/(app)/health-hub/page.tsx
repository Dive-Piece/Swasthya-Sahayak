'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Sun,
  CloudRain,
  Snowflake,
  Wind,
  PlusCircle,
  Bell,
  Heart,
  Brain,
  Sparkles,
  Zap,
  CalendarDays,
  Clock
} from 'lucide-react';
import { healthTips, seasonalTips, reminders } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { motion, type Variants } from 'framer-motion';

const categoryIcons = {
  "General Wellness": <Heart className="h-4 w-4" />,
  "Fitness": <Zap className="h-4 w-4" />,
  "Nutrition": <Heart className="h-4 w-4" />,
  "Mental Health": <Brain className="h-4 w-4" />,
  "Hygiene": <Sparkles className="h-4 w-4" />,
}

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
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1 },
};

export default function HealthHubPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50 p-6 md:p-12 font-sans text-slate-800">
      <motion.div
        className="max-w-6xl mx-auto space-y-8"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        {/* Header */}
         <motion.div variants={itemVariants} className="text-center space-y-2 mb-6">
           <div className="inline-flex items-center justify-center p-3 bg-white/60 backdrop-blur-md rounded-full shadow-sm mb-4">
            <Sun className="h-6 w-6 text-orange-500 mr-2" />
            <span className="text-sm font-medium text-orange-700 tracking-wide uppercase">
              Daily Vitality Center
            </span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
            Health <span className="text-orange-500">Hub</span>
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
             Daily tips, seasonal advice, and reminders to keep you energized and healthy.
          </p>
        </motion.div>

        <Tabs defaultValue="tips" className="space-y-8">
          <TabsList className="grid w-full grid-cols-3 md:w-[600px] md:mx-auto bg-white/50 backdrop-blur-md p-1 rounded-full border border-orange-100 shadow-sm">
            <TabsTrigger 
                value="tips" 
                className="rounded-full data-[state=active]:bg-orange-500 data-[state=active]:text-white transition-all"
            >
                Health Tips
            </TabsTrigger>
            <TabsTrigger 
                value="reminders"
                className="rounded-full data-[state=active]:bg-orange-500 data-[state=active]:text-white transition-all"
            >
                My Reminders
            </TabsTrigger>
            <TabsTrigger 
                value="almanac"
                className="rounded-full data-[state=active]:bg-orange-500 data-[state=active]:text-white transition-all"
            >
                Seasonal Almanac
            </TabsTrigger>
          </TabsList>

          <TabsContent value="tips" className="outline-none">
            <motion.div 
                variants={containerVariants} 
                initial="hidden" 
                animate="visible"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {healthTips.map((tip, index) => (
                <motion.div variants={itemVariants} key={tip.id}>
                    <Card className="h-full border-0 shadow-lg bg-white/80 backdrop-blur-md hover:shadow-xl hover:bg-orange-50/50 transition-all cursor-pointer group">
                        <CardContent className="p-6 flex flex-col items-start gap-4">
                            <div className="p-3 bg-orange-100 rounded-2xl text-orange-600 group-hover:bg-orange-500 group-hover:text-white transition-colors">
                                {categoryIcons[tip.category as keyof typeof categoryIcons] || <Heart />}
                            </div>
                            <div>
                                <Badge variant="outline" className="mb-2 border-orange-200 text-orange-700 bg-orange-50">
                                    {tip.category}
                                </Badge>
                                <p className="font-medium text-slate-700 leading-relaxed group-hover:text-slate-900">
                                    {tip.tip}
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>
              ))}
            </motion.div>
          </TabsContent>

          <TabsContent value="reminders" className="outline-none">
            <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-lg">
              <CardHeader className="flex flex-row items-center justify-between border-b border-orange-100 pb-6">
                <div>
                  <CardTitle className="text-2xl text-slate-800">My Reminders</CardTitle>
                  <CardDescription>
                    Stay on track with your medications and appointments.
                  </CardDescription>
                </div>
                <Button size="sm" className="bg-orange-600 hover:bg-orange-700 text-white rounded-full px-6">
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add New
                </Button>
              </CardHeader>
              <CardContent className="p-6 md:p-8 space-y-6">
                {reminders.length > 0 ? (
                  reminders.map((reminder, index) => (
                    <motion.div 
                        initial={{ opacity: 0, x: -10 }} 
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        key={reminder.id} 
                        className="flex items-center justify-between p-4 border border-orange-100 rounded-2xl bg-white hover:border-orange-200 hover:shadow-md transition-all"
                    >
                      <div className="flex items-center gap-4">
                        <div className="bg-orange-100 text-orange-600 p-3 rounded-full">
                          <Bell className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-800">{reminder.title}</p>
                          <p className="text-sm text-slate-500">{reminder.type}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-lg font-bold text-orange-600 bg-orange-50 px-4 py-2 rounded-xl">
                        <Clock className="w-4 h-4" />
                        {reminder.time}
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="text-center text-slate-400 py-12 flex flex-col items-center">
                    <CalendarDays className="w-12 h-12 mb-4 opacity-20" />
                    <p>You have no reminders set.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="almanac" className="outline-none">
            <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-lg">
              <CardHeader className="border-b border-orange-100 pb-6">
                <CardTitle className="text-2xl text-slate-800">Seasonal Almanac</CardTitle>
                <CardDescription>
                  Health advice tailored to the current season in your region (Location: <span className="text-orange-600 font-medium">Ganeshkhind, Pune</span>).
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6 md:p-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {Object.entries(seasonalTips).map(([season, tip], index) => {
                      let Icon = Sun;
                      let bgGradient = "from-yellow-100 to-orange-100";
                      let textColor = "text-orange-700";

                      if (season === 'Monsoon') { Icon = CloudRain; bgGradient = "from-blue-100 to-slate-200"; textColor = "text-blue-700"; }
                      if (season === 'Winter') { Icon = Snowflake; bgGradient = "from-cyan-100 to-blue-100"; textColor = "text-cyan-700"; }
                      if (season === 'Harvest') { Icon = Wind; bgGradient = "from-green-100 to-emerald-100"; textColor = "text-green-700"; }

                      return (
                        <motion.div 
                            key={season}
                             initial={{ opacity: 0, scale: 0.9 }}
                             animate={{ opacity: 1, scale: 1 }}
                             transition={{ delay: index * 0.1 }}
                        >
                            <Card className={`h-full border-0 bg-gradient-to-br ${bgGradient} text-slate-800 overflow-hidden relative group hover:scale-[1.02] transition-transform duration-300`}>
                                <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/30 rounded-full blur-2xl" />
                                
                                <CardHeader className='flex-row items-center gap-3 pb-2 relative z-10'>
                                   <div className={`p-2 bg-white/60 rounded-lg ${textColor}`}>
                                        <Icon className="w-5 h-5"/>
                                   </div>
                                   <CardTitle className={`text-lg font-bold ${textColor}`}>{season}</CardTitle>
                                </CardHeader>
                                <CardContent className="relative z-10">
                                    <p className="text-sm font-medium opacity-80 leading-relaxed">{tip}</p>
                                </CardContent>
                            </Card>
                        </motion.div>
                      )
                    })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </motion.div>
    </div>
  );
}
