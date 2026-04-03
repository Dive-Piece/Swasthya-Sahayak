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
import { Loader2, Send, User, Bot, Sparkles, MessageSquare } from 'lucide-react';
import { simpleChat } from '@/ai/flows/simple-chat';
import { type ChatMessage } from '@/lib/definitions';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';


const formSchema = z.object({
  message: z.string().min(1, 'Please enter a message.'),
});

type FormValues = z.infer<typeof formSchema>;

export default function AiChatPage() {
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
      const response = await simpleChat({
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
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-gradient-to-br from-indigo-50 via-white to-cyan-50 relative overflow-hidden">
        {/* Background Decorative Elements */}
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
            <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-indigo-200/20 rounded-full blur-3xl" />
            <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-cyan-200/20 rounded-full blur-3xl" />
        </div>

      <div className="flex-1 flex flex-col max-w-5xl mx-auto w-full p-4 md:p-6 z-10">
         {/* Header */}
         <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 text-center"
         >
             <div className="inline-flex items-center justify-center p-2 mb-2 bg-white/60 backdrop-blur-sm rounded-full shadow-sm">
                <Sparkles className="w-4 h-4 text-indigo-500 mr-2" />
                <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">AI Health Companion</span>
             </div>
             <h1 className="text-3xl font-extrabold text-slate-900">Health Chat</h1>
             <p className="text-slate-500 text-sm mt-1">Ask me anything about wellness, hygiene, or daily health.</p>
         </motion.div>

        <Card className="flex-1 flex flex-col border-0 shadow-xl bg-white/40 backdrop-blur-md overflow-hidden rounded-2xl ring-1 ring-white/50">
          <CardContent className="flex-1 overflow-hidden p-0 relative">
              <ScrollArea className="h-full px-4 py-6 md:px-6">
                 <div className="space-y-6 pb-20"> {/* Padding bottom for floating input */}
                    <AnimatePresence initial={false}>
                        {chatHistory.length === 0 && (
                            <motion.div 
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="flex flex-col items-center justify-center h-[400px] text-center text-slate-400 opacity-60"
                            >
                                <div className="p-6 bg-white/50 rounded-full mb-4 shadow-sm">
                                    <MessageSquare className="w-12 h-12 text-indigo-300" />
                                </div>
                                <p className="text-lg font-medium text-slate-500">No messages yet.</p>
                                <p className="text-sm">Start the conversation by asking a question below!</p>
                            </motion.div>
                        )}
                        
                        {chatHistory.map((message, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{ duration: 0.3 }}
                            className={`flex items-end gap-3 ${
                            message.role === 'user' ? 'justify-end' : 'justify-start'
                            }`}
                        >
                            {message.role === 'model' && (
                            <Avatar className="h-8 w-8 ring-2 ring-white shadow-sm flex-shrink-0">
                                <AvatarFallback className="bg-gradient-to-br from-indigo-100 to-cyan-100 text-indigo-600">
                                    <Sparkles className="w-4 h-4" />
                                </AvatarFallback>
                            </Avatar>
                            )}
                            
                            <div
                                className={cn(
                                    "rounded-2xl px-5 py-3.5 max-w-[85%] md:max-w-[75%] lg:max-w-[65%] text-sm md:text-base leading-relaxed shadow-sm",
                                    message.role === 'user'
                                    ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-br-sm"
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
                                <AvatarFallback className="bg-gradient-to-br from-indigo-100 to-cyan-100 text-indigo-600">
                                    <Sparkles className="w-4 h-4" />
                                </AvatarFallback>
                            </Avatar>
                            <div className="rounded-2xl px-4 py-3 bg-white/60 backdrop-blur-sm border border-white/50 rounded-bl-sm flex items-center gap-1 shadow-sm h-[46px]">
                                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></span>
                            </div>
                        </motion.div>
                    )}
                    <div ref={scrollRef} />
                 </div>
              </ScrollArea>

               {/* Floating Input Area */}
               <div className="absolute bottom-6 left-0 right-0 px-4 md:px-6">
                <Card className="border-0 shadow-2xl bg-white/90 backdrop-blur-xl ring-1 ring-slate-200/50 rounded-full mx-auto max-w-3xl">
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
                                    placeholder="Type your health question..."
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
                            className="h-10 w-10 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-md transition-all hover:scale-105 shrink-0"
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
