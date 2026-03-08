export interface Token {
  id: string;
  sym: string;
  name: string;
  icon: string;
  color: string;
}

export const TOKENS: Token[] = [
  { id: 'bitcoin', sym: 'BTC', name: 'Bitcoin', icon: '₿', color: '#f7931a' },
  { id: 'ethereum', sym: 'ETH', name: 'Ethereum', icon: '◎', color: '#627eea' },
  { id: 'solana', sym: 'SOL', name: 'Solana', icon: '◐', color: '#9945ff' },
  { id: 'binancecoin', sym: 'BNB', name: 'BNB', icon: '◆', color: '#f3ba2f' },
  { id: 'ripple', sym: 'XRP', name: 'XRP', icon: '✕', color: '#00aae4' },
  { id: 'cardano', sym: 'ADA', name: 'Cardano', icon: '◈', color: '#0033ad' },
  { id: 'dogecoin', sym: 'DOGE', name: 'Dogecoin', icon: 'Ð', color: '#c2a633' },
  { id: 'avalanche-2', sym: 'AVAX', name: 'Avalanche', icon: '▲', color: '#e84142' },
  { id: 'polkadot', sym: 'DOT', name: 'Polkadot', icon: '●', color: '#e6007a' },
  { id: 'matic-network', sym: 'MATIC', name: 'Polygon', icon: '◆', color: '#8247e5' },
  { id: 'chainlink', sym: 'LINK', name: 'Chainlink', icon: '⬡', color: '#2a5ada' },
  { id: 'uniswap', sym: 'UNI', name: 'Uniswap', icon: '🦄', color: '#ff007a' },
  { id: 'litecoin', sym: 'LTC', name: 'Litecoin', icon: 'Ł', color: '#bfbbbb' },
  { id: 'cosmos', sym: 'ATOM', name: 'Cosmos', icon: '⚛', color: '#2e3148' },
  { id: 'stellar', sym: 'XLM', name: 'Stellar', icon: '✦', color: '#14b6e7' },
  { id: 'tron', sym: 'TRX', name: 'TRON', icon: '◬', color: '#ef0027' },
  { id: 'near', sym: 'NEAR', name: 'NEAR Protocol', icon: '◉', color: '#00c08b' },
  { id: 'aptos', sym: 'APT', name: 'Aptos', icon: '◎', color: '#4dcab2' },
  { id: 'arbitrum', sym: 'ARB', name: 'Arbitrum', icon: '◇', color: '#28a0f0' },
  { id: 'optimism', sym: 'OP', name: 'Optimism', icon: '◉', color: '#ff0420' },
  { id: 'usd-coin', sym: 'USDC', name: 'USD Coin', icon: '◈', color: '#2775ca' },
  { id: 'tether', sym: 'USDT', name: 'Tether', icon: '◇', color: '#26a17b' },
  { id: 'dai', sym: 'DAI', name: 'Dai', icon: '◉', color: '#f5ac37' },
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
  BTC: { usd: 68200, chg: 0.9 },
  ETH: { usd: 3420, chg: 2.1 },
  SOL: { usd: 182, chg: 3.4 },
  BNB: { usd: 562, chg: 1.8 },
  XRP: { usd: 0.62, chg: 1.5 },
  ADA: { usd: 0.45, chg: -0.8 },
  DOGE: { usd: 0.16, chg: 4.2 },
  AVAX: { usd: 36, chg: 2.7 },
  DOT: { usd: 7.2, chg: -1.1 },
  MATIC: { usd: 0.82, chg: -1.3 },
  LINK: { usd: 14.2, chg: -0.7 },
  UNI: { usd: 7.8, chg: 1.1 },
  LTC: { usd: 72, chg: 0.5 },
  ATOM: { usd: 9.1, chg: 1.9 },
  XLM: { usd: 0.12, chg: 0.3 },
  TRX: { usd: 0.11, chg: 0.6 },
  NEAR: { usd: 5.4, chg: 3.1 },
  APT: { usd: 8.9, chg: -2.0 },
  ARB: { usd: 1.1, chg: 1.4 },
  OP: { usd: 2.3, chg: 2.8 },
  USDC: { usd: 1, chg: 0.01 },
  USDT: { usd: 1, chg: 0 },
  DAI: { usd: 1, chg: 0 },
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
