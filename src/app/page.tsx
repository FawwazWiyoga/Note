import { JadwalKuProvider } from '@/context/JadwalKuContext';
import { AppShell } from '@/components/AppShell';

export default function HomePage() {
  return (
    <JadwalKuProvider>
      <AppShell />
    </JadwalKuProvider>
  );
}
