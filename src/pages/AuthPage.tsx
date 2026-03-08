import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      if (isLogin) {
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
          <h1 className="font-display text-xl font-bold text-foreground mb-1 text-center">
            {isLogin ? 'Welcome back' : 'Create account'}
          </h1>
          <p className="font-mono text-[11px] text-muted-foreground text-center mb-6">
            {isLogin ? 'Sign in to your wallet' : 'Sign up to get started'}
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground mb-1 block">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="w-full px-3 py-2.5 bg-muted/30 border border-border rounded-md font-mono text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-colors"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground mb-1 block">
                Password
              </label>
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

            {error && (
              <p className="font-mono text-[11px] text-destructive bg-destructive/10 px-3 py-2 rounded-md">
                {error}
              </p>
            )}
            {message && (
              <p className="font-mono text-[11px] text-success bg-success-dim px-3 py-2 rounded-md">
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full font-mono text-[11px] tracking-wider uppercase px-4 py-3 rounded-md bg-primary text-primary-foreground hover:bg-primary-light transition-all cursor-pointer disabled:opacity-50 border-none"
            >
              {loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Sign Up'}
            </button>
          </form>

          <div className="mt-5 text-center">
            <button
              onClick={() => { setIsLogin(!isLogin); setError(null); setMessage(null); }}
              className="font-mono text-[11px] text-muted-foreground hover:text-primary transition-colors bg-transparent border-none cursor-pointer"
            >
              {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
