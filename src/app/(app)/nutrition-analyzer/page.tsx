'use client';

import { useState, useRef } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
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
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Loader2, Upload, Utensils, Wheat, Sparkles, Scale, Leaf, Flame, Droplets } from 'lucide-react';
import {
  analyzeIndianDiet,
  type AnalyzeIndianDietOutput,
} from '@/ai/flows/analyze-indian-diet';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const formSchema = z.object({
  mealDescription: z.string().optional(),
  mealImage: z
    .union([
        z.instanceof(File).refine((file) => file.size < 5 * 1024 * 1024, 'File size should be less than 5MB.')
        .refine((file) => ['image/jpeg', 'image/png', 'image/webp'].includes(file.type), 'Only .jpg, .png, and .webp formats are supported.'),
        z.null(),
    ])
    .optional(),
}).superRefine((data, ctx) => {
    if (!data.mealImage && (!data.mealDescription || data.mealDescription.length < 10)) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Please either describe your meal (at least 10 characters) or upload an image.",
            path: ['mealDescription'],
        });
    }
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

export default function NutritionAnalyzerPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AnalyzeIndianDietOutput | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      mealDescription: '',
      mealImage: null,
    },
  });

  const fileToDataUri = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    setIsLoading(true);
    setResult(null);
    try {
      let photoDataUri: string | undefined = undefined;
      if (data.mealImage) {
        photoDataUri = await fileToDataUri(data.mealImage);
      }
      const analysisResult = await analyzeIndianDiet({
        mealDescription: data.mealDescription || "The user did not provide a description, please analyze the image.",
        photoDataUri,
      });
      setResult(analysisResult);
    } catch (error) {
      console.error('Analysis failed:', error);
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: 'Could not analyze your meal. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      form.setValue('mealImage', file);
      form.trigger('mealImage');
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
            <Scale className="h-6 w-6 text-green-500 mr-2" />
            <span className="text-sm font-medium text-green-700 tracking-wide uppercase">
              AI Dietician
            </span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
            Nutrition <span className="text-green-500">Analyzer</span>
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
             Log your meals to get an instant nutritional breakdown and healthier, local alternatives.
          </p>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="border-0 shadow-xl bg-white/70 backdrop-blur-lg overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-green-50 to-transparent pb-6">
              <CardTitle className="text-xl text-slate-800">What did you eat?</CardTitle>
              <CardDescription>
                Describe your meal or upload a photo for analysis.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 md:p-8">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                   <div className="grid md:grid-cols-2 gap-8">
                      {/* Left: Description */}
                      <FormField
                        control={form.control}
                        name="mealDescription"
                        render={({ field }) => (
                          <FormItem className="space-y-4">
                            <FormLabel className="text-slate-700 font-medium">Meal Description</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="e.g., 2 roti, a bowl of dal tadka, and a side of aloo gobi."
                                {...field}
                                rows={6}
                                className="bg-white/50 border-slate-200 focus:border-green-400 focus:ring-green-200 transition-all resize-none text-base"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Right: Upload */}
                      <div className="space-y-4">
                         <FormField
                            control={form.control}
                            name="mealImage"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-slate-700 font-medium">Details from Photo</FormLabel>
                                <FormControl>
                                  <div>
                                    <Input
                                      type="file"
                                      accept="image/*"
                                      className="hidden"
                                      ref={fileInputRef}
                                      onChange={handleFileChange}
                                    />
                                     {preview ? (
                                        <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-50/50 aspect-video group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                                            <Image src={preview} alt="Meal preview" fill className="object-cover" />
                                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                <span className="text-white font-medium flex items-center"><Upload className="w-4 h-4 mr-2"/> Change Photo</span>
                                            </div>
                                        </div>
                                     ) : (
                                         <div 
                                          onClick={() => fileInputRef.current?.click()}
                                          className="border-2 border-dashed border-slate-200 hover:border-green-400 hover:bg-green-50/30 rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all duration-200 group h-[168px]"
                                        >
                                          <div className="p-3 bg-slate-50 rounded-full mb-3 group-hover:bg-green-100 transition-colors">
                                             <Upload className="h-6 w-6 text-slate-400 group-hover:text-green-500" />
                                          </div>
                                          <p className="text-sm font-medium text-slate-700 group-hover:text-green-600">
                                            Upload Photo
                                          </p>
                                          <p className="text-xs text-slate-400 mt-1">or drag and drop</p>
                                        </div>
                                     )}
                                   
                                  </div>
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                      </div>
                   </div>

                  <Button 
                    type="submit" 
                    disabled={isLoading} 
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white shadow-lg shadow-slate-900/20 py-6 text-lg rounded-xl transition-all active:scale-[0.98]"
                  >
                    {isLoading ? <Loader2 className="animate-spin mr-2" /> : <><Utensils className="mr-2 h-5 w-5" /> Analyze Nutrition</>}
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
              <div className="absolute inset-0 bg-green-200 rounded-full blur-xl opacity-50 animate-pulse"></div>
              <Loader2 className="h-10 w-10 animate-spin text-green-500 relative z-10" />
            </div>
            <p className="font-medium animate-pulse">Calculating nutritional value...</p>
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
                     <div className="p-2 bg-green-100 rounded-lg">
                        <Leaf className="h-6 w-6 text-green-700" />
                     </div>
                     <div>
                        <CardTitle className="text-xl text-slate-900">Analysis Results</CardTitle>
                        <CardDescription>Identified Meal: <strong className="text-green-600">{result.mealIdentification}</strong></CardDescription>
                     </div>
                  </div>
                </CardHeader>
                <CardContent className="p-6 md:p-8 space-y-8">
                    {/* Nutritional Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-orange-50 p-4 rounded-xl border border-orange-100 text-center">
                            <Flame className="w-5 h-5 mx-auto text-orange-500 mb-2" />
                            <p className="text-2xl font-bold text-orange-700">{result.nutritionalAnalysis.calories}</p>
                            <p className="text-xs font-medium text-orange-600 uppercase tracking-wide">Calories</p>
                        </div>
                        <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 text-center">
                            <Scale className="w-5 h-5 mx-auto text-blue-500 mb-2" />
                            <p className="text-2xl font-bold text-blue-700">{result.nutritionalAnalysis.protein}</p>
                            <p className="text-xs font-medium text-blue-600 uppercase tracking-wide">Protein</p>
                        </div>
                        <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-100 text-center">
                            <Wheat className="w-5 h-5 mx-auto text-yellow-500 mb-2" />
                            <p className="text-2xl font-bold text-yellow-700">{result.nutritionalAnalysis.carbohydrates}</p>
                            <p className="text-xs font-medium text-yellow-600 uppercase tracking-wide">Carbs</p>
                        </div>
                        <div className="bg-rose-50 p-4 rounded-xl border border-rose-100 text-center">
                            <Droplets className="w-5 h-5 mx-auto text-rose-500 mb-2" />
                            <p className="text-2xl font-bold text-rose-700">{result.nutritionalAnalysis.fats}</p>
                            <p className="text-xs font-medium text-rose-600 uppercase tracking-wide">Fats</p>
                        </div>
                    </div>

                    <div className="bg-white p-5 rounded-xl border border-slate-200">
                         <h4 className="font-semibold text-slate-800 mb-2">Nutritional Summary</h4>
                         <p className="text-slate-600 text-sm leading-relaxed">{result.nutritionalAnalysis.summary}</p>
                    </div>

                    {/* Healthier Alternatives */}
                    <div>
                         <h3 className="text-lg font-bold text-slate-800 flex items-center mb-4">
                            <Leaf className="w-5 h-5 mr-2 text-green-600" /> Healthier Alternatives
                        </h3>
                         <div className="grid md:grid-cols-2 gap-4">
                          {result.healthierAlternatives.map((alt, index) => (
                              <motion.div 
                                key={index} 
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: index * 0.1 }}
                                className="p-4 bg-white/50 border border-slate-200 rounded-xl hover:bg-white hover:shadow-md transition-all"
                              >
                                  <h4 className="font-semibold text-green-700 mb-1">{alt.alternativeMeal}</h4>
                                  <p className="text-xs text-slate-500">{alt.reason}</p>
                              </motion.div>
                          ))}
                        </div>
                    </div>
            
                    {/* Swadeshi Take */}
                    <Alert className="bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200">
                        <Sparkles className="h-5 w-5 text-amber-600" />
                        <AlertTitle className="text-amber-800 font-bold ml-2">Swadeshi Take</AlertTitle>
                        <AlertDescription className="text-amber-700 ml-2 mt-1 leading-relaxed">
                            {result.swadeshiTake}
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
