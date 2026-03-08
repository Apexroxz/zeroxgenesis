import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './use-auth';

export function useWatchlist() {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);

  const fetchFavorites = useCallback(async () => {
    if (!user) { setFavorites(new Set()); return; }
    setLoading(true);
    const { data } = await supabase
      .from('watchlist')
      .select('token_sym')
      .eq('user_id', user.id);
    setFavorites(new Set((data || []).map(r => r.token_sym)));
    setLoading(false);
  }, [user]);

  useEffect(() => { fetchFavorites(); }, [fetchFavorites]);

  const toggle = useCallback(async (sym: string) => {
    if (!user) return;
    const isFav = favorites.has(sym);
    // Optimistic update
    setFavorites(prev => {
      const next = new Set(prev);
      isFav ? next.delete(sym) : next.add(sym);
      return next;
    });
    if (isFav) {
      await supabase.from('watchlist').delete().eq('user_id', user.id).eq('token_sym', sym);
    } else {
      await supabase.from('watchlist').insert({ user_id: user.id, token_sym: sym });
    }
  }, [user, favorites]);

  return { favorites, toggle, loading, isLoggedIn: !!user };
}
