import React, { createContext, useContext, useState, useEffect } from 'react';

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
  connectWallet: () => Promise<void>;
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

  const connectWallet = async () => {
    setIsConnecting(true);
    try {
      // Check if Phantom wallet is installed
      const { solana } = window as any;
      if (!solana?.isPhantom) {
        alert('Please install Phantom wallet: https://phantom.app/');
        return;
      }

      // Connect to wallet
      const response = await solana.connect();
      const walletAddress = response.publicKey.toString();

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
      const signedMessage = await solana.signMessage(encodedMessage, 'utf8');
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