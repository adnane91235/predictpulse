import React from "react";
import { useAuth } from "@/contexts/AuthContext";
import { getTradeQuote, executeTrade } from "@/lib/apiClient";
import { toast } from "sonner";

interface TradeTicketProps {
  marketId: string;
  currentPrice: number;
  marketTitle?: string;
}

export default function TradeTicket({ marketId, currentPrice, marketTitle = 'Market' }: TradeTicketProps){
  const { user, accessToken, connectWallet, startDemoMode } = useAuth();
  const [side,setSide]=React.useState<"YES"|"NO">("YES");
  const [amt,setAmt]=React.useState("");
  const [quote, setQuote] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(false);
  const [executing, setExecuting] = React.useState(false);

  // Get quote when amount changes
  React.useEffect(() => {
    if (!amt || parseFloat(amt) <= 0) {
      setQuote(null);
      return;
    }
    
    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        const q = await getTradeQuote(marketId, `BUY_${side}` as any, parseFloat(amt));
        setQuote(q);
      } catch (error) {
        console.error('Quote error:', error);
      } finally {
        setLoading(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [amt, side, marketId]);

  const executeDemoTrade = () => {
    if (!user || !quote) return;
    
    const costUsd = quote.costUsd || parseFloat(amt);
    const shares = parseFloat(amt);
    const price = costUsd / shares;
    const newBalance = user.balanceUsd - costUsd;
    
    if (newBalance < 0) {
      toast.error('Insufficient balance');
      return;
    }
    
    // Update user balance
    const updatedUser = { ...user, balanceUsd: newBalance };
    localStorage.setItem('predictplus_user', JSON.stringify(updatedUser));
    
    // Save demo trade history
    const demoTrades = JSON.parse(localStorage.getItem('predictplus_demo_trades') || '[]');
    demoTrades.push({
      id: `demo-${Date.now()}-${Math.random()}`,
      marketId,
      marketTitle,
      side: side.toLowerCase(),
      shares,
      price,
      costUsd,
      createdAt: new Date().toISOString(),
    });
    localStorage.setItem('predictplus_demo_trades', JSON.stringify(demoTrades));
    
    // Store position in localStorage
    const positions = JSON.parse(localStorage.getItem('predictplus_demo_positions') || '[]');
    const existingPos = positions.find((p: any) => p.marketId === marketId);
    
    if (existingPos) {
      if (side === 'YES') {
        existingPos.yesShares += shares;
      } else {
        existingPos.noShares += shares;
      }
      existingPos.marketTitle = marketTitle; // Update title
    } else {
      positions.push({
        marketId,
        marketTitle,
        yesShares: side === 'YES' ? shares : 0,
        noShares: side === 'NO' ? shares : 0,
      });
    }
    
    localStorage.setItem('predictplus_demo_positions', JSON.stringify(positions));
    
    toast.success(`Demo trade executed! New balance: $${newBalance.toFixed(2)}`);
    setAmt('');
    setQuote(null);
    
    // Update user in context
    window.location.reload();
  };

  const buy = async () => {
    if (!user || !accessToken) {
      return;
    }

    if (!amt || parseFloat(amt) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    // Demo mode execution
    if (user.isDemoMode) {
      executeDemoTrade();
      return;
    }

    // Real trade execution
    try {
      setExecuting(true);
      const result = await executeTrade(
        marketId,
        `BUY_${side}` as any,
        parseFloat(amt),
        user.id,
        accessToken
      );
      
      toast.success(`Trade executed! New balance: $${result.newBalanceUsd.toFixed(2)}`);
      setAmt('');
      setQuote(null);
      
      // Update user balance in local storage
      const updatedUser = { ...user, balanceUsd: result.newBalanceUsd };
      localStorage.setItem('predictplus_user', JSON.stringify(updatedUser));
      window.location.reload(); // Refresh to update balance
    } catch (error: any) {
      toast.error(error.message || 'Trade failed');
    } finally {
      setExecuting(false);
    }
  };

  return (
    <div className="card" style={{padding:20,display:"flex",flexDirection:"column",gap:16}}>
      <div style={{display:"flex",flexDirection:"column",gap:12}}>
        <label style={{fontSize:13,fontWeight:500,color:"var(--pp-text)"}}>Outcome</label>
        <div style={{display:"flex",gap:8}}>
          <button 
            onClick={()=>setSide("YES")} 
            style={{
              flex:1,
              padding:"12px",
              background:side==="YES"?"var(--pp-positive)":"var(--pp-surface)",
              color:side==="YES"?"#fff":"var(--pp-text)",
              border:side==="YES"?"none":"1px solid var(--pp-line)",
              borderRadius:"6px",
              fontWeight:600,
              fontSize:"14px",
              cursor:"pointer",
              transition:"all 0.2s"
            }}
          >
            Yes {(currentPrice * 100).toFixed(1)}¢
          </button>
          <button 
            onClick={()=>setSide("NO")} 
            style={{
              flex:1,
              padding:"12px",
              background:side==="NO"?"var(--pp-negative)":"var(--pp-surface)",
              color:side==="NO"?"#fff":"var(--pp-text)",
              border:side==="NO"?"none":"1px solid var(--pp-line)",
              borderRadius:"6px",
              fontWeight:600,
              fontSize:"14px",
              cursor:"pointer",
              transition:"all 0.2s"
            }}
          >
            No {((1 - currentPrice) * 100).toFixed(1)}¢
          </button>
        </div>
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:12}}>
        <label style={{fontSize:13,fontWeight:500,color:"var(--pp-text)"}}>Amount</label>
        <input 
          type="number" 
          value={amt} 
          onChange={e=>setAmt(e.target.value)} 
          placeholder="0" 
          style={{
            padding:"12px",
            background:"var(--pp-surface)",
            border:"1px solid var(--pp-line)",
            borderRadius:"6px",
            fontSize:"14px",
            color:"var(--pp-text)"
          }}
        />
      </div>
      {loading && <div style={{fontSize:13,color:"var(--pp-text-secondary)"}}>Getting quote...</div>}
      {quote && !loading && (
        <div style={{display:'flex', justifyContent:'space-between', fontSize:13, color:"var(--pp-text-secondary)",padding:"12px",background:"var(--pp-surface-elevated)",borderRadius:"6px"}}>
          <span>Est. cost</span>
          <span style={{fontWeight:600,color:"var(--pp-text)"}}>${quote.costUsd?.toFixed(2) || '0.00'}</span>
        </div>
      )}
      {user && (
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
          <div style={{fontSize:12,color:"var(--pp-text-secondary)"}}>Balance: ${Number(user.balanceUsd).toFixed(2)}</div>
          {user.isDemoMode && (
            <div style={{fontSize:11,color:"var(--pp-primary)",fontWeight:600,background:"var(--pp-chip)",padding:"4px 8px",borderRadius:"4px"}}>DEMO</div>
          )}
        </div>
      )}
      {!user && (
        <div style={{display:'flex',flexDirection:'column',gap:8}}>
          <button 
            onClick={() => connectWallet()} 
            style={{
              padding:"14px",
              background:'linear-gradient(135deg, var(--pp-primary) 0%, #5B8CFF 100%)',
              color:"#fff",
              fontWeight:600,
              fontSize:"14px",
              border:"none",
              borderRadius:"8px",
              cursor:'pointer',
              transition:"all 0.2s"
            }}
          >
            Connect Wallet
          </button>
          <button 
            onClick={startDemoMode} 
            style={{
              padding:"14px",
              background:'var(--pp-surface-elevated)',
              color:"var(--pp-text)",
              fontWeight:600,
              fontSize:"14px",
              border:"1px solid var(--pp-line)",
              borderRadius:"8px",
              cursor:'pointer',
              transition:"all 0.2s"
            }}
          >
            Try Demo Mode
          </button>
        </div>
      )}
      {user && (
        <button 
          onClick={buy} 
          disabled={executing || loading || !amt}
          style={{
            padding:"14px",
            background: executing || loading || !amt ? 'var(--pp-chip)' : side==="YES" ? 'var(--pp-positive)' : 'var(--pp-negative)',
            color:"#fff",
            fontWeight:600,
            fontSize:"14px",
            border:"none",
            borderRadius:"8px",
            cursor: executing || loading || !amt ? 'not-allowed' : 'pointer',
            transition:"all 0.2s"
          }}
        >
          {executing ? 'Executing...' : user.isDemoMode ? 'Place Demo Trade' : 'Place Trade'}
        </button>
      )}
    </div>
  );
}