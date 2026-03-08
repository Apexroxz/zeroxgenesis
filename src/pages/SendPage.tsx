import { useState, useMemo } from 'react';
import { useWallet } from '@/lib/wallet-context';
import { TOKENS, getRate, type Token } from '@/lib/tokens';
import TokenModal from '@/components/TokenModal';

const CHAINS = ['Ethereum', 'Polygon', 'BNB Chain', 'Arbitrum'];

export default function SendPage() {
  const { wallet, prices, addTx, showNotif } = useWallet();
  const [sendFrom, setSendFrom] = useState<Token>(TOKENS[0]);
  const [sendTo, setSendTo] = useState<Token>(TOKENS[1]);
  const [amount, setAmount] = useState('0.1');
  const [recipient, setRecipient] = useState('');
  const [activeChain, setActiveChain] = useState('Ethereum');
  const [modalCtx, setModalCtx] = useState<'from' | 'to' | null>(null);

  const rate = useMemo(() => getRate(prices, sendFrom.sym, sendTo.sym), [prices, sendFrom, sendTo]);
  const amtNum = parseFloat(amount) || 0;
  const receiveAmt = (amtNum * rate).toFixed(sendTo.sym === 'USDC' || sendTo.sym === 'USDT' ? 2 : 6);
  const usdVal = (amtNum * (prices[sendFrom.sym]?.usd || 0)).toFixed(2);

  const handleSwap = () => { setSendFrom(sendTo); setSendTo(sendFrom); };

  const handleSend = () => {
    if (!wallet) { showNotif('⚠️ Connect wallet first'); return; }
    if (!amtNum || amtNum <= 0) { showNotif('Enter a valid amount'); return; }
    if (!recipient) { showNotif('Enter recipient address'); return; }
    const shortAddr = recipient.length > 10 ? recipient.slice(0, 6) + '...' + recipient.slice(-4) : recipient;
    const hash = '0x' + Array.from({ length: 8 }, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('');
    addTx({ dir: 'out', addr: shortAddr, amt: `-${amtNum} ${sendFrom.sym}`, time: 'Just now', hash });
    showNotif(`⚡ ${amtNum} ${sendFrom.sym} sent to ${shortAddr}`);
  };

  const handleTokenSelect = (token: Token) => {
    if (modalCtx === 'from') setSendFrom(token);
    else setSendTo(token);
    setModalCtx(null);
  };

  return (
    <div className="relative z-[1] animate-fade-up max-w-[480px] mx-auto py-10 px-5 pb-[60px]">
      <div className="bg-card border border-border rounded-[18px] overflow-hidden">
        <div className="px-[22px] py-[18px] border-b border-border bg-muted flex items-center gap-2.5">
          <div className="w-[30px] h-[30px] bg-primary-dim border border-primary/25 rounded-lg flex items-center justify-center text-primary">↗</div>
          <div className="font-display font-bold text-base tracking-[2px]">SEND CRYPTO</div>
        </div>

        <div className="p-[22px]">
          {/* Chain tabs */}
          <div className="flex gap-1.5 mb-[18px] flex-wrap">
            {CHAINS.map(c => (
              <button
                key={c}
                onClick={() => setActiveChain(c)}
                className={`font-mono text-[10px] tracking-wider px-3 py-1.5 rounded-md border transition-all ${
                  activeChain === c
                    ? 'border-primary text-primary bg-primary-dim'
                    : 'border-border text-muted-foreground hover:border-foreground/20 hover:text-foreground bg-transparent'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {/* Amount From */}
          <AmountBlock
            label="You Send"
            amount={amount}
            onAmountChange={setAmount}
            token={sendFrom}
            onTokenClick={() => setModalCtx('from')}
            usd={`≈ $${usdVal}`}
          />

          {/* Swap circle */}
          <div className="text-center my-0.5">
            <button
              onClick={handleSwap}
              className="w-[34px] h-[34px] rounded-full bg-muted border border-foreground/10 inline-flex items-center justify-center text-primary cursor-pointer transition-all hover:bg-primary hover:text-primary-foreground hover:rotate-180 hover:shadow-[0_0_16px_hsl(var(--primary-glow))]"
            >
              ⇅
            </button>
          </div>

          {/* Amount To */}
          <AmountBlock
            label="They Receive"
            amount={receiveAmt}
            readonly
            token={sendTo}
            onTokenClick={() => setModalCtx('to')}
          />

          {/* Rate info */}
          <div className="flex justify-between items-center py-2.5 border-b border-border mt-3">
            <span className="font-mono text-[10px]">Rate</span>
            <span className="font-mono text-[10px] text-primary">1 {sendFrom.sym} = {rate.toFixed(4)} {sendTo.sym}</span>
          </div>
          <div className="flex justify-between items-center py-2.5 mb-3.5">
            <span className="font-mono text-[10px]">Est. Gas</span>
            <span className="font-mono text-[10px] text-muted-foreground">{sendFrom.sym === 'ETH' ? '~$1.20 (0.00035 ETH)' : '~$0.01 (Polygon)'}</span>
          </div>

          {/* Recipient */}
          <input
            value={recipient}
            onChange={e => setRecipient(e.target.value)}
            className="w-full bg-muted border border-border rounded-[10px] px-3.5 py-3 font-mono text-xs text-foreground outline-none transition-colors focus:border-primary mb-3 placeholder:text-faint"
            placeholder="Recipient address (0x...) or ENS (.eth)"
          />

          <button onClick={handleSend} className="w-full py-[15px] border-none rounded-xl bg-primary text-primary-foreground font-display font-bold text-base tracking-[2px] cursor-pointer transition-all uppercase hover:bg-primary-light hover:shadow-[0_0_28px_hsl(var(--primary-glow))] hover:-translate-y-px disabled:opacity-30 disabled:cursor-not-allowed">
            ⚡ SEND TRANSACTION
          </button>
        </div>
      </div>

      <TokenModal open={modalCtx !== null} prices={prices} onSelect={handleTokenSelect} onClose={() => setModalCtx(null)} />
    </div>
  );
}

function AmountBlock({ label, amount, onAmountChange, readonly, token, onTokenClick, usd }: {
  label: string;
  amount: string;
  onAmountChange?: (v: string) => void;
  readonly?: boolean;
  token: Token;
  onTokenClick: () => void;
  usd?: string;
}) {
  return (
    <div className="bg-muted border border-border rounded-xl px-4 py-3.5 mb-2">
      <div className="font-mono text-[9px] tracking-[2px] uppercase text-faint mb-2.5">{label}</div>
      <div className="flex items-center gap-2">
        <input
          value={amount}
          onChange={e => onAmountChange?.(e.target.value)}
          readOnly={readonly}
          type="number"
          placeholder="0.00"
          className="flex-1 bg-transparent border-none outline-none font-display font-black text-[2.2rem] text-foreground w-full placeholder:text-faint"
        />
        <div
          onClick={onTokenClick}
          className="flex items-center gap-1.5 bg-background border border-foreground/10 rounded-full px-3.5 py-[7px] cursor-pointer font-mono text-xs text-foreground transition-colors hover:border-primary whitespace-nowrap"
        >
          <span>{token.icon}</span>
          <span>{token.sym}</span> ▾
        </div>
      </div>
      {usd && <div className="font-mono text-[10px] text-muted-foreground mt-1.5">{usd}</div>}
    </div>
  );
}
