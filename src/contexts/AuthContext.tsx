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
        const errorData = await nonceRes.json().catch(() => ({ error: 'Unknown error' }));
        const errorMsg = errorData.message || errorData.error || 'Could not generate authentication nonce';
        throw new Error(errorMsg);
      }
      
      const nonceData = await nonceRes.json();
      const { nonce, messageToSign } = nonceData;

      toast.loading('Waiting for signature...', { id: 'wallet-connect' });
      
      // Step 2: Sign message - this opens the wallet for signature
      const encodedMessage = new TextEncoder().encode(messageToSign);
      let signedMessage;
      try {
        signedMessage = await walletAdapter.signMessage(encodedMessage, 'utf8');
      } catch (signError: any) {
        throw new Error('Signature request was rejected. Please approve the signature in your wallet to continue.');
      }
      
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
        const errorData = await verifyRes.json().catch(() => ({ error: 'Unknown error' }));
        const errorType = errorData.errorType;
        const errorMsg = errorData.message || errorData.error || 'Verification failed';
        
        // Throw specific error based on type
        if (errorType === 'NONCE_EXPIRED') {
          throw new Error('Your authentication session expired. Please try connecting again.');
        } else if (errorType === 'INVALID_SIGNATURE') {
          throw new Error('Signature verification failed. Make sure you signed the correct message in your wallet.');
        } else if (errorType === 'SIGNATURE_ERROR') {
          throw new Error('Could not verify your signature. Please ensure your wallet is properly configured.');
        } else if (errorType === 'USER_CREATE_ERROR') {
          throw new Error('Failed to create your account. Please try again or contact support.');
        } else {
          throw new Error(errorMsg);
        }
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
      console.error('Wallet connection error:', error);
      toast.dismiss('wallet-connect');
      
      // Build raw error for copying
      const rawError = JSON.stringify({
        message: error?.message,
        stack: error?.stack,
        error: error?.error,
        full: error
      }, null, 2);
      
      // Parse and show specific error messages
      let errorTitle = 'Connection Failed';
      let errorMessage = error?.message || 'An unknown error occurred';
      const isSignatureError = errorMessage.includes('signature') || errorMessage.includes('verify');
      
      // Categorize errors for better user feedback
      if (errorMessage.includes('rejected') || errorMessage.includes('denied') || errorMessage.includes('cancelled')) {
        errorTitle = 'Signature Rejected';
        errorMessage = 'You rejected the signature request. Please approve it in your wallet to connect.';
      } else if (errorMessage.includes('expired') || errorMessage.includes('nonce')) {
        errorTitle = 'Session Expired';
      } else if (isSignatureError) {
        errorTitle = 'Signature Verification Failed';
      } else if (errorMessage.includes('network') || errorMessage.includes('fetch')) {
        errorTitle = 'Network Error';
        errorMessage = 'Could not connect to the server. Please check your internet connection.';
      }
      
      toast.error(errorTitle, {
        description: errorMessage,
        duration: 10000,
        action: isSignatureError ? {
          label: 'Retry',
          onClick: () => connectWallet(walletName),
        } : undefined,
        cancel: {
          label: 'Copy Raw Error',
          onClick: () => {
            navigator.clipboard.writeText(rawError);
            toast.success('Error details copied to clipboard');
          },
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