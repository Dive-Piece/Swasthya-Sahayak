'use client';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Wifi, WifiOff } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useAppStatus } from '@/context/app-status-context';

const pageTitles: { [key: string]: string } = {
  '/dashboard': 'Dashboard',
  '/symptom-analyzer': 'Symptom Analyzer',
  '/prescription-reader': 'Prescription Reader',
  '/price-tracker': 'Medication Price Tracker',
  '/health-hub': 'Health Hub',
  '/health-camps': 'Health Camps',
  '/ai-chat': 'AI Health Chat',
  '/emergency-contacts': 'Emergency Contacts',
  '/visual-scanner': 'Visual Health Scanner',
  '/nutrition-analyzer': 'Nutrition Analyzer',
  '/mental-wellness': 'Mental Wellness',
  '/stree-swasthya': 'Stree Swasthya Sakhi',
  '/vani-sahayak': 'Vani Sahayak',
};

export function Header() {
  const pathname = usePathname();
  const title = pageTitles[pathname] || 'Swasthya Sahayak';
  const { isOffline, toggleOfflineMode } = useAppStatus();

  return (
    <header className="sticky top-0 z-50 flex h-16 items-center gap-4 bg-white/80 px-4 backdrop-blur-md border-b border-slate-100 md:px-6 transition-all duration-200">
      <div className="flex w-full items-center justify-between">
        <h1 className="text-xl font-bold md:text-2xl font-headline text-slate-800 tracking-tight truncate">{title}</h1>
        
        <div className="flex items-center gap-3">
           <Button 
                variant="outline" 
                size="icon" 
                onClick={toggleOfflineMode} 
                title={isOffline ? 'Go Online' : 'Go Offline'}
                className={`transition-colors ${isOffline ? 'border-red-200 bg-red-50 text-red-600 hover:bg-red-100' : 'border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-indigo-600'}`}
           >
            {isOffline ? <WifiOff className="h-4 w-4" /> : <Wifi className="h-4 w-4" />}
            <span className="sr-only">{isOffline ? 'Go Online' : 'Go Offline'}</span>
          </Button>
          
          <div id="google_translate_element" className="rounded-lg overflow-hidden border border-slate-200/50 bg-white/50 backdrop-blur-sm shrink-0"></div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-9 w-9 rounded-full ring-2 ring-transparent hover:ring-indigo-100 transition-all">
                <Avatar className="h-9 w-9 border border-indigo-100">
                  <AvatarImage src="https://picsum.photos/seed/user/100/100" alt="User" />
                  <AvatarFallback className="bg-indigo-50 text-indigo-700 font-medium">
                    AP
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 border-slate-100 bg-white/90 backdrop-blur-lg">
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none text-slate-900">Anmol Pandey</p>
                  <p className="text-xs leading-none text-slate-500">anmol@swasthya.com</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-slate-50" />
              <DropdownMenuItem className="focus:bg-indigo-50 focus:text-indigo-900 cursor-pointer">Profile</DropdownMenuItem>
              <DropdownMenuItem className="focus:bg-indigo-50 focus:text-indigo-900 cursor-pointer">Settings</DropdownMenuItem>
              <DropdownMenuSeparator className="bg-slate-50" />
              <DropdownMenuItem className="text-red-600 focus:bg-red-50 focus:text-red-700 cursor-pointer">Logout</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
