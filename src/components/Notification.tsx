import { useWallet } from '@/lib/wallet-context';

export default function Notification() {
  const { notification } = useWallet();

  return (
    <div
      className={`fixed bottom-6 right-6 z-[1000] font-mono text-xs bg-card border border-primary text-foreground px-5 py-3.5 rounded-[10px] shadow-[0_0_24px_hsl(var(--primary-glow))] max-w-[300px] transition-all duration-300 ${
        notification ? 'opacity-100 translate-y-0' : 'opacity-0 pointer-events-none translate-y-3'
      }`}
    >
      {notification}
    </div>
  );
}
