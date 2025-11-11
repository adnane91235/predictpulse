import React, { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Wallet } from "lucide-react";

const wallets = [
  { 
    name: 'Phantom', 
    key: 'phantom',
    icon: '👻',
    downloadUrl: 'https://phantom.app/',
    checkInstalled: () => (window as any).solana?.isPhantom
  },
  { 
    name: 'Solflare', 
    key: 'solflare',
    icon: '🌞',
    downloadUrl: 'https://solflare.com/',
    checkInstalled: () => (window as any).solflare
  },
  { 
    name: 'Backpack', 
    key: 'backpack',
    icon: '🎒',
    downloadUrl: 'https://backpack.app/',
    checkInstalled: () => (window as any).backpack
  },
  { 
    name: 'Coinbase', 
    key: 'coinbase',
    icon: '🔵',
    downloadUrl: 'https://www.coinbase.com/wallet',
    checkInstalled: () => (window as any).coinbaseSolana
  }
];

export default function WalletConnect() {
  const { user, isConnecting, connectWallet } = useAuth();
  const [installedWallets, setInstalledWallets] = useState<string[]>([]);

  useEffect(() => {
    // Check which wallets are installed
    const installed = wallets
      .filter(wallet => wallet.checkInstalled())
      .map(wallet => wallet.key);
    setInstalledWallets(installed);
  }, []);

  if (user) return null;

  return (
    <div className="container section" style={{ maxWidth: 600, margin: '0 auto' }}>
      <Card className="p-8">
        <div style={{ marginBottom: 24, textAlign: 'center' }}>
          <Wallet className="mx-auto h-16 w-16 opacity-50" />
        </div>
        <h2 style={{ margin: '0 0 12px 0', textAlign: 'center' }}>Connect Your Wallet</h2>
        <p style={{ opacity: 0.8, marginBottom: 32, textAlign: 'center' }}>
          Connect your Solana wallet to start trading on prediction markets
        </p>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {wallets.map(wallet => {
            const isInstalled = installedWallets.includes(wallet.key);
            return (
              <Button
                key={wallet.key}
                onClick={() => isInstalled ? connectWallet(wallet.key) : window.open(wallet.downloadUrl, '_blank')}
                disabled={isConnecting}
                variant={isInstalled ? 'default' : 'outline'}
                size="lg"
                style={{
                  justifyContent: 'flex-start',
                  fontSize: '15px',
                  height: '56px',
                  background: isInstalled ? 'var(--pp-primary)' : 'transparent',
                  color: isInstalled ? '#fff' : 'var(--pp-text)',
                  borderColor: 'var(--pp-line)'
                }}
              >
                <span style={{ fontSize: '24px', marginRight: '12px' }}>{wallet.icon}</span>
                <span style={{ flex: 1, textAlign: 'left' }}>
                  {isInstalled ? wallet.name : `Install ${wallet.name}`}
                </span>
                {isInstalled && isConnecting && (
                  <span style={{ fontSize: '13px', opacity: 0.8 }}>Connecting...</span>
                )}
              </Button>
            );
          })}
        </div>

        <div style={{ marginTop: 24, padding: 16, background: 'var(--pp-chip)', borderRadius: '8px', fontSize: 13, lineHeight: 1.6 }}>
          <p style={{ margin: 0, color: 'var(--pp-text-secondary)' }}>
            Don't have a wallet? Click any option above to install. We recommend Phantom for beginners.
          </p>
        </div>
      </Card>
    </div>
  );
}