import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { TOKENS, FALLBACK_PRICES, type PriceInfo, type Token } from './tokens';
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
  txHistory: TxRecord[];
  connectWallet: () => void;
  copyAddr: () => void;
  addTx: (tx: TxRecord) => void;
  showNotif: (msg: string) => void;
  notification: string | null;
}

const WalletContext = createContext<WalletContextType | null>(null);

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error('useWallet must be used within WalletProvider');
  return ctx;
}

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [wallet, setWallet] = useState<string | null>(null);
  const [prices, setPrices] = useState<Record<string, PriceInfo>>(FALLBACK_PRICES);
  const [notification, setNotification] = useState<string | null>(null);
  const notifTimer = useRef<ReturnType<typeof setTimeout>>();
  const [txHistory, setTxHistory] = useState<TxRecord[]>([
    { dir: 'out', addr: '0x7a3f...9d2c', amt: '-0.25 ETH', time: '2 min ago', hash: '0x4f2a...8e1b' },
    { dir: 'in', addr: '0x3bc1...7f44', amt: '+500 USDC', time: '1 hr ago', hash: '0x9c1d...3a72' },
    { dir: 'out', addr: '0x9fa2...1e55', amt: '-120 USDC', time: '3 hrs ago', hash: '0x2b7e...6c90' },
  ]);

  const showNotif = useCallback((msg: string) => {
    setNotification(msg);
    if (notifTimer.current) clearTimeout(notifTimer.current);
    notifTimer.current = setTimeout(() => setNotification(null), 3500);
  }, []);

  const loadPrices = useCallback(async () => {
    const ids = TOKENS.map(t => t.id).join(',');
    const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID || 'atzleqoecbmsouwjagkq';
    const edgeUrl = `https://${projectId}.supabase.co/functions/v1/coingecko-prices?ids=${encodeURIComponent(ids)}`;
    try {
      const res = await fetch(edgeUrl);
      const data = await res.json();
      const newPrices: Record<string, PriceInfo> = { ...FALLBACK_PRICES };
      TOKENS.forEach(t => {
        if (data[t.id] && data[t.id].usd != null) {
          newPrices[t.sym] = { usd: data[t.id].usd, chg: data[t.id].usd_24h_change || 0 };
        }
      });
      setPrices(newPrices);
    } catch {
      setPrices(FALLBACK_PRICES);
    }
  }, []);

  useEffect(() => {
    loadPrices();
    const interval = setInterval(loadPrices, 30000);
    return () => clearInterval(interval);
  }, [loadPrices]);

  const connectWallet = useCallback(() => {
    if (wallet) return;
    const addr = '0x' + Array.from({ length: 40 }, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('');
    setWallet(addr);
    showNotif('✓ Wallet connected: ' + addr.slice(0, 6) + '...' + addr.slice(-4));
  }, [wallet, showNotif]);

  const copyAddr = useCallback(() => {
    if (!wallet) { showNotif('Connect wallet first'); return; }
    navigator.clipboard.writeText(wallet).catch(() => {});
    showNotif('⎘ Address copied');
  }, [wallet, showNotif]);

  const addTx = useCallback((tx: TxRecord) => {
    setTxHistory(prev => [tx, ...prev]);
  }, []);

  return (
    <WalletContext.Provider value={{ wallet, prices, txHistory, connectWallet, copyAddr, addTx, showNotif, notification }}>
      {children}
    </WalletContext.Provider>
  );
}
