import { useState, useMemo } from 'react';
import { useWallet } from '@/lib/wallet-context';
import { TOKENS, getRate, type Token } from '@/lib/tokens';
import TokenModal from '@/components/TokenModal';

const ROUTES = ['Uniswap V3', 'Curve Finance', '1inch Aggregator', 'SushiSwap', 'Balancer V2'];

export default function SwapPage() {
  const { wallet, prices, showNotif } = useWallet();
  const [swapFrom, setSwapFrom] = useState<Token>(TOKENS[0]);
  const [swapTo, setSwapTo] = useState<Token>(TOKENS[1]);
  const [amount, setAmount] = useState('1');
  const [modalCtx, setModalCtx] = useState<'from' | 'to' | null>(null);

  const rate = useMemo(() => getRate(prices, swapFrom.sym, swapTo.sym), [prices, swapFrom, swapTo]);
  const amtNum = parseFloat(amount) || 0;
  const receiveAmt = (amtNum * rate).toFixed(swapTo.sym === 'USDC' ? 2 : 6);
  const usdFrom = (amtNum * (prices[swapFrom.sym]?.usd || 0)).toFixed(2);
  const usdTo = (parseFloat(receiveAmt) * (prices[swapTo.sym]?.usd || 0)).toFixed(2);
  const route = useMemo(() => ROUTES[Math.floor(Math.random() * ROUTES.length)], []);

  const handleSwap = () => { setSwapFrom(swapTo); setSwapTo(swapFrom); };

  const executeSwap = () => {
    if (!wallet) { showNotif('⚠️ Connect wallet first'); return; }
    if (!amtNum || amtNum <= 0) { showNotif('Enter a valid amount'); return; }
    showNotif(`⇄ Swapped ${amtNum} ${swapFrom.sym} → ${receiveAmt} ${swapTo.sym}`);
  };

  const handleTokenSelect = (token: Token) => {
    if (modalCtx === 'from') setSwapFrom(token);
    else setSwapTo(token);
    setModalCtx(null);
  };

  return (
    <div className="relative z-[1] animate-fade-up max-w-[480px] mx-auto py-6 md:py-10 px-4 md:px-5 pb-24 md:pb-[60px]">
      <div className="bg-card border border-border rounded-[18px] overflow-hidden">
        <div className="px-[22px] py-[18px] border-b border-border bg-muted flex items-center gap-2.5">
          <div className="w-[30px] h-[30px] bg-primary-dim border border-primary/25 rounded-lg flex items-center justify-center text-primary">⇄</div>
          <div className="font-display font-bold text-base tracking-[2px]">SWAP TOKENS</div>
        </div>

        <div className="p-[22px]">
          <AmtBlock label="You Pay" amount={amount} onAmountChange={setAmount} token={swapFrom} onTokenClick={() => setModalCtx('from')} usd={`≈ $${usdFrom}`} />

          <div className="text-center my-0.5">
            <button onClick={handleSwap} className="w-[34px] h-[34px] rounded-full bg-muted border border-foreground/10 inline-flex items-center justify-center text-primary cursor-pointer transition-all hover:bg-primary hover:text-primary-foreground hover:rotate-180 hover:shadow-[0_0_16px_hsl(var(--primary-glow))]">
              ⇅
            </button>
          </div>

          <AmtBlock label="You Receive" amount={receiveAmt} readonly token={swapTo} onTokenClick={() => setModalCtx('to')} usd={`≈ $${usdTo}`} />

          <div className="flex justify-between items-center py-2.5 border-b border-border mt-3">
            <span className="font-mono text-[10px]">Rate</span>
            <span className="font-mono text-[10px] text-primary">1 {swapFrom.sym} = {rate.toFixed(4)} {swapTo.sym}</span>
          </div>
          <div className="flex justify-between items-center py-2.5 border-b border-border">
            <span className="font-mono text-[10px]">Price Impact</span>
            <span className="font-mono text-[10px] text-muted-foreground">~0.05%</span>
          </div>
          <div className="flex justify-between items-center py-2.5 mb-3.5">
            <span className="font-mono text-[10px]">Route</span>
            <span className="font-mono text-[10px] text-muted-foreground">{route}</span>
          </div>

          <button onClick={executeSwap} className="w-full py-[15px] border-none rounded-xl bg-primary text-primary-foreground font-display font-bold text-base tracking-[2px] cursor-pointer transition-all uppercase hover:bg-primary-light hover:shadow-[0_0_28px_hsl(var(--primary-glow))] hover:-translate-y-px active:scale-[0.98]">
            ⇄ SWAP VIA 0x PROTOCOL
          </button>
          <p className="font-mono text-[10px] text-muted-foreground text-center mt-2.5 tracking-wider">
            Powered by <span className="text-primary cursor-pointer">0x Protocol API</span> — best price across DEXs
          </p>
        </div>
      </div>

      <TokenModal open={modalCtx !== null} prices={prices} onSelect={handleTokenSelect} onClose={() => setModalCtx(null)} />
    </div>
  );
}

function AmtBlock({ label, amount, onAmountChange, readonly, token, onTokenClick, usd }: {
  label: string; amount: string; onAmountChange?: (v: string) => void; readonly?: boolean;
  token: Token; onTokenClick: () => void; usd?: string;
}) {
  return (
    <div className="bg-muted border border-border rounded-xl px-4 py-3.5 mb-2">
      <div className="font-mono text-[9px] tracking-[2px] uppercase text-faint mb-2.5">{label}</div>
      <div className="flex items-center gap-2">
        <input value={amount} onChange={e => onAmountChange?.(e.target.value)} readOnly={readonly} type="number" placeholder="0.00"
          className="flex-1 bg-transparent border-none outline-none font-display font-black text-[2.2rem] text-foreground w-full placeholder:text-faint" />
        <div onClick={onTokenClick} className="flex items-center gap-1.5 bg-background border border-foreground/10 rounded-full px-3.5 py-[7px] cursor-pointer font-mono text-xs text-foreground transition-colors hover:border-primary whitespace-nowrap">
          <span>{token.icon}</span><span>{token.sym}</span> ▾
        </div>
      </div>
      {usd && <div className="font-mono text-[10px] text-muted-foreground mt-1.5">{usd}</div>}
    </div>
  );
}
