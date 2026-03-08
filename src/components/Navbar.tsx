import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useWallet } from '@/lib/wallet-context';
import { useTheme } from '@/hooks/use-theme';
import { useAuth } from '@/hooks/use-auth';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';
import { Menu, Sun, Moon, LogOut, User, Wallet } from 'lucide-react';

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

  if (location.pathname === '/auth') return null;

  return (
    <nav className="sticky top-0 z-[200] flex items-center justify-between px-4 md:px-7 h-[56px] md:h-[60px] bg-background/95 backdrop-blur-xl border-b border-border/60">
      {/* Logo */}
      <Link to="/" className="flex items-center gap-2.5 no-underline group">
        <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center group-hover:bg-primary/15 transition-colors">
          <svg className="w-4 h-4 text-primary" viewBox="0 0 120 200" fill="none">
            <path d="M60 5 L85 130 L60 115 L35 130 Z" fill="currentColor" />
            <path d="M60 115 L60 195" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
            <path d="M60 130 L20 148 L60 138 Z" fill="currentColor" opacity="0.5" />
            <path d="M60 130 L100 148 L60 138 Z" fill="currentColor" opacity="0.5" />
          </svg>
        </div>
        <div className="flex flex-col leading-none">
          <span className="font-mono text-[9px] text-primary tracking-[4px] font-medium">0x</span>
          <span className="font-display font-bold text-base tracking-[3px] text-foreground">GENESIS</span>
        </div>
      </Link>

      {/* Desktop nav */}
      <div className="hidden md:flex gap-0.5 bg-muted/50 rounded-lg p-1 border border-border/40">
        {NAV_ITEMS.map(item => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`text-[11px] font-medium tracking-wide px-3.5 py-[6px] rounded-md uppercase transition-all no-underline ${
                isActive
                  ? 'text-primary bg-primary/10 shadow-sm'
                  : 'text-muted-foreground hover:text-foreground hover:bg-background/60'
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </div>

      {/* Mobile actions */}
      <div className="flex md:hidden items-center gap-1.5">
        <button
          onClick={toggleTheme}
          className="w-8 h-8 flex items-center justify-center rounded-lg bg-muted/60 border border-border/40 text-muted-foreground hover:text-primary transition-all cursor-pointer"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
        </button>

        <button
          onClick={wallet ? copyAddr : connectWallet}
          className={`text-[10px] font-semibold tracking-wide px-3 py-1.5 rounded-lg border-none cursor-pointer transition-all ${
            wallet
              ? 'bg-primary/10 text-primary border border-solid border-primary/20'
              : 'bg-primary text-primary-foreground shadow-[0_0_12px_hsl(var(--primary-glow))]'
          }`}
        >
          {shortWallet || 'Connect'}
        </button>

        {/* Hamburger */}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <button
              className="w-8 h-8 flex flex-col items-center justify-center gap-[5px] rounded-lg bg-muted/60 border border-border/40 text-muted-foreground hover:text-primary transition-all cursor-pointer"
              aria-label="Open menu"
            >
              <span className={`block w-3.5 h-[1.5px] bg-current rounded-full transition-all duration-300 origin-center ${open ? 'translate-y-[6.5px] rotate-45' : ''}`} />
              <span className={`block w-3.5 h-[1.5px] bg-current rounded-full transition-all duration-300 ${open ? 'opacity-0 scale-x-0' : ''}`} />
              <span className={`block w-3.5 h-[1.5px] bg-current rounded-full transition-all duration-300 origin-center ${open ? '-translate-y-[6.5px] -rotate-45' : ''}`} />
            </button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[280px] bg-background/98 backdrop-blur-xl border-border/60 p-0 z-[300]">
            <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
            <div className="flex flex-col h-full">
              {/* Nav links */}
              <div className="flex flex-col gap-1 p-4 pt-12">
                {NAV_ITEMS.map(item => {
                  const isActive = location.pathname === item.path;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setOpen(false)}
                      className={`flex items-center gap-3 text-[11px] font-medium tracking-widest uppercase px-4 py-3 rounded-lg no-underline transition-all ${
                        isActive
                          ? 'text-primary bg-primary/10 border-l-2 border-primary'
                          : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>

              {/* Divider */}
              <div className="mx-4 h-px bg-border/40" />

              {/* Network + Wallet */}
              <div className="p-4 flex flex-col gap-2">
                <div className="text-[10px] font-medium flex items-center gap-1.5 px-3 py-2 rounded-lg bg-muted/40 border border-border/30 text-muted-foreground">
                  <span className={`w-1.5 h-1.5 rounded-full ${wallet ? 'bg-primary animate-pulse' : 'bg-muted-foreground/40'}`} />
                  <span>{wallet ? 'Ethereum' : 'Not connected'}</span>
                </div>
                <button
                  onClick={() => { wallet ? copyAddr() : connectWallet(); setOpen(false); }}
                  className={`flex items-center justify-center gap-2 text-[11px] font-semibold tracking-wide px-4 py-2.5 rounded-lg cursor-pointer transition-all ${
                    wallet
                      ? 'bg-primary/10 text-primary border border-primary/20'
                      : 'bg-primary text-primary-foreground shadow-[0_0_12px_hsl(var(--primary-glow))]'
                  }`}
                >
                  <Wallet size={14} />
                  {shortWallet || 'Connect Wallet'}
                </button>
              </div>

              {/* Divider */}
              <div className="mx-4 h-px bg-border/40" />

              {/* Auth section */}
              <div className="p-4 flex flex-col gap-2 mt-auto">
                {user ? (
                  <>
                    <Link
                      to="/profile"
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-muted/40 border border-border/30 no-underline hover:bg-primary/5 hover:border-primary/20 transition-all"
                    >
                      <Avatar className="w-7 h-7">
                        {profile?.avatar_url && <AvatarImage src={profile.avatar_url} alt="Avatar" />}
                        <AvatarFallback className="text-[10px] bg-primary/15 text-primary font-semibold">
                          {(profile?.display_name || user.email || '?')[0].toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-[11px] font-medium text-foreground truncate">
                        {profile?.display_name || 'Profile'}
                      </span>
                    </Link>
                    <button
                      onClick={() => { signOut(); setOpen(false); }}
                      className="flex items-center justify-center gap-2 text-[10px] font-medium tracking-wide px-3 py-2.5 rounded-lg bg-muted/40 border border-border/30 text-muted-foreground hover:text-destructive hover:bg-destructive/10 hover:border-destructive/20 transition-all cursor-pointer"
                    >
                      <LogOut size={14} />
                      Sign Out
                    </button>
                  </>
                ) : (
                  <Link
                    to="/auth"
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-center gap-2 text-[11px] font-semibold tracking-wide px-4 py-2.5 rounded-lg bg-primary text-primary-foreground no-underline transition-all"
                  >
                    <User size={14} />
                    Sign In
                  </Link>
                )}
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop wallet + auth */}
      <div className="hidden md:flex items-center gap-2">
        <button
          onClick={toggleTheme}
          className="w-8 h-8 flex items-center justify-center rounded-lg bg-muted/60 border border-border/40 text-muted-foreground hover:text-primary hover:bg-primary/10 hover:border-primary/20 transition-all cursor-pointer"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        <div className="text-[10px] font-medium flex items-center gap-1.5 px-3 py-[6px] rounded-lg bg-muted/60 border border-border/40 text-muted-foreground">
          <span className={`w-1.5 h-1.5 rounded-full transition-colors ${wallet ? 'bg-primary animate-pulse-dot' : 'bg-faint'}`} />
          <span>{wallet ? 'Ethereum' : 'Not connected'}</span>
        </div>

        <button
          onClick={wallet ? copyAddr : connectWallet}
          className={`text-[11px] font-semibold tracking-wide px-4 py-2 rounded-lg border-none cursor-pointer transition-all ${
            wallet
              ? 'bg-primary/10 text-primary border border-solid border-primary/20'
              : 'bg-primary text-primary-foreground hover:bg-primary-light shadow-[0_0_16px_hsl(var(--primary-glow))] hover:shadow-[0_0_24px_hsl(var(--primary-glow))]'
          }`}
        >
          {shortWallet || 'Connect Wallet'}
        </button>

        {user && (
          <>
            <Link
              to="/profile"
              className="flex items-center gap-2 text-[10px] font-medium tracking-wide px-3 py-1.5 rounded-lg bg-muted/60 border border-border/40 text-muted-foreground hover:text-foreground hover:bg-primary/5 hover:border-primary/20 transition-all no-underline"
            >
              <Avatar className="w-6 h-6">
                {profile?.avatar_url && <AvatarImage src={profile.avatar_url} alt="Avatar" />}
                <AvatarFallback className="text-[9px] bg-primary/15 text-primary font-semibold">
                  {(profile?.display_name || user.email || '?')[0].toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="max-w-[100px] truncate">{profile?.display_name || 'Profile'}</span>
            </Link>
            <button
              onClick={signOut}
              className="text-[10px] font-medium tracking-wide px-3 py-2 rounded-lg bg-muted/60 border border-border/40 text-muted-foreground hover:text-destructive hover:bg-destructive/10 hover:border-destructive/20 transition-all cursor-pointer"
            >
              Sign Out
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
