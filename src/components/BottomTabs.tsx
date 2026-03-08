import { memo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, TrendingUp, BarChart3, Coins, User } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';

const TABS = [
  { icon: Home, label: 'Home', path: '/' },
  { icon: TrendingUp, label: 'Invest', path: '/invest' },
  { icon: BarChart3, label: 'Earn', path: '/earn' },
  { icon: Coins, label: 'Market', path: '/market' },
  { icon: User, label: 'Profile', path: '/profile' },
];

export default memo(function BottomTabs() {
  const location = useLocation();
  const { user } = useAuth();

  if (location.pathname === '/auth' || location.pathname === '/reset-password') return null;

  const tabs = user ? TABS : TABS.filter(t => t.path !== '/profile');

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-[200] bg-card/95 backdrop-blur-2xl border-t border-border/60 safe-area-bottom shadow-[0_-4px_20px_hsl(var(--background)/0.8)]">
      <div className="flex items-center justify-around h-[60px] px-1">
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
                <div className="absolute -top-px left-1/2 -translate-x-1/2 w-8 h-[3px] rounded-full bg-primary transition-all" />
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
});
