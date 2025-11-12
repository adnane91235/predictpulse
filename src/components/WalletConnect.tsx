import React, { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Wallet, Loader2 } from "lucide-react";
import phantomLogo from "@/assets/wallet-phantom.png";
import solflareLogo from "@/assets/wallet-solflare.png";
import backpackLogo from "@/assets/wallet-backpack.png";
import coinbaseLogo from "@/assets/wallet-coinbase.png";

const wallets = [
  { 
    name: 'Phantom', 
    key: 'phantom',
    logo: phantomLogo,
    downloadUrl: 'https://phantom.app/',
    checkInstalled: () => (window as any).solana?.isPhantom
  },
  { 
    name: 'Solflare', 
    key: 'solflare',
    logo: solflareLogo,
    downloadUrl: 'https://solflare.com/',
    checkInstalled: () => (window as any).solflare
  },
  { 
    name: 'Backpack', 
    key: 'backpack',
    logo: backpackLogo,
    downloadUrl: 'https://backpack.app/',
    checkInstalled: () => (window as any).backpack
  },
  { 
    name: 'Coinbase', 
    key: 'coinbase',
    logo: coinbaseLogo,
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
                <img 
                  src={wallet.logo} 
                  alt={`${wallet.name} logo`}
                  style={{ 
                    width: '32px', 
                    height: '32px', 
                    marginRight: '12px',
                    objectFit: 'contain'
                  }} 
                />
                <span style={{ flex: 1, textAlign: 'left' }}>
                  {isInstalled ? wallet.name : `Install ${wallet.name}`}
                </span>
                {isInstalled && isConnecting && (
                  <Loader2 className="animate-spin" size={16} />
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