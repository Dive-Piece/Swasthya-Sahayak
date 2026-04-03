'use client';

import { useState, useRef, useEffect } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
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
import { Loader2, Send, User, Bot, Moon, AlertTriangle, HeartHandshake } from 'lucide-react';
import { mentalWellnessChat } from '@/ai/flows/mental-wellness-chat';
import { type ChatMessage } from '@/lib/definitions';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const formSchema = z.object({
  message: z.string().min(1, 'Please enter a message.'),
});

type FormValues = z.infer<typeof formSchema>;

export default function MentalWellnessPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const { toast } = useToast();
  const scrollRef = useRef<HTMLDivElement>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      message: '',
    },
  });

   // Auto-scroll to bottom on new message
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatHistory, isLoading]);


  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    setIsLoading(true);
    const userMessage: ChatMessage = { role: 'user', content: data.message };
    const currentChatHistory = [...chatHistory, userMessage];
    setChatHistory(currentChatHistory);
    form.reset();

    try {
      const response = await mentalWellnessChat({
        messages: currentChatHistory.map(m => ({role: m.role, content: m.content})),
        prompt: data.message,
      });
      const aiMessage: ChatMessage = { role: 'model', content: response };
      setChatHistory([...currentChatHistory, aiMessage]);
    } catch (error) {
      console.error('Chat failed:', error);
      toast({
        variant: 'destructive',
        title: 'Chat Failed',
        description: 'Could not get a response from the AI. Please try again.',
      });
      setChatHistory(chatHistory); // Revert to previous history
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-gradient-to-br from-indigo-50 via-white to-purple-50 relative overflow-hidden">
        {/* Decorative Background for Calmness */}
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
             <motion.div 
               animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.4, 0.3] }}
               transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
               className="absolute top-[-10%] left-[20%] w-[800px] h-[800px] bg-purple-200/20 rounded-full blur-3xl" 
             />
             <motion.div 
               animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.3, 0.2] }}
               transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
               className="absolute bottom-[-10%] right-[10%] w-[600px] h-[600px] bg-indigo-200/20 rounded-full blur-3xl" 
             />
        </div>

      <div className="flex-1 flex flex-col max-w-5xl mx-auto w-full p-4 md:p-6 z-10">
         
         {/* Calm Header */}
         <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 text-center md:flex md:items-center md:justify-between md:mb-6"
         >
             <div className="text-left">
                <div className="inline-flex items-center px-3 py-1 bg-white/60 backdrop-blur-sm rounded-full shadow-sm mb-2">
                    <Moon className="w-3 h-3 text-purple-600 mr-2" />
                    <span className="text-xs font-bold text-purple-700 uppercase tracking-wide">Manas Mitra</span>
                </div>
                <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800">Mental Wellness</h1>
                <p className="text-slate-500 text-sm">A safe, empathetic space for your thoughts.</p>
             </div>

             {/* Breathing Animation Widget */}
             <div className="hidden md:flex items-center gap-3 bg-white/40 backdrop-blur-sm px-4 py-2 rounded-2xl border border-white/20">
                 <div className="relative flex items-center justify-center w-10 h-10">
                     <motion.div 
                       animate={{ scale: [1, 1.5, 1], opacity: [0.8, 0.2, 0.8] }}
                       transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                       className="absolute inset-0 bg-purple-400 rounded-full"
                     />
                     <div className="w-3 h-3 bg-purple-600 rounded-full z-10" />
                 </div>
                 <span className="text-xs font-medium text-purple-800 uppercase tracking-wider">Breathe with me</span>
             </div>
         </motion.div>

        <Card className="flex-1 flex flex-col border-0 shadow-xl bg-white/50 backdrop-blur-lg overflow-hidden rounded-2xl ring-1 ring-white/60">
            {/* Disclaimer */}
            <div className="px-6 pt-4">
                 <Alert variant="destructive" className="bg-red-50/50 border-red-100/50 text-red-900/80 mb-2 py-2">
                    <AlertTriangle className="h-4 w-4 text-red-400" />
                    <AlertTitle className="text-xs font-bold ml-2">Crisis Disclaimer</AlertTitle>
                    <AlertDescription className="text-[10px] md:text-xs ml-2 leading-tight opacity-90">
                        I am an AI, not a doctor. If you are in crisis, please seek professional help immediately.
                    </AlertDescription>
                </Alert>
            </div>

          <CardContent className="flex-1 overflow-hidden p-0 relative">
              <ScrollArea className="h-full px-4 md:px-6">
                 <div className="space-y-6 pb-24 pt-2">
                    <AnimatePresence initial={false}>
                        {chatHistory.length === 0 && (
                             <motion.div 
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="flex flex-col items-center justify-center pt-10 pb-6 text-center space-y-4"
                            >
                                <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-full flex items-center justify-center shadow-inner">
                                    <HeartHandshake className="w-8 h-8 text-purple-500/80" />
                                </div>
                                <div className="max-w-md bg-white/60 backdrop-blur-sm p-6 rounded-2xl border border-white/50 shadow-sm">
                                    <p className="text-lg font-medium text-slate-700">Hello, I'm Manas Mitra.</p>
                                    <p className="text-slate-500 text-sm mt-2 leading-relaxed">
                                        I'm here to listen without judgment. How are you feeling right now?
                                        <br/>You can share your thoughts freely.
                                    </p>
                                </div>
                            </motion.div>
                        )}

                        {chatHistory.map((message, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 15, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            className={`flex items-end gap-3 ${
                            message.role === 'user' ? 'justify-end' : 'justify-start'
                            }`}
                        >
                            {message.role === 'model' && (
                            <Avatar className="h-8 w-8 ring-2 ring-white shadow-sm flex-shrink-0">
                                <AvatarFallback className="bg-gradient-to-br from-purple-100 to-indigo-100 text-purple-600">
                                    <HeartHandshake className="w-4 h-4" />
                                </AvatarFallback>
                            </Avatar>
                            )}
                            
                            <div
                                className={cn(
                                    "rounded-2xl px-5 py-3.5 max-w-[85%] md:max-w-[75%] lg:max-w-[65%] text-sm md:text-base leading-relaxed shadow-sm",
                                    message.role === 'user'
                                    ? "bg-purple-600 text-white rounded-br-sm"
                                    : "bg-white/80 backdrop-blur-sm text-slate-800 border border-white/50 rounded-bl-sm"
                                )}
                            >
                                <p className="whitespace-pre-wrap">{message.content}</p>
                            </div>

                            {message.role === 'user' && (
                            <Avatar className="h-8 w-8 ring-2 ring-white shadow-sm flex-shrink-0">
                                <AvatarFallback className="bg-slate-200 text-slate-600">
                                    <User className="w-4 h-4" />
                                </AvatarFallback>
                            </Avatar>
                            )}
                        </motion.div>
                        ))}
                    </AnimatePresence>
                     
                      {isLoading && (
                        <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex items-end gap-3"
                        >
                            <Avatar className="h-8 w-8 ring-2 ring-white shadow-sm">
                                <AvatarFallback className="bg-gradient-to-br from-purple-100 to-indigo-100 text-purple-600">
                                    <HeartHandshake className="w-4 h-4" />
                                </AvatarFallback>
                            </Avatar>
                            <div className="rounded-2xl px-4 py-3 bg-white/60 backdrop-blur-sm border border-white/50 rounded-bl-sm flex items-center gap-1 shadow-sm h-[46px]">
                                <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce"></span>
                            </div>
                        </motion.div>
                    )}
                    <div ref={scrollRef} />
                 </div>
              </ScrollArea>

                {/* Floating Input Area */}
               <div className="absolute bottom-6 left-0 right-0 px-4 md:px-6">
                <Card className="border-0 shadow-xl bg-white/90 backdrop-blur-xl ring-1 ring-purple-100 rounded-full mx-auto max-w-3xl">
                   <CardContent className="p-2">
                        <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="flex gap-2 items-center">
                        <FormField
                            control={form.control}
                            name="message"
                            render={({ field }) => (
                            <FormItem className="flex-1">
                                <FormControl>
                                <Input
                                    placeholder="Share what's on your mind... (I'm listening)"
                                    {...field}
                                    disabled={isLoading}
                                    className="border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 px-4 py-6 text-base placeholder:text-slate-400"
                                    autoComplete="off"
                                />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <Button 
                            type="submit" 
                            disabled={isLoading || !form.watch('message')} 
                            size="icon"
                            className="h-10 w-10 rounded-full bg-purple-600 hover:bg-purple-700 text-white shadow-md transition-all hover:scale-105 shrink-0"
                        >
                            {isLoading ? (
                            <Loader2 className="h-5 w-5 animate-spin" />
                            ) : (
                            <Send className="h-5 w-5 ml-0.5" />
                            )}
                            <span className="sr-only">Send</span>
                        </Button>
                        </form>
                    </Form>
                   </CardContent>
                </Card>
               </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
