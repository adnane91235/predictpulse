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
  const { user, accessToken, connectWallet } = useAuth();
  const [selectedOutcome, setSelectedOutcome] = React.useState<string>("YES");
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
        const q = await getTradeQuote(marketId, selectedOutcome, 'BUY', parseFloat(amt));
        setQuote(q);
      } catch (error) {
        console.error('Quote error:', error);
      } finally {
        setLoading(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [amt, selectedOutcome, marketId]);

  const buy = async () => {
    if (!user || !accessToken) {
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
        selectedOutcome,
        'BUY',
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
            onClick={()=>setSelectedOutcome("YES")} 
            style={{
              flex:1,
              padding:"12px",
              background:selectedOutcome==="YES"?"var(--pp-positive)":"var(--pp-surface)",
              color:selectedOutcome==="YES"?"#fff":"var(--pp-text)",
              border:selectedOutcome==="YES"?"none":"1px solid var(--pp-line)",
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
            onClick={()=>setSelectedOutcome("NO")} 
            style={{
              flex:1,
              padding:"12px",
              background:selectedOutcome==="NO"?"var(--pp-negative)":"var(--pp-surface)",
              color:selectedOutcome==="NO"?"#fff":"var(--pp-text)",
              border:selectedOutcome==="NO"?"none":"1px solid var(--pp-line)",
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
        <div style={{fontSize:12,color:"var(--pp-text-secondary)"}}>Balance: ${Number(user.balanceUsd).toFixed(2)}</div>
      )}
      {!user && (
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
      )}
      {user && (
        <button 
          onClick={buy} 
          disabled={executing || loading || !amt}
          style={{
            padding:"14px",
            background: executing || loading || !amt ? 'var(--pp-chip)' : selectedOutcome==="YES" ? 'var(--pp-positive)' : 'var(--pp-negative)',
            color:"#fff",
            fontWeight:600,
            fontSize:"14px",
            border:"none",
            borderRadius:"8px",
            cursor: executing || loading || !amt ? 'not-allowed' : 'pointer',
            transition:"all 0.2s"
          }}
        >
          {executing ? 'Executing...' : 'Place Trade'}
        </button>
      )}
    </div>
  );
}