import React from "react";
import { useAuth } from "@/contexts/AuthContext";
import { getTradeQuote, executeTrade } from "@/lib/apiClient";
import { toast } from "sonner";

interface TradeTicketProps {
  marketId: string;
  currentPrice: number;
}

export default function TradeTicket({ marketId, currentPrice }: TradeTicketProps){
  const { user, accessToken, connectWallet } = useAuth();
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

  const buy = async () => {
    if (!user || !accessToken) {
      connectWallet();
      return;
    }

    if (!amt || parseFloat(amt) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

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
    <div className="card" style={{padding:16,display:"grid",gap:12}}>
      <div style={{display:"grid",gap:8}}>
        <label style={{fontSize:13,opacity:.8}}>Outcome</label>
        <div style={{display:"flex",gap:8}}>
          <button 
            onClick={()=>setSide("YES")} 
            className="card" 
            style={{
              flex:1,
              padding:"10px 0",
              background:side==="YES"?"var(--pp-positive)":"",
              color:side==="YES"?"#000":""
            }}
          >
            YES {(currentPrice * 100).toFixed(1)}¢
          </button>
          <button 
            onClick={()=>setSide("NO")} 
            className="card" 
            style={{
              flex:1,
              padding:"10px 0",
              background:side==="NO"?"var(--pp-negative)":"",
              color:side==="NO"?"#fff":""
            }}
          >
            NO {((1 - currentPrice) * 100).toFixed(1)}¢
          </button>
        </div>
      </div>
      <div style={{display:"grid",gap:8}}>
        <label style={{fontSize:13,opacity:.8}}>Shares</label>
        <input 
          type="number" 
          value={amt} 
          onChange={e=>setAmt(e.target.value)} 
          placeholder="0" 
          className="card" 
          style={{padding:12,background:"var(--pp-card)",border:"1px solid var(--pp-border)"}}
        />
      </div>
      {loading && <div style={{opacity:.75,fontSize:13}}>Loading quote...</div>}
      {quote && !loading && (
        <div style={{display:'flex', justifyContent:'space-between', fontSize:13, opacity:.85}}>
          <span>Est. cost:</span>
          <span style={{fontWeight:600}}>${quote.costUsd?.toFixed(2) || '0.00'}</span>
        </div>
      )}
      {user && (
        <div style={{fontSize:12,opacity:.6}}>Balance: ${Number(user.balanceUsd).toFixed(2)}</div>
      )}
      <button 
        onClick={buy} 
        disabled={executing || loading || !amt}
        className="card" 
        style={{
          padding:"8px 12px",
          background: executing || loading ? 'var(--pp-border)' : 'var(--pp-primary)',
          color:"#000",
          fontWeight:600,
          fontSize:"14px",
          cursor: executing || loading ? 'not-allowed' : 'pointer'
        }}
      >
        {executing ? 'Executing...' : user ? 'Place Order' : 'Connect Wallet'}
      </button>
    </div>
  );
}