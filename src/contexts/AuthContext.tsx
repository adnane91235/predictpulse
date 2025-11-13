import { createContext, useContext, useState, useEffect } from 'react';

interface User {
  id: string;
  walletAddress: string;
  username: string;
  balanceUsd: number;
  isDemoMode?: boolean;
}

interface AuthContextType {
  user: User | null;
  accessToken: string | null;
  isConnecting: boolean;
  connectWallet: (walletName?: string) => Promise<void>;
  disconnectWallet: () => void;
  startDemoMode: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);

  useEffect(() => {
    // Load from localStorage on mount
    const storedToken = localStorage.getItem('predictplus_token');
    const storedUser = localStorage.getItem('predictplus_user');
    if (storedToken && storedUser) {
      setAccessToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const connectWallet = async (walletName?: string) => {
    setIsConnecting(true);
    try {
      console.log('Starting wallet connection...', walletName);
      const windowAny = window as any;
      let walletAdapter: any;
      let walletAddress: string;

      // Detect and connect to different wallets
      if (walletName === 'phantom' || (!walletName && windowAny.solana?.isPhantom)) {
        if (!windowAny.solana?.isPhantom) {
          console.error('Phantom wallet not found');
          alert('Please install Phantom wallet: https://phantom.app/');
          setIsConnecting(false);
          return;
        }
        walletAdapter = windowAny.solana;
      } else if (walletName === 'solflare' || (!walletName && windowAny.solflare?.isSolflare)) {
        if (!windowAny.solflare) {
          console.error('Solflare wallet not found');
          alert('Please install Solflare wallet: https://solflare.com/');
          setIsConnecting(false);
          return;
        }
        walletAdapter = windowAny.solflare;
      } else if (walletName === 'backpack' || (!walletName && windowAny.backpack)) {
        if (!windowAny.backpack) {
          console.error('Backpack wallet not found');
          alert('Please install Backpack wallet: https://backpack.app/');
          setIsConnecting(false);
          return;
        }
        walletAdapter = windowAny.backpack;
      } else if (walletName === 'coinbase' || (!walletName && windowAny.coinbaseSolana)) {
        if (!windowAny.coinbaseSolana) {
          console.error('Coinbase wallet not found');
          alert('Please install Coinbase Wallet: https://www.coinbase.com/wallet');
          setIsConnecting(false);
          return;
        }
        walletAdapter = windowAny.coinbaseSolana;
      } else {
        // Default: try any available wallet
        walletAdapter = windowAny.solana || windowAny.solflare || windowAny.backpack || windowAny.coinbaseSolana;
        if (!walletAdapter) {
          console.error('No Solana wallet found');
          alert('Please install a Solana wallet (Phantom, Solflare, Backpack, or Coinbase Wallet)');
          setIsConnecting(false);
          return;
        }
      }

      console.log('Connecting to wallet adapter...');
      // Connect to wallet
      const response = await walletAdapter.connect();
      walletAddress = response.publicKey.toString();
      console.log('Wallet connected:', walletAddress);

      console.log('Requesting nonce...');
      // Step 1: Get nonce
      const nonceRes = await fetch(
        'https://avialhfeuczvcxmeoqqv.supabase.co/functions/v1/auth-nonce',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ walletChain: 'solana', walletAddress }),
        }
      );
      
      if (!nonceRes.ok) {
        const errorText = await nonceRes.text();
        console.error('Nonce request failed:', errorText);
        throw new Error(`Failed to get nonce: ${errorText}`);
      }
      
      const nonceData = await nonceRes.json();
      console.log('Nonce received:', nonceData.nonce);
      const { nonce, messageToSign } = nonceData;

      console.log('Requesting signature...');
      // Step 2: Sign message
      const encodedMessage = new TextEncoder().encode(messageToSign);
      const signedMessage = await walletAdapter.signMessage(encodedMessage, 'utf8');
      const signature = btoa(String.fromCharCode(...signedMessage.signature));
      console.log('Message signed');

      console.log('Verifying signature...');
      // Step 3: Verify signature
      const verifyRes = await fetch(
        'https://avialhfeuczvcxmeoqqv.supabase.co/functions/v1/auth-verify',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            walletChain: 'solana',
            walletAddress,
            signature,
            message: messageToSign,
          }),
        }
      );

      if (!verifyRes.ok) {
        const errorText = await verifyRes.text();
        console.error('Verification failed:', errorText);
        throw new Error(`Failed to verify signature: ${errorText}`);
      }

      const verifyData = await verifyRes.json();
      console.log('Signature verified');
      const { accessToken: token, user: userData } = verifyData;

      // Save to state and localStorage
      setAccessToken(token);
      setUser(userData);
      localStorage.setItem('predictplus_token', token);
      localStorage.setItem('predictplus_user', JSON.stringify(userData));
      console.log('Authentication complete');
    } catch (error: any) {
      console.error('Wallet connection failed:', error);
      const errorMessage = error?.message || 'Unknown error occurred';
      alert(`Failed to connect wallet: ${errorMessage}`);
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectWallet = () => {
    setUser(null);
    setAccessToken(null);
    localStorage.removeItem('predictplus_token');
    localStorage.removeItem('predictplus_user');
    localStorage.removeItem('predictplus_demo_positions');
  };

  const startDemoMode = () => {
    const demoUser: User = {
      id: 'demo-user-' + Date.now(),
      walletAddress: 'DEMO-' + Math.random().toString(36).substring(2, 10).toUpperCase(),
      username: 'Demo Trader',
      balanceUsd: 1000,
      isDemoMode: true,
    };
    
    setUser(demoUser);
    setAccessToken('demo-token');
    localStorage.setItem('predictplus_user', JSON.stringify(demoUser));
    localStorage.setItem('predictplus_token', 'demo-token');
    localStorage.setItem('predictplus_demo_positions', JSON.stringify([]));
  };

  return (
    <AuthContext.Provider value={{ user, accessToken, isConnecting, connectWallet, disconnectWallet, startDemoMode }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}