export interface Token {
  id: string;
  sym: string;
  name: string;
  icon: string;
  color: string;
}

export const TOKENS: Token[] = [
  { id: 'ethereum', sym: 'ETH', name: 'Ethereum', icon: '◎', color: '#627eea' },
  { id: 'usd-coin', sym: 'USDC', name: 'USD Coin', icon: '◈', color: '#2775ca' },
  { id: 'tether', sym: 'USDT', name: 'Tether', icon: '◇', color: '#26a17b' },
  { id: 'dai', sym: 'DAI', name: 'Dai', icon: '◉', color: '#f5ac37' },
  { id: 'matic-network', sym: 'MATIC', name: 'Polygon', icon: '◆', color: '#8247e5' },
  { id: 'binancecoin', sym: 'BNB', name: 'BNB', icon: '◆', color: '#f3ba2f' },
  { id: 'solana', sym: 'SOL', name: 'Solana', icon: '◐', color: '#9945ff' },
  { id: 'bitcoin', sym: 'BTC', name: 'Bitcoin', icon: '₿', color: '#f7931a' },
  { id: 'chainlink', sym: 'LINK', name: 'Chainlink', icon: '⬡', color: '#2a5ada' },
  { id: 'uniswap', sym: 'UNI', name: 'Uniswap', icon: '🦄', color: '#ff007a' },
];

export const BALANCES: Record<string, number> = {
  ETH: 1.428,
  USDC: 2340,
  MATIC: 840,
  USDT: 500,
};

export interface PriceInfo {
  usd: number;
  chg: number;
}

export const FALLBACK_PRICES: Record<string, PriceInfo> = {
  ETH: { usd: 3420, chg: 2.1 },
  USDC: { usd: 1, chg: 0.01 },
  USDT: { usd: 1, chg: 0 },
  DAI: { usd: 1, chg: 0 },
  MATIC: { usd: 0.82, chg: -1.3 },
  BNB: { usd: 562, chg: 1.8 },
  SOL: { usd: 182, chg: 3.4 },
  BTC: { usd: 68200, chg: 0.9 },
  LINK: { usd: 14.2, chg: -0.7 },
  UNI: { usd: 7.8, chg: 1.1 },
};

export function fmtPrice(n?: number): string {
  if (n == null || isNaN(n) || n === 0) return '$—';
  if (n >= 1000) return '$' + n.toLocaleString(undefined, { maximumFractionDigits: 2 });
  if (n >= 1) return '$' + n.toFixed(2);
  return '$' + n.toFixed(4);
}

export function fmtChg(c?: number): string {
  if (c == null || isNaN(c)) return '—';
  const s = c >= 0 ? '+' : '';
  return s + c.toFixed(2) + '%';
}

export function getRate(prices: Record<string, PriceInfo>, from: string, to: string): number {
  const fp = prices[from]?.usd || 1;
  const tp = prices[to]?.usd || 1;
  return fp / tp;
}
