import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/use-auth';
import { useWallet } from '@/lib/wallet-context';
import { useTheme } from '@/hooks/use-theme';

export default function ProfilePage() {
  const { user, signOut } = useAuth();
  const { wallet, copyAddr } = useWallet();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);

  const [displayName, setDisplayName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    supabase
      .from('profiles')
      .select('display_name, avatar_url')
      .eq('id', user.id)
      .single()
      .then(({ data }) => {
        if (data) {
          setDisplayName(data.display_name || '');
          setAvatarUrl(data.avatar_url || null);
        }
      });
  }, [user]);

  const uploadAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploading(true);
    setError(null);
    const ext = file.name.split('.').pop();
    const path = `${user.id}/avatar.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(path, file, { upsert: true });
    if (uploadError) {
      setError(uploadError.message);
      setUploading(false);
      return;
    }
    const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(path);
    const url = `${publicUrl}?t=${Date.now()}`;
    setAvatarUrl(url);
    await supabase
      .from('profiles')
      .update({ avatar_url: url, updated_at: new Date().toISOString() })
      .eq('id', user.id);
    setUploading(false);
    setMessage('Avatar updated!');
    setTimeout(() => setMessage(null), 3000);
  };

  const saveProfile = async () => {
    if (!user) return;
    setSaving(true);
    setError(null);
    const { error: updateError } = await supabase
      .from('profiles')
      .update({ display_name: displayName || null, updated_at: new Date().toISOString() })
      .eq('id', user.id);
    if (updateError) {
      setError(updateError.message);
    } else {
      setMessage('Profile saved!');
      setTimeout(() => setMessage(null), 3000);
    }
    setSaving(false);
  };

  const shortWallet = wallet ? wallet.slice(0, 6) + '...' + wallet.slice(-4) : null;

  return (
    <main className="min-h-screen bg-background px-4 py-6 pb-28">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <h1 className="font-display text-2xl font-bold text-foreground mb-6">Profile</h1>

        {/* Avatar + Identity Card */}
        <div className="bg-card border border-border rounded-2xl p-6 flex flex-col items-center mb-4">
          <button
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="relative w-20 h-20 rounded-full bg-primary border-none cursor-pointer overflow-hidden group mb-3"
            aria-label="Upload avatar"
          >
            {avatarUrl ? (
              <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <div className="flex items-center justify-center h-full text-primary-foreground">
                <span className="font-display text-3xl font-bold">
                  {(displayName || user?.email || '?')[0].toUpperCase()}
                </span>
              </div>
            )}
            <div className="absolute inset-0 bg-background/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <svg className="w-5 h-5 text-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </button>
          <input ref={fileRef} type="file" accept="image/*" onChange={uploadAvatar} className="hidden" />

          <p className="text-foreground font-semibold text-lg">{displayName || 'Set your name'}</p>
          {shortWallet && (
            <button
              onClick={copyAddr}
              className="flex items-center gap-1.5 mt-1 bg-transparent border-none cursor-pointer text-muted-foreground hover:text-foreground transition-colors"
            >
              <svg className="w-3.5 h-3.5 text-primary" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" opacity="0.3"/><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z"/></svg>
              <span className="font-mono text-xs">{shortWallet}</span>
            </button>
          )}
        </div>

        {/* Edit Profile Section */}
        <div className="bg-card border border-border rounded-2xl p-5 mb-4">
          <h2 className="text-muted-foreground text-xs font-semibold uppercase tracking-wider mb-4">Edit Profile</h2>

          <div className="mb-4">
            <label className="text-xs text-muted-foreground mb-1.5 block font-medium">Display Name</label>
            <input
              type="text"
              value={displayName}
              onChange={e => setDisplayName(e.target.value)}
              placeholder="Enter your name"
              className="w-full px-4 py-3 bg-muted/40 border border-border rounded-xl text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-colors"
            />
          </div>

          {error && (
            <p className="text-xs text-destructive bg-destructive/10 px-3 py-2 rounded-lg mb-3">{error}</p>
          )}
          {message && (
            <p className="text-xs text-success bg-success-dim px-3 py-2 rounded-lg mb-3">{message}</p>
          )}

          <button
            onClick={saveProfile}
            disabled={saving}
            className="w-full text-sm font-semibold px-4 py-3 rounded-xl bg-primary text-primary-foreground hover:bg-primary-light transition-all cursor-pointer disabled:opacity-50 border-none"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

        {/* Account Settings */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden mb-4">
          <h2 className="text-muted-foreground text-xs font-semibold uppercase tracking-wider px-5 pt-5 pb-2">Account Settings</h2>

          <SettingsRow
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0" strokeLinecap="round" strokeLinejoin="round" /></svg>}
            title="Email"
            subtitle={user?.email || 'Not set'}
          />
          <SettingsRow
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.64 0 8.577 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.64 0-8.577-3.007-9.963-7.178z" strokeLinecap="round" strokeLinejoin="round" /><path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" strokeLinecap="round" strokeLinejoin="round" /></svg>}
            title="Balance Visibility"
            subtitle="Show all balances"
          />
        </div>

        {/* App Settings */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden mb-4">
          <h2 className="text-muted-foreground text-xs font-semibold uppercase tracking-wider px-5 pt-5 pb-2">App Settings</h2>

          <SettingsRow
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" strokeLinecap="round" strokeLinejoin="round" /></svg>}
            title="Theme"
            subtitle={theme === 'dark' ? 'Dark mode' : 'Light mode'}
            onClick={toggleTheme}
          />
          <SettingsRow
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" strokeLinecap="round" strokeLinejoin="round" /></svg>}
            title="Notifications"
            subtitle="Manage preferences"
          />
        </div>

        {/* Help */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden mb-4">
          <SettingsRow
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z" strokeLinecap="round" strokeLinejoin="round" /></svg>}
            title="Help"
            subtitle="Get help from our team"
          />
          <SettingsRow
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" strokeLinecap="round" strokeLinejoin="round" /></svg>}
            title="About 0xGenesis"
            subtitle="Terms, privacy, and info"
            onClick={() => navigate('/terms')}
          />
        </div>

        {/* Log out */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden mb-4">
          <button
            onClick={signOut}
            className="w-full flex items-center gap-4 px-5 py-4 bg-transparent border-none cursor-pointer text-left hover:bg-muted/40 transition-colors"
          >
            <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center text-destructive">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div>
              <p className="text-destructive font-semibold text-sm">Log out</p>
              <p className="text-muted-foreground text-xs">Sign out from your account</p>
            </div>
            <svg className="w-4 h-4 text-muted-foreground ml-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path d="M8.25 4.5l7.5 7.5-7.5 7.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        <p className="text-center text-muted-foreground text-[10px] font-mono mt-2 mb-4">0xGenesis v1.0.0</p>
      </div>
    </main>
  );
}

function SettingsRow({ icon, title, subtitle, onClick }: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  onClick?: () => void;
}) {
  const Comp = onClick ? 'button' : 'div';
  return (
    <Comp
      onClick={onClick}
      className={`w-full flex items-center gap-4 px-5 py-3.5 bg-transparent border-none text-left transition-colors ${onClick ? 'cursor-pointer hover:bg-muted/40' : ''}`}
    >
      <div className="w-10 h-10 rounded-full bg-muted/60 flex items-center justify-center text-muted-foreground shrink-0">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-foreground font-medium text-sm">{title}</p>
        <p className="text-muted-foreground text-xs truncate">{subtitle}</p>
      </div>
      <svg className="w-4 h-4 text-muted-foreground shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path d="M8.25 4.5l7.5 7.5-7.5 7.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Comp>
  );
}
