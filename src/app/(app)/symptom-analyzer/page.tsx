'use client';

import { useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Loader2, Lightbulb, Stethoscope, Pilcrow, AlertTriangle, WifiOff, HeartPulse, Activity } from 'lucide-react';
import { analyzeSymptoms, type AnalyzeSymptomsOutput } from '@/ai/flows/analyze-symptoms-for-possible-causes';
import { recommendTreatmentSuggestions, type TreatmentSuggestionsOutput } from '@/ai/flows/recommend-treatment-suggestions';
import { adviseOnDoctorReferralNecessity, type AdviseOnDoctorReferralNecessityOutput } from '@/ai/flows/advise-on-doctor-referral-necessity';
import { useToast } from '@/hooks/use-toast';
import { useAppStatus } from '@/context/app-status-context';
import { cn } from '@/lib/utils';

const formSchema = z.object({
  symptoms: z.string().min(10, 'Please describe your symptoms in more detail.'),
  age: z.coerce.number().optional(),
  gender: z.enum(['male', 'female', 'other']).optional(),
  knownConditions: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

type AnalysisResult = {
  symptomsAnalysis: AnalyzeSymptomsOutput;
  treatmentSuggestions: TreatmentSuggestionsOutput;
  doctorReferral: AdviseOnDoctorReferralNecessityOutput;
};

const containerVariants = {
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

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};

export default function SymptomAnalyzerPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const { toast } = useToast();
  const { isOffline } = useAppStatus();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      symptoms: '',
      knownConditions: '',
    },
  });

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    setIsLoading(true);
    setAnalysisResult(null);

    // Scroll to results area slightly
    window.scrollTo({ top: 300, behavior: 'smooth' });

    if (isOffline) {
        toast({
            title: "You are offline",
            description: "Your symptom analysis will begin automatically when you reconnect to the internet.",
        });
        setIsLoading(false);
        return;
    }

    try {
      const symptomsAnalysis = await analyzeSymptoms(data);
      const [treatmentSuggestions, doctorReferral] = await Promise.all([
        recommendTreatmentSuggestions({ symptoms: data.symptoms, userContext: `Age: ${data.age}, Gender: ${data.gender}, Known Conditions: ${data.knownConditions}` }),
        adviseOnDoctorReferralNecessity({ symptoms: data.symptoms, potentialCauses: symptomsAnalysis.possibleCauses.join(', '), riskFactors: data.knownConditions || 'None' })
      ]);
      setAnalysisResult({ symptomsAnalysis, treatmentSuggestions, doctorReferral });
    } catch (error) {
      console.error('Analysis failed:', error);
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: 'Could not get analysis from AI. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-teal-50 p-6 md:p-12 font-sans text-slate-800">
      <motion.div
        className="max-w-4xl mx-auto space-y-8"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
         {/* Header */}
        <motion.div variants={itemVariants} className="text-center space-y-2 mb-6">
          <div className="inline-flex items-center justify-center p-3 bg-white/60 backdrop-blur-md rounded-full shadow-sm mb-4">
            <HeartPulse className="h-6 w-6 text-rose-500 mr-2" />
            <span className="text-sm font-medium text-rose-700 tracking-wide uppercase">
              AI Health Assistant
            </span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
            Symptom <span className="text-rose-500">Analyzer</span>
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
             Describe your symptoms below to get AI-powered insights, potential causes, and actionable advice.
          </p>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="border-0 shadow-xl bg-white/70 backdrop-blur-lg overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-rose-50 to-transparent pb-6">
              <CardTitle className="text-xl text-slate-800">Your Symptoms</CardTitle>
              <CardDescription>
                Provide as much detail as possible for the best results.
              </CardDescription>
               {isOffline && (
                <Alert className="mt-4 bg-amber-50 border-amber-200">
                    <WifiOff className="h-4 w-4 text-amber-600" />
                    <AlertTitle className="text-amber-800">Offline Mode</AlertTitle>
                    <AlertDescription className="text-amber-700">
                    You can fill out your symptoms now. The analysis will be queued and run automatically when you are back online.
                    </AlertDescription>
                </Alert>
                )}
            </CardHeader>
            <CardContent className="p-6 md:p-8">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="symptoms"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-slate-700 font-medium">Describe Symptoms</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="e.g., I have had a throbbing headache on the left side for 2 days, accompanied by nausea and sensitivity to light." 
                            {...field} 
                            rows={4} 
                            className="bg-white/50 border-slate-200 focus:border-rose-400 focus:ring-rose-200 transition-all resize-none text-base"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="age"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-slate-700 font-medium">Age (Optional)</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="e.g., 30" {...field} className="bg-white/50 border-slate-200 focus:border-rose-400 focus:ring-rose-200" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="gender"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-slate-700 font-medium">Gender (Optional)</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="bg-white/50 border-slate-200 focus:ring-rose-200">
                                <SelectValue placeholder="Select gender" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="male">Male</SelectItem>
                              <SelectItem value="female">Female</SelectItem>
                              <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="knownConditions"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-slate-700 font-medium">Pre-existing Conditions (Optional)</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="e.g., Diabetes, Migraine history" 
                            {...field} 
                            className="bg-white/50 border-slate-200 focus:border-rose-400 focus:ring-rose-200" 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button 
                    type="submit" 
                    disabled={isLoading} 
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white shadow-lg shadow-slate-900/20 py-6 text-lg rounded-xl transition-all active:scale-[0.98]"
                  >
                    {isLoading ? <Loader2 className="animate-spin mr-2" /> : isOffline ? 'Queue Analysis' : <><Activity className="mr-2 h-5 w-5" /> Analyze Symptoms</>}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </motion.div>

        {isLoading && !isOffline && (
           <motion.div 
             initial={{ opacity: 0 }} 
             animate={{ opacity: 1 }}
             className="flex flex-col justify-center items-center gap-4 py-12 text-slate-500"
           >
            <div className="relative">
              <div className="absolute inset-0 bg-rose-200 rounded-full blur-xl opacity-50 animate-pulse"></div>
              <Loader2 className="h-10 w-10 animate-spin text-rose-500 relative z-10" />
            </div>
            <p className="font-medium animate-pulse">Analyzing symptoms with AI...</p>
           </motion.div>
        )}

        <AnimatePresence>
          {analysisResult && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ type: 'spring', duration: 0.6 }}
            >
              <Card className="border-0 shadow-2xl bg-white/80 backdrop-blur-xl overflow-hidden ring-1 ring-slate-100">
                <CardHeader className="bg-slate-50/50 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                     <div className="p-2 bg-teal-100 rounded-lg">
                        <Stethoscope className="h-6 w-6 text-teal-700" />
                     </div>
                     <div>
                        <CardTitle className="text-xl text-slate-900">Analysis Results</CardTitle>
                        <CardDescription>Based on the symptoms provided</CardDescription>
                     </div>
                  </div>

                   <Alert variant={analysisResult.doctorReferral.isDoctorReferralNecessary ? 'destructive' : 'default'} className={cn("mt-6 border-l-4", analysisResult.doctorReferral.isDoctorReferralNecessary ? "border-l-red-500 bg-red-50 text-red-900" : "border-l-green-500 bg-green-50 text-green-900 border-green-200")}>
                    <AlertTriangle className={cn("h-5 w-5", analysisResult.doctorReferral.isDoctorReferralNecessary ? "text-red-600" : "text-green-600")} />
                    <AlertTitle className="text-lg font-bold ml-2">
                        {analysisResult.doctorReferral.isDoctorReferralNecessary ? 'Doctor Referral Recommended' : 'Self-Care May Be Sufficient'}
                    </AlertTitle>
                    <AlertDescription className="ml-2 mt-2 text-sm leading-relaxed opacity-90">
                      <div className="grid md:grid-cols-2 gap-4">
                        <div><strong>Urgency:</strong> {analysisResult.doctorReferral.urgency}</div>
                        <div><strong>Rationale:</strong> {analysisResult.doctorReferral.rationale}</div>
                      </div>
                    </AlertDescription>
                  </Alert>
                </CardHeader>
                <CardContent className="p-0">
                  <Accordion type="single" collapsible defaultValue="item-1" className="w-full">
                    <AccordionItem value="item-1" className="border-b border-slate-100">
                      <AccordionTrigger className='px-6 py-4 hover:bg-slate-50 transition-colors text-base font-semibold text-slate-800'>
                          <div className="flex items-center">
                              <Activity className="mr-3 h-5 w-5 text-rose-500"/> Possible Causes
                          </div>
                      </AccordionTrigger>
                      <AccordionContent className="px-6 pb-6 pt-2 bg-slate-50/30">
                        <ul className="space-y-2">
                          {analysisResult.symptomsAnalysis.possibleCauses.map((cause, index) => (
                            <motion.li 
                                key={index} 
                                initial={{ opacity: 0, x: -10 }} 
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.1 }}
                                className="flex items-start gap-2 text-slate-700"
                            >
                                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-rose-400 flex-shrink-0" />
                                <span>{cause}</span>
                            </motion.li>
                          ))}
                        </ul>
                      </AccordionContent>
                    </AccordionItem>

                    <AccordionItem value="item-2" className="border-b border-slate-100">
                      <AccordionTrigger className='px-6 py-4 hover:bg-slate-50 transition-colors text-base font-semibold text-slate-800'>
                         <div className="flex items-center">
                              <Lightbulb className="mr-3 h-5 w-5 text-amber-500"/> Treatment Suggestions
                          </div>
                      </AccordionTrigger>
                      <AccordionContent className="px-6 pb-6 pt-2 bg-slate-50/30 space-y-4">
                        {analysisResult.treatmentSuggestions.suggestions.map((suggestion, index) => (
                          <motion.div 
                            key={index} 
                            initial={{ opacity: 0 }} 
                            animate={{ opacity: 1 }}
                            className="p-4 bg-white rounded-xl border border-slate-100 shadow-sm"
                           >
                            <h4 className="font-bold text-slate-900 mb-1">{suggestion.treatment}</h4>
                            <div className="text-sm text-slate-600 space-y-1">
                                <p><span className="font-medium text-slate-500">Dosage:</span> {suggestion.dosage}</p>
                                <p><span className="font-medium text-slate-500">Why:</span> {suggestion.reason}</p>
                            </div>
                             {suggestion.medicalConsultationNeeded && (
                                 <div className="mt-3 inline-flex items-center px-2 py-1 bg-red-50 text-red-700 text-xs font-medium rounded">
                                     <AlertTriangle className="w-3 h-3 mr-1" /> Consult Doctor
                                 </div>
                             )}
                          </motion.div>
                        ))}
                      </AccordionContent>
                    </AccordionItem>
                    
                    <AccordionItem value="item-3" className="border-b-0">
                       <AccordionTrigger className='px-6 py-4 hover:bg-slate-50 transition-colors text-base font-semibold text-slate-800'>
                           <div className="flex items-center">
                              <Pilcrow className="mr-3 h-5 w-5 text-blue-500"/> Recommended Next Steps
                          </div>
                      </AccordionTrigger>
                      <AccordionContent className="px-6 pb-6 pt-2 bg-slate-50/30">
                        <ul className="space-y-2">
                          {analysisResult.symptomsAnalysis.nextSteps.map((step, index) => (
                             <motion.li 
                                key={index} 
                                initial={{ opacity: 0, x: -10 }} 
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.1 }}
                                className="flex items-start gap-2 text-slate-700"
                            >
                                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-blue-400 flex-shrink-0" />
                                <span>{step}</span>
                            </motion.li>
                          ))}
                        </ul>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
