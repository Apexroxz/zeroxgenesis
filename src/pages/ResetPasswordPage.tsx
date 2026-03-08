import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Listen for the PASSWORD_RECOVERY event from the hash token
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setReady(true);
      }
    });
    // Also check current hash for type=recovery
    if (window.location.hash.includes('type=recovery')) {
      setReady(true);
    }
    return () => subscription.unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setMessage('Password updated successfully. Redirecting...');
      setTimeout(() => navigate('/'), 2000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-4 bg-background">
      <div className="w-full max-w-sm">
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
          <h1 className="font-display text-xl font-bold text-foreground mb-1 text-center">Set new password</h1>
          <p className="font-mono text-[11px] text-muted-foreground text-center mb-6">
            {ready ? 'Enter your new password below' : 'Verifying your reset link...'}
          </p>

          {ready ? (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground mb-1 block">New Password</label>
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
              <div>
                <label className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground mb-1 block">Confirm Password</label>
                <input
                  type="password"
                  value={confirm}
                  onChange={e => setConfirm(e.target.value)}
                  required
                  minLength={6}
                  className="w-full px-3 py-2.5 bg-muted/30 border border-border rounded-md font-mono text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-colors"
                  placeholder="••••••••"
                />
              </div>

              {error && <p className="font-mono text-[11px] text-destructive bg-destructive/10 px-3 py-2 rounded-md">{error}</p>}
              {message && <p className="font-mono text-[11px] text-success bg-success-dim px-3 py-2 rounded-md">{message}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full font-mono text-[11px] tracking-wider uppercase px-4 py-3 rounded-md bg-primary text-primary-foreground hover:bg-primary-light transition-all cursor-pointer disabled:opacity-50 border-none"
              >
                {loading ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          ) : (
            <p className="font-mono text-[11px] text-muted-foreground text-center">
              If this page doesn't load, your reset link may have expired.{' '}
              <button onClick={() => navigate('/auth')} className="text-primary bg-transparent border-none cursor-pointer font-mono text-[11px]">
                Request a new one
              </button>
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
