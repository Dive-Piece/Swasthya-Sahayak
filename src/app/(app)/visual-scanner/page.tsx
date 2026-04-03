'use client';

import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Loader2, Upload, ScanLine, AlertTriangle, ScanSearch, ImageIcon, Microscope } from 'lucide-react';
import { analyzeVisualHealth, type AnalyzeVisualHealthOutput } from '@/ai/flows/analyze-visual-health';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const formSchema = z.object({
  imageFile: z
    .instanceof(File, { message: 'Please upload an image file.' })
    .refine((file) => file.size < 5 * 1024 * 1024, 'File size should be less than 5MB.')
    .refine((file) => ['image/jpeg', 'image/png', 'image/webp'].includes(file.type), 'Only .jpg, .png, and .webp formats are supported.'),
  region: z.enum(['skin', 'oral'], { required_error: 'Please select a region.' }),
});

type FormValues = z.infer<typeof formSchema>;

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

export default function VisualScannerPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AnalyzeVisualHealthOutput | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
  });

  const fileToDataUri = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const onSubmit = async (data: FormValues) => {
    setIsLoading(true);
    setResult(null);
    try {
      const photoDataUri = await fileToDataUri(data.imageFile);
      const analysisResult = await analyzeVisualHealth({ photoDataUri, region: data.region });
      setResult(analysisResult);
    } catch (error) {
      console.error('Visual analysis failed:', error);
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: 'Could not analyze the image. Please try again with a clearer image.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      form.setValue('imageFile', file);
      form.trigger('imageFile');
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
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
            <ScanSearch className="h-6 w-6 text-blue-500 mr-2" />
            <span className="text-sm font-medium text-blue-700 tracking-wide uppercase">
              AI Visual Diagnostics
            </span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
            Visual Health <span className="text-blue-500">Scanner</span>
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
             Upload a photo of a skin or oral concern. Our AI will analyze it for potential issues and provide guidance.
          </p>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="border-0 shadow-xl bg-white/70 backdrop-blur-lg overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-transparent pb-6">
              <CardTitle className="text-xl text-slate-800">Start Analysis</CardTitle>
              <CardDescription>
                Supported formats: JPEG, PNG, WEBP. Max size: 5MB.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 md:p-8">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                   <div className="grid md:grid-cols-12 gap-8">
                     {/* Left Column: Upload */}
                     <div className="md:col-span-12 lg:col-span-7 space-y-6">
                        <FormField
                          control={form.control}
                          name="region"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-slate-700 font-medium">Select Region</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger className="bg-white/50 border-slate-200 focus:ring-blue-200 h-11">
                                    <SelectValue placeholder="Choose area (Skin / Oral)" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="skin">Skin (Dermatology)</SelectItem>
                                  <SelectItem value="oral">Oral (Mouth/Teeth)</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="imageFile"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-slate-700 font-medium">Upload Image</FormLabel>
                              <FormControl>
                                <div className="space-y-4">
                                  <Input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    ref={fileInputRef}
                                    onChange={handleFileChange}
                                  />
                                  <div 
                                    onClick={() => fileInputRef.current?.click()}
                                    className="border-2 border-dashed border-slate-200 hover:border-blue-400 hover:bg-blue-50/30 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all duration-200 group min-h-[160px]"
                                  >
                                    <div className="p-4 bg-slate-50 rounded-full mb-3 group-hover:bg-blue-100 transition-colors">
                                       <Upload className="h-6 w-6 text-slate-400 group-hover:text-blue-500" />
                                    </div>
                                    <p className="text-sm font-medium text-slate-700 group-hover:text-blue-600">
                                      {field.value?.name ? field.value.name : 'Click to select an image'}
                                    </p>
                                    <p className="text-xs text-slate-400 mt-1">or drag and drop here</p>
                                  </div>
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                     </div>

                     {/* Right Column: Preview */}
                     <div className="md:col-span-12 lg:col-span-5 flex flex-col items-center justify-center">
                        <div className="w-full aspect-square relative rounded-xl border border-slate-200 bg-slate-50/50 flex items-center justify-center overflow-hidden">
                           {preview ? (
                             <Image 
                               src={preview} 
                               alt="Preview" 
                               fill 
                               className="object-cover"
                             />
                           ) : (
                             <div className="text-center text-slate-400 p-4">
                               <ImageIcon className="h-10 w-10 mx-auto mb-2 opacity-20" />
                               <p className="text-sm">Image preview will appear here</p>
                             </div>
                           )}
                        </div>
                     </div>
                   </div>

                  <Button 
                    type="submit" 
                    disabled={isLoading || !form.formState.isValid} 
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white shadow-lg shadow-slate-900/20 py-6 text-lg rounded-xl transition-all active:scale-[0.98]"
                  >
                    {isLoading ? <Loader2 className="animate-spin mr-2" /> : <><ScanLine className="mr-2 h-5 w-5" /> Start Analysis</>}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </motion.div>

        {isLoading && (
           <motion.div 
             initial={{ opacity: 0 }} 
             animate={{ opacity: 1 }}
             className="flex flex-col justify-center items-center gap-4 py-8 text-slate-500"
           >
            <div className="relative">
              <div className="absolute inset-0 bg-blue-200 rounded-full blur-xl opacity-50 animate-pulse"></div>
              <Loader2 className="h-10 w-10 animate-spin text-blue-500 relative z-10" />
            </div>
            <p className="font-medium animate-pulse">Analyzing visual patterns...</p>
           </motion.div>
        )}

        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ type: 'spring', duration: 0.6 }}
            >
              <Card className="border-0 shadow-2xl bg-white/80 backdrop-blur-xl overflow-hidden ring-1 ring-slate-100">
                <CardHeader className="bg-slate-50/50 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                     <div className="p-2 bg-blue-100 rounded-lg">
                        <Microscope className="h-6 w-6 text-blue-700" />
                     </div>
                     <div>
                        <CardTitle className="text-xl text-slate-900">Scan Results</CardTitle>
                        <CardDescription>Visual analysis output</CardDescription>
                     </div>
                  </div>
                </CardHeader>
                <CardContent className="p-6 md:p-8 space-y-6">
                  <Alert variant={result.isPotentiallyConcerning ? 'destructive' : 'default'} className={cn("border-l-4", result.isPotentiallyConcerning ? "border-l-red-500 bg-red-50 text-red-900" : "border-l-green-500 bg-green-50 text-green-900 border-green-200")}>
                    <AlertTriangle className={cn("h-5 w-5", result.isPotentiallyConcerning ? "text-red-600" : "text-green-600")} />
                    <AlertTitle className="text-lg font-bold ml-2">
                        {result.isPotentiallyConcerning ? 'Potentially Concerning Signs Detected' : 'No Immediate Concerns Detected'}
                    </AlertTitle>
                    <AlertDescription className="ml-2 mt-2 text-sm leading-relaxed opacity-90">
                      {result.isPotentiallyConcerning
                        ? 'Our analysis found some characteristics that may warrant further attention. Please review the details below.'
                        : 'Our analysis did not detect any immediate signs for concern. However, regular check-ups are always recommended.'}
                    </AlertDescription>
                  </Alert>
                  
                  <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                    <h3 className="font-semibold text-slate-900 flex items-center mb-3">
                        <ScanLine className="h-5 w-5 mr-2 text-slate-500" /> Detailed Analysis
                    </h3>
                    <p className="text-slate-600 leading-relaxed whitespace-pre-wrap text-sm md:text-base">
                        {result.analysis}
                    </p>
                  </div>

                   <Alert variant="destructive" className="bg-red-50 border-red-200">
                      <AlertTriangle className="h-4 w-4 text-red-600" />
                      <AlertTitle className="text-red-800 font-bold">Important Disclaimer</AlertTitle>
                      <AlertDescription className="text-red-700/80 text-xs">
                          {result.disclaimer}
                      </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
