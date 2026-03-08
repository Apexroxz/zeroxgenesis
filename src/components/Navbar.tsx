import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useWallet } from '@/lib/wallet-context';
import { useTheme } from '@/hooks/use-theme';
import { useAuth } from '@/hooks/use-auth';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';

const NAV_ITEMS = [
  { label: 'Dashboard', path: '/' },
  { label: 'Invest', path: '/invest' },
  { label: 'Earn', path: '/earn' },
  { label: 'Market', path: '/market' },
  { label: 'Send', path: '/send' },
  { label: 'Swap', path: '/swap' },
];

export default function Navbar() {
  const location = useLocation();
  const { wallet, connectWallet, copyAddr } = useWallet();
  const { theme, toggleTheme } = useTheme();
  const { user, profile, signOut } = useAuth();
  const [open, setOpen] = useState(false);

  const shortWallet = wallet ? wallet.slice(0, 6) + '...' + wallet.slice(-4) : null;

  // Hide navbar on auth page
  if (location.pathname === '/auth') return null;

  return (
    <nav className="sticky top-0 z-[200] flex items-center justify-between px-4 md:px-7 h-[56px] md:h-[60px] bg-background/92 backdrop-blur-[24px] border-b border-border">
      <Link to="/" className="flex items-center gap-2.5 no-underline">
        <svg className="w-5 h-[34px] shrink-0" viewBox="0 0 120 200" fill="none">
          <path d="M60 5 L85 130 L60 115 L35 130 Z" fill="hsl(12, 82%, 51%)" />
          <path d="M60 115 L60 195" stroke="hsl(12, 82%, 51%)" strokeWidth="4" strokeLinecap="round" />
          <path d="M60 130 L20 148 L60 138 Z" fill="hsl(12, 82%, 51%, 0.5)" />
          <path d="M60 130 L100 148 L60 138 Z" fill="hsl(12, 82%, 51%, 0.5)" />
        </svg>
        <div className="flex flex-col leading-none">
          <span className="font-mono text-[9px] text-primary tracking-[4px]">0x</span>
          <span className="font-display font-bold text-lg tracking-[4px] text-foreground">GENESIS</span>
        </div>
      </Link>

      {/* Desktop nav */}
      <div className="hidden md:flex gap-1">
        {NAV_ITEMS.map(item => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`font-mono text-[11px] tracking-wider px-4 py-[7px] rounded-md uppercase transition-all no-underline ${
                isActive
                  ? 'text-primary bg-primary-dim border border-solid border-primary/25'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted border border-transparent'
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </div>

      {/* Desktop wallet + auth */}
      <div className="hidden md:flex items-center gap-2.5">
        <button
          onClick={toggleTheme}
          className="w-8 h-8 flex items-center justify-center rounded-md bg-muted border border-border text-muted-foreground hover:text-foreground hover:bg-card transition-all cursor-pointer"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="12" r="5" /><path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72l1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
            </svg>
          )}
        </button>
        <div className="font-mono text-[10px] flex items-center gap-1.5 px-3 py-[5px] rounded bg-muted border border-border text-muted-foreground">
          <span className={`w-1.5 h-1.5 rounded-full transition-colors ${wallet ? 'bg-success animate-pulse-dot' : 'bg-faint'}`} />
          <span>{wallet ? 'Ethereum' : 'Not connected'}</span>
        </div>
        <button
          onClick={wallet ? copyAddr : connectWallet}
          className={`font-mono text-[11px] tracking-wider px-[18px] py-2 rounded-md border-none cursor-pointer transition-all ${
            wallet
              ? 'bg-muted text-success border border-solid border-success/30'
              : 'bg-primary text-primary-foreground hover:bg-primary-light hover:shadow-[0_0_20px_hsl(var(--primary-glow))]'
          }`}
        >
          {shortWallet || 'Connect Wallet'}
        </button>
        {user && (
          <>
            <Link
              to="/profile"
              className="flex items-center gap-2 font-mono text-[10px] tracking-wider px-3 py-1.5 rounded-md bg-muted border border-border text-muted-foreground hover:text-foreground hover:bg-card transition-all no-underline"
            >
              <Avatar className="w-6 h-6">
                {profile?.avatar_url && <AvatarImage src={profile.avatar_url} alt="Avatar" />}
                <AvatarFallback className="text-[9px] bg-primary/20 text-primary">
                  {(profile?.display_name || user.email || '?')[0].toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="max-w-[100px] truncate">{profile?.display_name || 'Profile'}</span>
            </Link>
            <button
              onClick={signOut}
              className="font-mono text-[10px] tracking-wider px-3 py-2 rounded-md bg-muted border border-border text-muted-foreground hover:text-foreground hover:bg-card transition-all cursor-pointer"
            >
              Sign Out
            </button>
          </>
        )}
      </div>

      {/* Mobile hamburger */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <button className="md:hidden flex flex-col gap-[5px] p-2 bg-transparent border-none cursor-pointer" aria-label="Menu">
            <span className="block w-5 h-[2px] bg-foreground rounded" />
            <span className="block w-5 h-[2px] bg-foreground rounded" />
            <span className="block w-5 h-[2px] bg-foreground rounded" />
          </button>
        </SheetTrigger>
        <SheetContent side="right" className="bg-background border-border w-[280px] pt-10">
          <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
          
          {/* Wallet status */}
          <div className="mb-6 px-2">
            <div className="font-mono text-[10px] flex items-center gap-1.5 px-3 py-[5px] rounded bg-muted border border-border text-muted-foreground mb-3">
              <span className={`w-1.5 h-1.5 rounded-full transition-colors ${wallet ? 'bg-success animate-pulse-dot' : 'bg-faint'}`} />
              <span>{wallet ? 'Ethereum' : 'Not connected'}</span>
            </div>
            <button
              onClick={() => { wallet ? copyAddr() : connectWallet(); setOpen(false); }}
              className={`w-full font-mono text-[11px] tracking-wider px-[18px] py-2.5 rounded-md border-none cursor-pointer transition-all ${
                wallet
                  ? 'bg-muted text-success border border-solid border-success/30'
                  : 'bg-primary text-primary-foreground hover:bg-primary-light'
              }`}
            >
              {shortWallet || 'Connect Wallet'}
            </button>
          </div>

          {/* Theme toggle */}
          <div className="px-2 mb-4">
            <button
              onClick={toggleTheme}
              className="w-full flex items-center gap-2.5 font-mono text-[11px] tracking-wider px-4 py-3 rounded-md bg-muted border border-border text-muted-foreground hover:text-foreground transition-all cursor-pointer"
            >
              {theme === 'dark' ? (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <circle cx="12" cy="12" r="5" /><path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72l1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
                </svg>
              )}
              {theme === 'dark' ? 'LIGHT MODE' : 'DARK MODE'}
            </button>
          </div>

          {/* Nav links */}
          <div className="flex flex-col gap-1 px-2">
            {NAV_ITEMS.map(item => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setOpen(false)}
                  className={`font-mono text-[12px] tracking-wider px-4 py-3 rounded-md uppercase transition-all no-underline ${
                    isActive
                      ? 'text-primary bg-primary-dim border border-solid border-primary/25'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted border border-transparent'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          {/* Profile & Sign out */}
          {user && (
            <div className="px-2 mt-4 flex flex-col gap-2">
              <Link
                to="/profile"
                onClick={() => setOpen(false)}
                className="w-full flex items-center gap-2.5 font-mono text-[11px] tracking-wider px-4 py-3 rounded-md bg-muted border border-border text-muted-foreground hover:text-foreground transition-all no-underline"
              >
                <Avatar className="w-6 h-6">
                  {profile?.avatar_url && <AvatarImage src={profile.avatar_url} alt="Avatar" />}
                  <AvatarFallback className="text-[9px] bg-primary/20 text-primary">
                    {(profile?.display_name || user.email || '?')[0].toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="truncate">{profile?.display_name || 'PROFILE'}</span>
              </Link>
              <button
                onClick={() => { signOut(); setOpen(false); }}
                className="w-full font-mono text-[11px] tracking-wider px-4 py-3 rounded-md bg-muted border border-border text-muted-foreground hover:text-destructive transition-all cursor-pointer"
              >
                SIGN OUT
              </button>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </nav>
  );
}
