import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

type Mode = 'login' | 'signup' | 'forgot';

export default function AuthPage() {
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const switchMode = (m: Mode) => { setMode(m); setError(null); setMessage(null); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      if (mode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        setMessage('Check your email for a password reset link.');
      } else if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate('/');
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        setMessage('Check your email to confirm your account before signing in.');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const title = mode === 'forgot' ? 'Reset password' : mode === 'login' ? 'Welcome back' : 'Create account';
  const subtitle = mode === 'forgot' ? 'Enter your email to receive a reset link' : mode === 'login' ? 'Sign in to your wallet' : 'Sign up to get started';
  const btnLabel = mode === 'forgot' ? 'Send Reset Link' : mode === 'login' ? 'Sign In' : 'Sign Up';

  return (
    <main className="min-h-screen flex items-center justify-center px-4 bg-background">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2.5 mb-8">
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
        </div>

        <div className="bg-card border border-border rounded-lg p-6">
          <h1 className="font-display text-xl font-bold text-foreground mb-1 text-center">{title}</h1>
          <p className="font-mono text-[11px] text-muted-foreground text-center mb-6">{subtitle}</p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground mb-1 block">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="w-full px-3 py-2.5 bg-muted/30 border border-border rounded-md font-mono text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-colors"
                placeholder="you@example.com"
              />
            </div>
            {mode !== 'forgot' && (
              <div>
                <label className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground mb-1 block">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="w-full px-3 py-2.5 bg-muted/30 border border-border rounded-md font-mono text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-colors"
                  placeholder="••••••••"
                />
              </div>
            )}

            {error && (
              <p className="font-mono text-[11px] text-destructive bg-destructive/10 px-3 py-2 rounded-md">{error}</p>
            )}
            {message && (
              <p className="font-mono text-[11px] text-success bg-success-dim px-3 py-2 rounded-md">{message}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full font-mono text-[11px] tracking-wider uppercase px-4 py-3 rounded-md bg-primary text-primary-foreground hover:bg-primary-light transition-all cursor-pointer disabled:opacity-50 border-none"
            >
              {loading ? 'Please wait...' : btnLabel}
            </button>
          </form>

          <div className="mt-5 flex flex-col items-center gap-2">
            {mode === 'login' && (
              <button
                onClick={() => switchMode('forgot')}
                className="font-mono text-[11px] text-muted-foreground hover:text-primary transition-colors bg-transparent border-none cursor-pointer"
              >
                Forgot password?
              </button>
            )}
            <button
              onClick={() => switchMode(mode === 'signup' ? 'login' : mode === 'login' ? 'signup' : 'login')}
              className="font-mono text-[11px] text-muted-foreground hover:text-primary transition-colors bg-transparent border-none cursor-pointer"
            >
              {mode === 'signup' ? 'Already have an account? Sign in' : mode === 'login' ? "Don't have an account? Sign up" : 'Back to sign in'}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
