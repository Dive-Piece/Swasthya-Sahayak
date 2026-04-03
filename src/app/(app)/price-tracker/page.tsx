'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Search, Loader2, Pill, TrendingDown, Store, CheckCircle, XCircle } from 'lucide-react';
import { searchMedicationPrices } from '@/ai/flows/search-medication-prices';
import { useToast } from '@/hooks/use-toast';
import { SearchMedicationPricesOutput } from '@/ai/flows/search-medication-prices';

const formSchema = z.object({
  medicationName: z.string().min(3, 'Please enter at least 3 characters.'),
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

export default function PriceTrackerPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<SearchMedicationPricesOutput | null>(null);
  const [searchedTerm, setSearchedTerm] = useState<string>('');
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      medicationName: '',
    },
  });

  const onSubmit = async (data: FormValues) => {
    setIsLoading(true);
    setSearchedTerm(data.medicationName);
    setResults(null);

    try {
      const result = await searchMedicationPrices({ medicationName: data.medicationName });
      setResults(result);
    } catch (error) {
      console.error('Failed to search for medication prices:', error);
      toast({
        variant: 'destructive',
        title: 'Search Failed',
        description: 'Could not fetch medication prices. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-6 md:p-12 font-sans text-slate-800">
      <motion.div
        className="max-w-5xl mx-auto space-y-8"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        {/* Header */}
        <motion.div variants={itemVariants} className="text-center space-y-2 mb-8">
           <div className="inline-flex items-center justify-center p-3 bg-white/60 backdrop-blur-md rounded-full shadow-sm mb-4">
            <Pill className="h-6 w-6 text-emerald-500 mr-2" />
            <span className="text-sm font-medium text-emerald-700 tracking-wide uppercase">
              Smart Medicine Search
            </span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
            Price <span className="text-emerald-500">Tracker</span>
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
             Find the best prices for your medications and discover affordable generic alternatives.
          </p>
        </motion.div>

        {/* Search Bar */}
        <motion.div variants={itemVariants}>
            <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-lg rounded-2xl overflow-hidden ring-1 ring-emerald-100">
                <CardContent className="p-4 md:p-6">
                     <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col md:flex-row gap-4 items-center">
                        <FormField
                            control={form.control}
                            name="medicationName"
                            render={({ field }) => (
                            <FormItem className="flex-1 w-full">
                                <FormControl>
                                <div className="relative">
                                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                                    <Input
                                        placeholder="e.g., Paracetamol 500mg, Atorvastatin..."
                                        {...field}
                                        className="pl-12 py-6 text-lg bg-white/50 border-emerald-100 focus:border-emerald-400 focus:ring-emerald-200 rounded-xl transition-all"
                                    />
                                </div>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <Button 
                            type="submit" 
                            disabled={isLoading}
                             className="w-full md:w-auto h-14 px-8 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-200 transition-all font-medium text-lg"
                        >
                            {isLoading ? (
                            <Loader2 className="h-5 w-5 animate-spin" />
                            ) : (
                            "Check Prices"
                            )}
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
             className="flex flex-col justify-center items-center gap-4 py-12 text-slate-500"
           >
            <div className="relative">
              <div className="absolute inset-0 bg-emerald-200 rounded-full blur-xl opacity-50 animate-pulse"></div>
              <Loader2 className="h-10 w-10 animate-spin text-emerald-500 relative z-10" />
            </div>
            <p className="font-medium animate-pulse">Scanning pharmacies...</p>
           </motion.div>
        )}

        <AnimatePresence>
            {searchedTerm && !isLoading && results && (
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    transition={{ type: 'spring', duration: 0.6 }}
                    className="space-y-8"
                >
                    {/* Primary Results */}
                    <Card className="border-0 shadow-lg bg-white/70 backdrop-blur-md overflow-hidden">
                        <CardHeader className="bg-emerald-50/50 border-b border-emerald-100">
                             <div className="flex items-center gap-2">
                                <Store className="h-5 w-5 text-emerald-600" />
                                <CardTitle className="text-xl text-slate-800">Prices for "<span className="text-emerald-700">{searchedTerm}</span>"</CardTitle>
                             </div>
                        </CardHeader>
                        <CardContent className="p-0">
                            <Table>
                                <TableHeader>
                                <TableRow className="hover:bg-transparent">
                                    <TableHead className="w-[40%] pl-6">Medication</TableHead>
                                    <TableHead>Pharmacy</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right pr-6">Price</TableHead>
                                </TableRow>
                                </TableHeader>
                                <TableBody>
                                {results.medications.length > 0 ? (
                                    results.medications.map((med, index) => (
                                    <TableRow key={index} className="hover:bg-emerald-50/30 transition-colors border-b border-slate-100 last:border-0">
                                        <TableCell className="font-medium pl-6 py-4 text-slate-700">{med.name}</TableCell>
                                        <TableCell className="text-slate-600">{med.pharmacy}</TableCell>
                                        <TableCell>
                                            {med.availability === 'In Stock' ? (
                                                <Badge className="bg-green-100 text-green-700 hover:bg-green-200 border-green-200 shadow-none">
                                                    <CheckCircle className="w-3 h-3 mr-1" /> In Stock
                                                </Badge>
                                            ) : (
                                                 <Badge variant="destructive" className="bg-red-100 text-red-700 hover:bg-red-200 border-red-200 shadow-none">
                                                    <XCircle className="w-3 h-3 mr-1" /> Out of Stock
                                                </Badge>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-right pr-6 py-4 font-bold text-slate-800 text-lg">
                                            ₹{med.price.toFixed(2)}
                                        </TableCell>
                                    </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                    <TableCell colSpan={4} className="text-center py-8 text-slate-500">
                                        No direct matches found. Try searching for the generic name.
                                    </TableCell>
                                    </TableRow>
                                )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>

                    {/* Alternatives */}
                    {results.alternatives.length > 0 && (
                        <Card className="border-0 shadow-lg bg-emerald-900 text-white overflow-hidden relative">
                             {/* Decorative Background */}
                            <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-emerald-800 rounded-full blur-3xl opacity-50 pointer-events-none" />
                            
                            <CardHeader className="relative z-10 border-b border-emerald-800/50">
                                <div className="flex items-center gap-2">
                                    <TrendingDown className="h-5 w-5 text-emerald-300" />
                                    <CardTitle className="text-xl">Cost-Effective Alternatives</CardTitle>
                                </div>
                                <CardDescription className="text-emerald-200">
                                    Same active ingredients, lower price. Always consult your doctor.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="p-0 relative z-10">
                                 <Table>
                                    <TableHeader>
                                    <TableRow className="hover:bg-transparent border-emerald-800">
                                        <TableHead className="text-emerald-200 pl-6">Alternative</TableHead>
                                        <TableHead className="text-emerald-200">Available At</TableHead>
                                        <TableHead className="text-right text-emerald-200 pr-6">Price</TableHead>
                                    </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {results.alternatives.map((alt, index) => (
                                             <TableRow key={index} className="hover:bg-emerald-800/50 transition-colors border-emerald-800/50">
                                                <TableCell className="font-medium pl-6 py-4">{alt.name}</TableCell>
                                                <TableCell className="opacity-80">{alt.pharmacy}</TableCell>
                                                <TableCell className="text-right pr-6 py-4 font-bold text-emerald-100 text-lg">
                                                    ₹{alt.price.toFixed(2)}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    )}
                </motion.div>
            )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
