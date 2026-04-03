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
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Loader2, Upload, FileText, BellRing, ClipboardCheck, FileScan, ImageIcon, Plus } from 'lucide-react';
import { digitizePrescriptionAndCreateReminders, type DigitizePrescriptionAndCreateRemindersOutput } from '@/ai/flows/digitize-prescription-and-create-reminders';
import { useToast } from '@/hooks/use-toast';

const formSchema = z.object({
  prescriptionImage: z
    .instanceof(File, { message: 'Please upload an image file.' })
    .refine((file) => file.size < 5 * 1024 * 1024, 'File size should be less than 5MB.')
    .refine((file) => ['image/jpeg', 'image/png', 'image/webp'].includes(file.type), 'Only .jpg, .png, and .webp formats are supported.'),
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

export default function PrescriptionReaderPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<DigitizePrescriptionAndCreateRemindersOutput | null>(null);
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
      const photoDataUri = await fileToDataUri(data.prescriptionImage);
      const analysisResult = await digitizePrescriptionAndCreateReminders({ photoDataUri });
      setResult(analysisResult);
    } catch (error) {
      console.error('Digitization failed:', error);
      toast({
        variant: 'destructive',
        title: 'Digitization Failed',
        description: 'Could not read the prescription from the image. Please try again with a clearer image.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      form.setValue('prescriptionImage', file);
      form.trigger('prescriptionImage');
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
            <FileScan className="h-6 w-6 text-amber-500 mr-2" />
            <span className="text-sm font-medium text-amber-700 tracking-wide uppercase">
              AI Document Digitzer
            </span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
            Prescription <span className="text-amber-500">Reader</span>
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
             Upload a handwritten prescription to instantly digitize it and extract medication reminders.
          </p>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="border-0 shadow-xl bg-white/70 backdrop-blur-lg overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-amber-50 to-transparent pb-6">
              <CardTitle className="text-xl text-slate-800">Upload Prescription</CardTitle>
              <CardDescription>
                Make sure the image is well-lit and the text is legible.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 md:p-8">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                   <div className="grid md:grid-cols-2 gap-8">
                      {/* Left: Upload */}
                      <FormField
                        control={form.control}
                        name="prescriptionImage"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-slate-700 font-medium">Image File</FormLabel>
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
                                  className="border-2 border-dashed border-slate-200 hover:border-amber-400 hover:bg-amber-50/30 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all duration-200 group min-h-[220px]"
                                >
                                  <div className="p-4 bg-slate-50 rounded-full mb-3 group-hover:bg-amber-100 transition-colors">
                                     <Upload className="h-6 w-6 text-slate-400 group-hover:text-amber-500" />
                                  </div>
                                  <p className="text-sm font-medium text-slate-700 group-hover:text-amber-600">
                                    {field.value?.name ? field.value.name : 'Click to upload'}
                                  </p>
                                  <p className="text-xs text-slate-400 mt-1">or drag and drop</p>
                                </div>
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Right: Preview */}
                       <div className="flex flex-col space-y-2">
                          <FormLabel className="text-slate-700 font-medium">Preview</FormLabel>
                          <div className="w-full h-full min-h-[220px] rounded-xl border border-slate-200 bg-slate-50/50 flex items-center justify-center overflow-hidden relative">
                             {preview ? (
                               <Image 
                                 src={preview} 
                                 alt="Preview" 
                                 fill 
                                 className="object-contain p-2"
                               />
                             ) : (
                               <div className="text-center text-slate-400 p-4">
                                 <ImageIcon className="h-10 w-10 mx-auto mb-2 opacity-20" />
                                 <p className="text-sm">No image selected</p>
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
                    {isLoading ? <Loader2 className="animate-spin mr-2" /> : <><FileScan className="mr-2 h-5 w-5" /> Digitize Now</>}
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
              <div className="absolute inset-0 bg-amber-200 rounded-full blur-xl opacity-50 animate-pulse"></div>
              <Loader2 className="h-10 w-10 animate-spin text-amber-500 relative z-10" />
            </div>
            <p className="font-medium animate-pulse">Running OCR and extracting details...</p>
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
                     <div className="p-2 bg-amber-100 rounded-lg">
                        <FileText className="h-6 w-6 text-amber-700" />
                     </div>
                     <div>
                        <CardTitle className="text-xl text-slate-900">Digitization Successful</CardTitle>
                        <CardDescription>Extracted text and reminders</CardDescription>
                     </div>
                  </div>
                </CardHeader>
                <CardContent className="p-6 md:p-8 space-y-6">
                  
                  <div className="grid md:grid-cols-2 gap-6">
                      {/* Digitized Text */}
                      <div className="space-y-3">
                          <h3 className="font-semibold text-slate-800 flex items-center">
                              <ClipboardCheck className="w-4 h-4 mr-2 text-slate-500" /> Extracted Text
                          </h3>
                          <div className="bg-white p-4 rounded-xl border border-slate-200 text-sm text-slate-600 leading-relaxed max-h-[300px] overflow-y-auto shadow-sm">
                              {result.digitizedPrescription || <span className="text-slate-400 italic">No clear text found.</span>}
                          </div>
                      </div>

                       {/* Reminders */}
                      <div className="space-y-3">
                          <h3 className="font-semibold text-slate-800 flex items-center">
                              <BellRing className="w-4 h-4 mr-2 text-rose-500" /> Medication Reminders
                          </h3>
                          <div className="space-y-2">
                             {result.medicationReminders.length > 0 ? (
                               result.medicationReminders.map((reminder, index) => (
                                 <motion.div 
                                    key={index}
                                    initial={{ opacity: 0, x: 10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    className="flex items-center p-3 bg-amber-50 border border-amber-100 rounded-lg"
                                 >
                                     <div className="h-2 w-2 rounded-full bg-amber-400 mr-3 flex-shrink-0" />
                                     <span className="text-sm text-amber-900 font-medium">{reminder}</span>
                                 </motion.div>
                               ))
                             ) : (
                                 <div className="p-4 bg-slate-50 rounded-lg text-slate-500 text-sm italic">
                                     No specific reminders detected.
                                 </div>
                             )}
                          </div>
                           <Button  size="sm" className="w-full mt-2" variant="outline">
                             <Plus className="w-4 h-4 mr-2" /> Add to Calendar
                          </Button>
                      </div>
                  </div>

                  <Alert className="bg-blue-50 border-blue-200">
                    <AlertTitle className="text-blue-800 font-bold ml-2">Quick Instructions</AlertTitle>
                    <AlertDescription className="text-blue-700 ml-2 mt-1 whitespace-pre-wrap">
                      {result.instructions}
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
