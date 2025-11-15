import { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'sonner';
import bs58 from 'bs58';

interface User {
  id: string;
  walletAddress: string;
  username: string;
  balanceUsd: number;
  avatarUrl?: string;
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
          toast.error('Phantom wallet not installed', {
            description: 'Please install Phantom wallet from phantom.app',
          });
          setIsConnecting(false);
          return;
        }
        walletAdapter = windowAny.solana;
      } else if (walletName === 'solflare' || (!walletName && windowAny.solflare?.isSolflare)) {
        if (!windowAny.solflare) {
          toast.error('Solflare wallet not installed', {
            description: 'Please install Solflare wallet from solflare.com',
          });
          setIsConnecting(false);
          return;
        }
        walletAdapter = windowAny.solflare;
      } else if (walletName === 'backpack' || (!walletName && windowAny.backpack)) {
        if (!windowAny.backpack) {
          toast.error('Backpack wallet not installed', {
            description: 'Please install Backpack wallet from backpack.app',
          });
          setIsConnecting(false);
          return;
        }
        walletAdapter = windowAny.backpack;
      } else if (walletName === 'coinbase' || (!walletName && windowAny.coinbaseSolana)) {
        if (!windowAny.coinbaseSolana) {
          toast.error('Coinbase Wallet not installed', {
            description: 'Please install Coinbase Wallet from coinbase.com/wallet',
          });
          setIsConnecting(false);
          return;
        }
        walletAdapter = windowAny.coinbaseSolana;
      } else {
        // Default: try any available wallet
        walletAdapter = windowAny.solana || windowAny.solflare || windowAny.backpack || windowAny.coinbaseSolana;
        if (!walletAdapter) {
          toast.error('No Solana wallet found', {
            description: 'Please install a Solana wallet extension',
          });
          setIsConnecting(false);
          return;
        }
      }

      toast.loading('Opening wallet...', { id: 'wallet-connect' });
      
      // Connect to wallet - this automatically opens the wallet app for approval
      const response = await walletAdapter.connect();
      
      // Different wallets return publicKey in different ways
      const publicKey = response?.publicKey || walletAdapter.publicKey;
      if (!publicKey) {
        throw new Error('Failed to get wallet public key');
      }
      
      walletAddress = publicKey.toString();
      toast.loading('Requesting signature...', { id: 'wallet-connect' });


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
        throw new Error(`Failed to get nonce: ${errorText}`);
      }
      
      const nonceData = await nonceRes.json();
      const { nonce, messageToSign } = nonceData;

      toast.loading('Waiting for signature...', { id: 'wallet-connect' });
      
      // Step 2: Sign message - this opens the wallet for signature
      const encodedMessage = new TextEncoder().encode(messageToSign);
      const signedMessage = await walletAdapter.signMessage(encodedMessage, 'utf8');
      
      // Convert signature to Base58 (Solana standard format)
      const signature = bs58.encode(signedMessage.signature);

      toast.loading('Verifying signature...', { id: 'wallet-connect' });
      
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
        throw new Error(`Failed to verify signature: ${errorText}`);
      }

      const verifyData = await verifyRes.json();
      const { accessToken: token, user: userData } = verifyData;

      // Save to state and localStorage
      setAccessToken(token);
      setUser(userData);
      localStorage.setItem('predictplus_token', token);
      localStorage.setItem('predictplus_user', JSON.stringify(userData));
      
      toast.success('Wallet connected successfully!', { id: 'wallet-connect' });
    } catch (error: any) {
      toast.dismiss('wallet-connect');
      const errorMessage = error?.message || 'Unknown error occurred';
      toast.error('Failed to connect wallet', {
        description: errorMessage,
        action: {
          label: 'Try again',
          onClick: () => connectWallet(walletName),
        },
      });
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