import { createContext, useContext, useState, useEffect } from 'react';

interface User {
  id: string;
  walletAddress: string;
  username: string;
  balanceUsd: number;
}

interface AuthContextType {
  user: User | null;
  accessToken: string | null;
  isConnecting: boolean;
  connectWallet: (walletName?: string) => Promise<void>;
  disconnectWallet: () => void;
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
      const windowAny = window as any;
      let walletAdapter: any;
      let walletAddress: string;

      // Detect and connect to different wallets
      if (walletName === 'phantom' || (!walletName && windowAny.solana?.isPhantom)) {
        if (!windowAny.solana?.isPhantom) {
          alert('Please install Phantom wallet: https://phantom.app/');
          return;
        }
        walletAdapter = windowAny.solana;
      } else if (walletName === 'solflare' || (!walletName && windowAny.solflare?.isSolflare)) {
        if (!windowAny.solflare) {
          alert('Please install Solflare wallet: https://solflare.com/');
          return;
        }
        walletAdapter = windowAny.solflare;
      } else if (walletName === 'backpack' || (!walletName && windowAny.backpack)) {
        if (!windowAny.backpack) {
          alert('Please install Backpack wallet: https://backpack.app/');
          return;
        }
        walletAdapter = windowAny.backpack;
      } else if (walletName === 'coinbase' || (!walletName && windowAny.coinbaseSolana)) {
        if (!windowAny.coinbaseSolana) {
          alert('Please install Coinbase Wallet: https://www.coinbase.com/wallet');
          return;
        }
        walletAdapter = windowAny.coinbaseSolana;
      } else {
        // Default: try any available wallet
        walletAdapter = windowAny.solana || windowAny.solflare || windowAny.backpack || windowAny.coinbaseSolana;
        if (!walletAdapter) {
          alert('Please install a Solana wallet (Phantom, Solflare, Backpack, or Coinbase Wallet)');
          return;
        }
      }

      // Connect to wallet
      const response = await walletAdapter.connect();
      walletAddress = response.publicKey.toString();

      // Step 1: Get nonce
      const nonceRes = await fetch(
        'https://avialhfeuczvcxmeoqqv.supabase.co/functions/v1/auth-nonce',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ walletChain: 'solana', walletAddress }),
        }
      );
      const { nonce, messageToSign } = await nonceRes.json();

      // Step 2: Sign message
      const encodedMessage = new TextEncoder().encode(messageToSign);
      const signedMessage = await walletAdapter.signMessage(encodedMessage, 'utf8');
      const signature = btoa(String.fromCharCode(...signedMessage.signature));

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

      const { accessToken: token, user: userData } = await verifyRes.json();

      // Save to state and localStorage
      setAccessToken(token);
      setUser(userData);
      localStorage.setItem('predictplus_token', token);
      localStorage.setItem('predictplus_user', JSON.stringify(userData));
    } catch (error) {
      console.error('Wallet connection failed:', error);
      alert('Failed to connect wallet. Please try again.');
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectWallet = () => {
    setUser(null);
    setAccessToken(null);
    localStorage.removeItem('predictplus_token');
    localStorage.removeItem('predictplus_user');
  };

  return (
    <AuthContext.Provider value={{ user, accessToken, isConnecting, connectWallet, disconnectWallet }}>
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