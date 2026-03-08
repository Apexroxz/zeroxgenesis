import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/use-auth';

export default function ProfilePage() {
  const { user } = useAuth();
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

    const { data: { publicUrl } } = supabase.storage
      .from('avatars')
      .getPublicUrl(path);

    // Add cache-buster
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
      .update({
        display_name: displayName || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id);

    if (updateError) {
      setError(updateError.message);
    } else {
      setMessage('Profile saved!');
      setTimeout(() => setMessage(null), 3000);
    }
    setSaving(false);
  };

  return (
    <main className="min-h-screen bg-background px-4 py-10">
      <div className="max-w-md mx-auto">
        <button
          onClick={() => navigate('/')}
          className="font-mono text-[11px] text-muted-foreground hover:text-foreground transition-colors bg-transparent border-none cursor-pointer mb-6 flex items-center gap-1"
        >
          ← Back to Dashboard
        </button>

        <div className="bg-card border border-border rounded-lg p-6">
          <h1 className="font-display text-xl font-bold text-foreground mb-1">Your Profile</h1>
          <p className="font-mono text-[11px] text-muted-foreground mb-6">
            {user?.email}
          </p>

          {/* Avatar */}
          <div className="flex flex-col items-center mb-6">
            <button
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="relative w-24 h-24 rounded-full bg-muted border-2 border-dashed border-border hover:border-primary transition-colors cursor-pointer overflow-hidden group"
              aria-label="Upload avatar"
            >
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt="Avatar"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-muted-foreground group-hover:text-primary transition-colors">
                  <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              )}
              <div className="absolute inset-0 bg-background/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <span className="font-mono text-[9px] text-foreground uppercase tracking-wider">
                  {uploading ? 'Uploading...' : 'Change'}
                </span>
              </div>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={uploadAvatar}
              className="hidden"
            />
            <span className="font-mono text-[9px] text-muted-foreground mt-2">Click to upload avatar</span>
          </div>

          {/* Display name */}
          <div className="mb-4">
            <label className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground mb-1 block">
              Display Name
            </label>
            <input
              type="text"
              value={displayName}
              onChange={e => setDisplayName(e.target.value)}
              placeholder="Enter your name"
              className="w-full px-3 py-2.5 bg-muted/30 border border-border rounded-md font-mono text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-colors"
            />
          </div>

          {error && (
            <p className="font-mono text-[11px] text-destructive bg-destructive/10 px-3 py-2 rounded-md mb-4">{error}</p>
          )}
          {message && (
            <p className="font-mono text-[11px] text-success bg-success-dim px-3 py-2 rounded-md mb-4">{message}</p>
          )}

          <button
            onClick={saveProfile}
            disabled={saving}
            className="w-full font-mono text-[11px] tracking-wider uppercase px-4 py-3 rounded-md bg-primary text-primary-foreground hover:bg-primary-light transition-all cursor-pointer disabled:opacity-50 border-none"
          >
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </div>
    </main>
  );
}
