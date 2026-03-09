import React, { createContext, useContext, useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { TOKENS, FALLBACK_PRICES, type PriceInfo } from './tokens';
import { supabase } from '@/integrations/supabase/client';

interface TxRecord {
  dir: 'in' | 'out';
  addr: string;
  amt: string;
  time: string;
  hash: string;
}

interface WalletContextType {
  wallet: string | null;
  prices: Record<string, PriceInfo>;
  pricesCached: boolean;
  pricesLoading: boolean;
  txHistory: TxRecord[];
  connectWallet: () => void;
  copyAddr: () => void;
  addTx: (tx: TxRecord) => void;
  showNotif: (msg: string) => void;
  notification: string | null;
  refreshPrices: () => Promise<void>;
}

const WalletContext = createContext<WalletContextType | null>(null);

export function useWallet(): WalletContextType {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error('useWallet must be used within WalletProvider');
  return ctx;
}

const POLL_INTERVAL = 60_000; // 60s instead of 30s to reduce API calls

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [wallet, setWallet] = useState<string | null>(null);
  const [prices, setPrices] = useState<Record<string, PriceInfo>>(FALLBACK_PRICES);
  const [pricesCached, setPricesCached] = useState(true);
  const [pricesLoading, setPricesLoading] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);
  const notifTimer = useRef<ReturnType<typeof setTimeout>>();
  const [txHistory, setTxHistory] = useState<TxRecord[]>([]);

  // Deduplicate token IDs once
  const tokenIds = useMemo(() => TOKENS.map(t => t.id).join(','), []);

  const showNotif = useCallback((msg: string) => {
    setNotification(msg);
    if (notifTimer.current) clearTimeout(notifTimer.current);
    notifTimer.current = setTimeout(() => setNotification(null), 3500);
  }, []);

  const loadPrices = useCallback(async () => {
    setPricesLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('coingecko-prices', {
        body: { ids: tokenIds },
      });
      if (error || !data) throw new Error('Edge function error');

      const hasData = TOKENS.some(t => data[t.id]?.usd != null);
      if (!hasData) throw new Error('Empty response');

      const newPrices: Record<string, PriceInfo> = { ...FALLBACK_PRICES };
      for (const t of TOKENS) {
        if (data[t.id]?.usd != null) {
          const rawChg = data[t.id].usd_24h_change;
          newPrices[t.sym] = { usd: data[t.id].usd, chg: (rawChg != null && !isNaN(rawChg)) ? rawChg : 0 };
        }
      }
      setPrices(newPrices);
      setPricesCached(false);
    } catch {
      setPricesCached(true);
    } finally {
      setPricesLoading(false);
    }
  }, [tokenIds]);

  useEffect(() => {
    loadPrices();
    const interval = setInterval(loadPrices, POLL_INTERVAL);
    return () => clearInterval(interval);
  }, [loadPrices]);

  const connectWallet = useCallback(async () => {
    if (wallet) return;
    const eth = (window as any).ethereum;
    if (eth) {
      try {
        const accounts: string[] = await eth.request({ method: 'eth_requestAccounts' });
        if (accounts.length > 0) {
          setWallet(accounts[0]);
          showNotif('✓ Wallet connected: ' + accounts[0].slice(0, 6) + '...' + accounts[0].slice(-4));
          return;
        }
      } catch {
        // user rejected or error – fall through to demo
      }
    }
    // Demo fallback
    const addr = '0x' + Array.from({ length: 40 }, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('');
    setWallet(addr);
    showNotif('✓ Demo wallet: ' + addr.slice(0, 6) + '...' + addr.slice(-4));
  }, [wallet, showNotif]);

  const copyAddr = useCallback(() => {
    if (!wallet) { showNotif('Connect wallet first'); return; }
    navigator.clipboard.writeText(wallet).catch(() => {});
    showNotif('⎘ Address copied');
  }, [wallet, showNotif]);

  const addTx = useCallback((tx: TxRecord) => {
    setTxHistory(prev => [tx, ...prev]);
  }, []);

  // Stabilize context value to prevent unnecessary re-renders of consumers
  const value = useMemo<WalletContextType>(() => ({
    wallet, prices, pricesCached, pricesLoading, txHistory,
    connectWallet, copyAddr, addTx, showNotif, notification,
    refreshPrices: loadPrices,
  }), [wallet, prices, pricesCached, pricesLoading, txHistory, connectWallet, copyAddr, addTx, showNotif, notification, loadPrices]);

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
}
