import { VaniSahayak } from '@/components/VaniSahayak';

export const metadata = {
  title: 'Vani Sahayak | Swasthya Sahayak',
  description: 'Your Voice-First Health Companion',
};

export default function VaniSahayakPage() {
  return (
    <div className="flex-1 flex flex-col w-full h-full min-h-[calc(100vh-4rem)] p-4 md:p-8 bg-gradient-to-br from-rose-50 via-white to-teal-50">
      <VaniSahayak />
    </div>
  );
}
