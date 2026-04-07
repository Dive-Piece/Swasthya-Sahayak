'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  HeartPulse,
  FileScan,
  CircleDollarSign,
  BookHeart,
  Tent,
  MessageSquare,
  Siren,
  ScanSearch,
  Scale,
  BrainCircuit,
  Feather,
  Mic,
  ChevronLeft,
  Headphones,
} from 'lucide-react';
import { Logo } from '../icons/logo';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';

const navItems = [
  { href: '/dashboard',           label: 'Dashboard',          icon: LayoutDashboard, section: 'main' },
  { href: '/vani-sahayak',        label: 'Vani Sahayak',       icon: Mic,             section: 'ai' },
  { href: '/symptom-analyzer',    label: 'Symptom Analyzer',   icon: HeartPulse,      section: 'ai' },
  { href: '/stree-swasthya',      label: 'Stree Swasthya',     icon: Feather,         section: 'ai' },
  { href: '/visual-scanner',      label: 'Visual Scanner',     icon: ScanSearch,      section: 'ai' },
  { href: '/nutrition-analyzer',  label: 'Nutrition Analyzer', icon: Scale,           section: 'ai' },
  { href: '/prescription-reader', label: 'Prescription Reader', icon: FileScan,       section: 'ai' },
  { href: '/ai-chat',             label: 'AI Health Chat',     icon: MessageSquare,   section: 'ai' },
  { href: '/mental-wellness',     label: 'Mental Wellness',    icon: BrainCircuit,    section: 'ai' },
  { href: '/brain-beats',         label: 'Brain Beats',        icon: Headphones,      section: 'ai' },
  { href: '/price-tracker',       label: 'Price Tracker',      icon: CircleDollarSign, section: 'resources' },
  { href: '/health-hub',          label: 'Health Hub',         icon: BookHeart,       section: 'resources' },
  { href: '/health-camps',        label: 'Health Camps',       icon: Tent,            section: 'resources' },
  { href: '/emergency-contacts',  label: 'Emergency',          icon: Siren,           section: 'resources' },
];

// Bottom bar shows only the top 5 most important for mobile
const mobileNavItems = [
  { href: '/dashboard',        label: 'Home',     icon: LayoutDashboard },
  { href: '/vani-sahayak',     label: 'Vani AI',  icon: Mic },
  { href: '/symptom-analyzer', label: 'Symptoms', icon: HeartPulse },
  { href: '/stree-swasthya',   label: 'Stree',    icon: Feather },
  { href: '/emergency-contacts', label: 'SOS',    icon: Siren },
];

const sectionLabels: Record<string, string> = {
  main: '',
  ai: 'AI Tools',
  resources: 'Resources',
};

function NavItem({ href, label, icon: Icon, isActive }: {
  href: string; label: string; icon: React.ElementType; isActive: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        'group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
        isActive
          ? 'bg-gradient-to-r from-violet-500 to-indigo-500 text-white shadow-md shadow-violet-200'
          : 'text-slate-600 hover:bg-indigo-50 hover:text-indigo-700'
      )}
    >
      <Icon className={cn('h-4 w-4 shrink-0 transition-transform group-hover:scale-110', isActive ? 'text-white' : 'text-slate-400 group-hover:text-indigo-500')} />
      <span className="truncate">{label}</span>
    </Link>
  );
}

export function AppSidebar() {
  const pathname = usePathname();

  const sections = ['main', 'ai', 'resources'];

  return (
    <>
      {/* ── Desktop / Tablet Sidebar ─────────────────────── */}
      <div className="hidden md:flex flex-col h-full w-full bg-white/80 backdrop-blur-xl border-r border-slate-100">

        {/* Brand */}
        <div className="flex items-center gap-2.5 px-5 pt-6 pb-5 border-b border-slate-100">
          <div className="p-1.5 bg-gradient-to-br from-violet-500 to-indigo-500 rounded-xl shadow-sm shadow-violet-200">
            <Logo className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="text-base font-bold text-slate-900 leading-none tracking-tight">Swasthya</p>
            <p className="text-[10px] text-slate-400 font-medium mt-0.5 tracking-wider uppercase">Health Companion</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {sections.map(section => {
            const items = navItems.filter(i => i.section === section);
            return (
              <div key={section}>
                {sectionLabels[section] && (
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-3 mb-2">
                    {sectionLabels[section]}
                  </p>
                )}
                <div className="space-y-0.5">
                  {items.map(item => (
                    <NavItem
                      key={item.href}
                      href={item.href}
                      label={item.label}
                      icon={item.icon}
                      isActive={pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-4 py-4 border-t border-slate-100">
          <div className="bg-gradient-to-r from-violet-50 to-indigo-50 rounded-xl p-3 text-center">
            <p className="text-xs font-semibold text-indigo-700">© {new Date().getFullYear()} Swasthya Sahayak</p>
            <p className="text-[10px] text-indigo-400 mt-0.5">AI-Powered Health, Simplified</p>
          </div>
        </div>
      </div>
    </>
  );
}

/* ─── Mobile Sticky Bottom Nav Bar ─────────────────────────────── */
export function MobileBottomNav() {
  const pathname = usePathname();
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-xl border-t border-slate-100 safe-area-inset-bottom">
      <div className="flex items-center justify-around px-2 py-2">
        {mobileNavItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href || (href !== '/dashboard' && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className="flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-all"
            >
              <div className={cn(
                'p-2 rounded-xl transition-all',
                isActive
                  ? 'bg-gradient-to-br from-violet-500 to-indigo-500 shadow-md shadow-violet-200'
                  : 'bg-transparent'
              )}>
                <Icon className={cn('h-5 w-5', isActive ? 'text-white' : 'text-slate-400')} />
              </div>
              <span className={cn('text-[10px] font-semibold', isActive ? 'text-indigo-600' : 'text-slate-400')}>
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
