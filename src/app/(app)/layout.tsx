import { AppShell } from '@/components/layout/app-shell';
import { AppStatusProvider } from '@/context/app-status-context';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppStatusProvider>
      <AppShell>{children}</AppShell>
    </AppStatusProvider>
  );
}
