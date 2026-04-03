'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { emergencyContacts } from '@/lib/data';
import { Phone, Hospital, Shield, Biohazard, WifiOff, Siren, PhoneCall } from 'lucide-react';
import type { EmergencyContact } from '@/lib/definitions';
import { useAppStatus } from '@/context/app-status-context';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { motion, type Variants } from 'framer-motion';

const contactIcons: { [key in EmergencyContact['type']]: React.ReactElement } = {
  Police: <Shield className="w-8 h-8 text-blue-600" />,
  Ambulance: <Siren className="w-8 h-8 text-red-600" />,
  Hospital: <Hospital className="w-8 h-8 text-green-600" />,
  'Poison Control': <Biohazard className="w-8 h-8 text-yellow-600" />,
};

const getIconForType = (type: EmergencyContact['type']) => {
    return contactIcons[type] || <Phone className="w-8 h-8 text-slate-600" />;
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

export default function EmergencyContactsPage() {
  const { isOffline } = useAppStatus();
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-red-50 p-6 md:p-12 font-sans text-slate-800">
      <motion.div
        className="max-w-5xl mx-auto space-y-8"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        {/* Header - Designed for Urgency */}
         <motion.div variants={itemVariants} className="text-center space-y-2 mb-8">
           <div className="inline-flex items-center justify-center p-3 bg-red-100 rounded-full shadow-sm mb-4 animate-pulse">
            <Siren className="h-8 w-8 text-red-600 mr-2" />
            <span className="text-sm font-bold text-red-700 tracking-wide uppercase">
              Emergency Response
            </span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
            Pune <span className="text-red-600">Helplines</span>
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
             Quick access to local emergency services. <span className="font-semibold text-red-600">Tap a card to call immediately.</span>
          </p>
        </motion.div>

        {isOffline && (
            <motion.div variants={itemVariants}>
                <Alert className="mb-6 bg-slate-900 text-white border-none shadow-lg">
                    <WifiOff className="h-4 w-4 text-slate-400" />
                    <AlertTitle className="font-bold">Offline Mode Active</AlertTitle>
                    <AlertDescription className="text-slate-300">
                        These numbers are saved to your device and can be accessed without internet.
                    </AlertDescription>
                </Alert>
            </motion.div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {emergencyContacts.map((contact, index) => (
                <motion.div 
                    key={contact.id} 
                    variants={itemVariants}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                >
                    <a href={`tel:${contact.phone}`} className="block h-full">
                        <Card className="h-full border-0 shadow-lg bg-white/90 backdrop-blur-lg hover:shadow-2xl hover:ring-2 hover:ring-red-400 transition-all cursor-pointer group overflow-hidden relative">
                             {/* Hover Gradient Overlay */}
                             <div className="absolute inset-0 bg-red-500/0 group-hover:bg-red-500/5 transition-colors duration-300" />
                             
                           <CardHeader className="flex flex-row items-center gap-5 pb-4 relative z-10">
                             <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 shadow-inner group-hover:bg-white transition-colors">
                                {getIconForType(contact.type)}
                             </div>
                             <div>
                                <p className="font-bold text-xl text-slate-800 group-hover:text-red-700 transition-colors">{contact.name}</p>
                                <p className="text-sm text-slate-500 font-medium uppercase tracking-wider">{contact.type}</p>
                            </div>
                           </CardHeader>
                           <CardContent className="relative z-10">
                                <div className="flex items-center justify-between bg-slate-50 rounded-xl p-4 border border-slate-100 group-hover:border-red-200 group-hover:bg-red-50 transition-colors">
                                    <span className="text-2xl font-black text-slate-900 tracking-tight">{contact.phone}</span>
                                    <div className="bg-green-500 text-white p-2 rounded-full shadow-md group-hover:scale-110 transition-transform">
                                        <PhoneCall className="w-5 h-5" />
                                    </div>
                                </div>
                                <p className="text-xs text-center mt-3 text-slate-400 group-hover:text-red-400 transition-colors">
                                    Tap to Dial
                                </p>
                           </CardContent>
                        </Card>
                    </a>
                </motion.div>
            ))}
        </div>

        <motion.div variants={itemVariants} className="bg-red-50 border border-red-100 rounded-xl p-6 text-center mt-8">
            <p className="text-red-800 font-medium">
                In case of extreme emergency, always dial <span className="font-bold text-xl">112</span> for the National Emergency Response Service.
            </p>
        </motion.div>
      </motion.div>
    </div>
  );
}
