import React from "react";
import { useAuth } from "@/contexts/AuthContext";
import { getTradeQuote, executeTrade } from "@/lib/apiClient";
import { toast } from "sonner";
import { Market, Outcome } from "@/types/models";
import WalletSelectionModal from "@/components/WalletSelectionModal";

interface TradeTicketProps {
  market: Market;
  selectedOutcome?: Outcome | null;
}

export default function TradeTicket({ market, selectedOutcome }: TradeTicketProps){
  const { user, accessToken, connectWallet } = useAuth();
  const [amt,setAmt]=React.useState("");
  const [quote, setQuote] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(false);
  const [executing, setExecuting] = React.useState(false);
  const [walletModalOpen, setWalletModalOpen] = React.useState(false);
  
  // Use selected outcome or fallback to first outcome
  const activeOutcome = selectedOutcome || market.outcomes?.[0];

  // Get quote when amount changes
  React.useEffect(() => {
    if (!amt || parseFloat(amt) <= 0 || !activeOutcome) {
      setQuote(null);
      return;
    }
    
    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        const q = await getTradeQuote(market.id, activeOutcome.key, 'BUY', parseFloat(amt));
        setQuote(q);
      } catch (error) {
        console.error('Quote error:', error);
      } finally {
        setLoading(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [amt, activeOutcome, market.id]);

  const buy = async () => {
    if (!user || !accessToken) {
      return;
    }
    
    if (!activeOutcome) {
      toast.error('Please select an outcome');
      return;
    }

    if (!amt || parseFloat(amt) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    try {
      setExecuting(true);
      const result = await executeTrade(
        market.id,
        activeOutcome.key,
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

  const handleWalletSelect = async (walletName: string) => {
    setWalletModalOpen(false);
    await connectWallet(walletName);
  };

  return (
    <div className="card" style={{padding:20,display:"flex",flexDirection:"column",gap:16}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <h3 style={{margin:0,fontSize:"16px",fontWeight:600,color:"var(--pp-text)"}}>Trade</h3>
        {activeOutcome && (
          <span style={{
            fontSize:"13px",
            fontWeight:600,
            color: activeOutcome.color || "var(--pp-primary)",
            padding:"4px 8px",
            borderRadius:"6px",
            background: `${activeOutcome.color || "var(--pp-primary)"}20`
          }}>
            {activeOutcome.label}
          </span>
        )}
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:12}}>
        {activeOutcome && (
          <div style={{
            padding:"12px",
            borderRadius:"8px",
            background:"var(--pp-bg-secondary)",
            border:"1px solid var(--pp-border)"
          }}>
            <div style={{fontSize:"13px",fontWeight:500,color:"var(--pp-text-secondary)",marginBottom:4}}>
              Current Price
            </div>
            <div style={{fontSize:"24px",fontWeight:700,color:activeOutcome.color || "var(--pp-primary)"}}>
              {(activeOutcome.price * 100).toFixed(1)}¢
            </div>
          </div>
        )}
        <div style={{display:"flex",flexDirection:"column",gap:8}}>
          <label style={{fontSize:"13px",fontWeight:500,color:"var(--pp-text-secondary)"}}>Shares</label>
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
          onClick={() => setWalletModalOpen(true)} 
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
          disabled={executing || loading || !amt || !activeOutcome}
          style={{
            padding:"14px",
            background: executing || loading || !amt || !activeOutcome ? 'var(--pp-chip)' : activeOutcome.color || 'var(--pp-primary)',
            color:"#fff",
            fontWeight:600,
            fontSize:"14px",
            border:"none",
            borderRadius:"8px",
            cursor: executing || loading || !amt || !activeOutcome ? 'not-allowed' : 'pointer',
            transition:"all 0.2s"
          }}
        >
          {executing ? 'Executing...' : `Buy ${activeOutcome?.label || 'Shares'}`}
        </button>
      )}
      
      <WalletSelectionModal
        open={walletModalOpen}
        onOpenChange={setWalletModalOpen}
        onSelectWallet={handleWalletSelect}
        isConnecting={false}
      />
    </div>
  );
}