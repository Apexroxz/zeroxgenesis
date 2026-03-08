import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, ArrowUpRight, ArrowLeftRight, BarChart3, User } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';

const TABS = [
  { icon: Home, label: 'Home', path: '/' },
  { icon: ArrowUpRight, label: 'Send', path: '/send' },
  { icon: ArrowLeftRight, label: 'Swap', path: '/swap' },
  { icon: BarChart3, label: 'Market', path: '/market' },
  { icon: User, label: 'Profile', path: '/profile' },
];

export default function BottomTabs() {
  const location = useLocation();
  const { user } = useAuth();

  if (location.pathname === '/auth' || location.pathname === '/reset-password') return null;

  const tabs = user ? TABS : TABS.filter(t => t.path !== '/profile');

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-[200] bg-card/80 backdrop-blur-xl border-t border-border safe-area-bottom">
      <div className="flex items-center justify-around h-[64px] px-2">
        {tabs.map(tab => {
          const isActive = location.pathname === tab.path;
          const Icon = tab.icon;
          return (
            <Link
              key={tab.path}
              to={tab.path}
              className="relative flex flex-col items-center justify-center gap-0.5 flex-1 h-full no-underline"
            >
              {isActive && (
                <motion.div
                  layoutId="bottomtab"
                  className="absolute -top-px left-1/2 -translate-x-1/2 w-8 h-[3px] rounded-full bg-primary"
                  transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                />
              )}
              <Icon
                size={20}
                className={`transition-colors ${isActive ? 'text-primary' : 'text-muted-foreground'}`}
                strokeWidth={isActive ? 2.5 : 1.8}
              />
              <span className={`font-mono text-[9px] tracking-wider transition-colors ${isActive ? 'text-primary' : 'text-muted-foreground'}`}>
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
